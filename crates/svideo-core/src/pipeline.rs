//! Parallel frame rendering pipeline
//!
//! Renders frames in parallel across CPU cores while maintaining
//! sequential output order for streaming to ffmpeg.

use crate::eval::EvalContext;
use crate::render::{render_frame, RenderCache};
use crate::spec::{RenderSettings, SceneSpec};
use anyhow::Result;
use crossbeam_channel::{bounded, Receiver, Sender};
use parking_lot::Mutex;
use rayon::prelude::*;
use std::collections::BTreeMap;
use std::io::{self, Write};
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::Arc;

/// Frame with its index for ordering
struct IndexedFrame {
    index: usize,
    data: Vec<u8>,
}

/// Render all frames and stream to stdout
pub fn render_to_stdout(spec: &SceneSpec, settings: &RenderSettings) -> Result<()> {
    let stdout = io::stdout();
    let mut handle = stdout.lock();

    render_frames(spec, settings, |frame_data| {
        handle.write_all(&frame_data)?;
        Ok(())
    })
}

/// Render all frames and call a callback for each (in order)
pub fn render_frames<F>(spec: &SceneSpec, settings: &RenderSettings, mut on_frame: F) -> Result<()>
where
    F: FnMut(Vec<u8>) -> Result<()>,
{
    let width = settings.width.unwrap_or(spec.width);
    let height = settings.height.unwrap_or(spec.height);
    let fps = settings.fps;
    let start_time = settings.start_time;
    let end_time = settings.end_time.unwrap_or(spec.duration);
    let total_frames = ((end_time - start_time) * fps as f64).ceil() as usize;

    // Create a shared cache
    let cache = Arc::new({
        let mut c = RenderCache::new();
        c.load_assets(spec)?;
        c
    });

    // Create modified spec with potentially overridden dimensions
    let render_spec = if width != spec.width || height != spec.height {
        let mut s = spec.clone();
        s.width = width;
        s.height = height;
        Arc::new(s)
    } else {
        Arc::new(spec.clone())
    };

    // For small frame counts, render sequentially
    if total_frames <= 4 {
        for frame_idx in 0..total_frames {
            let t = start_time + (frame_idx as f64 / fps as f64);
            let ctx = EvalContext::new(t, fps, width, height, spec.duration, spec.seed);
            let frame_data = render_frame(&render_spec, &ctx, &cache)?;
            on_frame(frame_data)?;
        }
        return Ok(());
    }

    // For larger renders, use parallel pipeline with ordering
    let buffer_size = rayon::current_num_threads() * 2;

    // Channels for communication
    let (frame_tx, frame_rx): (Sender<IndexedFrame>, Receiver<IndexedFrame>) = bounded(buffer_size);

    // Ordering buffer and next expected frame
    let ordering_buffer: Arc<Mutex<BTreeMap<usize, Vec<u8>>>> =
        Arc::new(Mutex::new(BTreeMap::new()));
    let next_frame_idx = Arc::new(AtomicUsize::new(0));
    let render_error = Arc::new(AtomicBool::new(false));

    // Clone for writer thread
    let writer_ordering_buffer = ordering_buffer.clone();
    let writer_next_frame = next_frame_idx.clone();
    let writer_error = render_error.clone();

    // Clone for renderer
    let render_spec_clone = render_spec.clone();
    let cache_clone = cache.clone();
    let render_error_clone = render_error.clone();
    let frame_tx_clone = frame_tx.clone();

    // Capture values needed for EvalContext (avoid borrowing spec in thread)
    let duration = spec.duration;
    let seed = spec.seed;

    // Spawn renderer thread that uses rayon internally
    let renderer_handle = std::thread::spawn(move || -> Result<()> {
        let result: Result<()> = (0..total_frames).into_par_iter().try_for_each(|frame_idx| {
            if render_error_clone.load(Ordering::Relaxed) {
                return Ok(()); // Early exit if writer failed
            }

            let t = start_time + (frame_idx as f64 / fps as f64);
            let ctx = EvalContext::new(t, fps, width, height, duration, seed);

            let frame_data = render_frame(&render_spec_clone, &ctx, &cache_clone)?;

            let _ = frame_tx_clone.send(IndexedFrame {
                index: frame_idx,
                data: frame_data,
            });

            Ok(())
        });

        // Close sender
        drop(frame_tx_clone);
        result
    });

    // Drop our copy of the sender so the channel closes when renderer is done
    drop(frame_tx);

    // Process frames in the main thread (which owns on_frame)
    let mut frames_written = 0;

    while frames_written < total_frames {
        // Receive frames from workers
        match frame_rx.recv() {
            Ok(indexed_frame) => {
                let mut buffer = writer_ordering_buffer.lock();
                buffer.insert(indexed_frame.index, indexed_frame.data);

                // Write frames in order
                while let Some(data) = buffer.remove(&writer_next_frame.load(Ordering::Relaxed)) {
                    if let Err(e) = on_frame(data) {
                        writer_error.store(true, Ordering::Relaxed);
                        // Wait for renderer to finish
                        let _ = renderer_handle.join();
                        return Err(e);
                    }
                    writer_next_frame.fetch_add(1, Ordering::Relaxed);
                    frames_written += 1;
                }
            }
            Err(_) => break, // Channel closed
        }
    }

    // Wait for renderer thread to complete
    let render_result = renderer_handle
        .join()
        .map_err(|_| anyhow::anyhow!("Renderer thread panicked"))?;

    render_result?;

    Ok(())
}

/// Render frames to PNG files
pub fn render_to_pngs(
    spec: &SceneSpec,
    settings: &RenderSettings,
    out_dir: &std::path::Path,
) -> Result<usize> {
    std::fs::create_dir_all(out_dir)?;

    let width = settings.width.unwrap_or(spec.width);
    let height = settings.height.unwrap_or(spec.height);
    let fps = settings.fps;
    let start_time = settings.start_time;
    let end_time = settings.end_time.unwrap_or(spec.duration);
    let total_frames = ((end_time - start_time) * fps as f64).ceil() as usize;

    let cache = Arc::new({
        let mut c = RenderCache::new();
        c.load_assets(spec)?;
        c
    });

    let render_spec = Arc::new(spec.clone());
    let out_dir = out_dir.to_path_buf();

    (0..total_frames)
        .into_par_iter()
        .try_for_each(|frame_idx| -> Result<()> {
            let t = start_time + (frame_idx as f64 / fps as f64);
            let ctx = EvalContext::new(t, fps, width, height, spec.duration, spec.seed);

            let frame_data = render_frame(&render_spec, &ctx, &cache)?;

            // Save as PNG
            let filename = format!("frame_{:06}.png", frame_idx);
            let path = out_dir.join(filename);

            save_rgba_as_png(&frame_data, width, height, &path)?;

            Ok(())
        })?;

    Ok(total_frames)
}

/// Save RGBA buffer as PNG file
fn save_rgba_as_png(data: &[u8], width: u32, height: u32, path: &std::path::Path) -> Result<()> {
    let file = std::fs::File::create(path)?;
    let writer = std::io::BufWriter::new(file);

    let mut encoder = png::Encoder::new(writer, width, height);
    encoder.set_color(png::ColorType::Rgba);
    encoder.set_depth(png::BitDepth::Eight);

    let mut writer = encoder.write_header()?;
    writer.write_image_data(data)?;

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::spec::*;

    fn make_test_spec() -> SceneSpec {
        SceneSpec {
            version: "1.0".to_string(),
            width: 64,
            height: 64,
            duration: 1.0,
            background: Some("#ff0000".to_string()),
            seed: 12345,
            nodes: vec![],
            assets: vec![],
            fonts: vec![],
            metadata: SceneMetadata {
                source_file: "test.sv.ts".to_string(),
                compiled_at: "2024-01-01".to_string(),
                dependencies: vec![],
            },
        }
    }

    #[test]
    fn test_render_single_frame() {
        let spec = make_test_spec();
        let settings = RenderSettings {
            fps: 1,
            start_time: 0.0,
            end_time: Some(0.1),
            ..Default::default()
        };

        let mut frames = Vec::new();
        render_frames(&spec, &settings, |data| {
            frames.push(data);
            Ok(())
        })
        .unwrap();

        assert_eq!(frames.len(), 1);
        assert_eq!(frames[0].len(), 64 * 64 * 4); // RGBA
    }

    #[test]
    fn test_deterministic_render() {
        let spec = make_test_spec();
        let settings = RenderSettings {
            fps: 10,
            start_time: 0.0,
            end_time: Some(0.5),
            ..Default::default()
        };

        let mut frames1 = Vec::new();
        render_frames(&spec, &settings, |data| {
            frames1.push(data);
            Ok(())
        })
        .unwrap();

        let mut frames2 = Vec::new();
        render_frames(&spec, &settings, |data| {
            frames2.push(data);
            Ok(())
        })
        .unwrap();

        assert_eq!(frames1.len(), frames2.len());
        for (f1, f2) in frames1.iter().zip(frames2.iter()) {
            assert_eq!(f1, f2, "Frames should be identical");
        }
    }
}
