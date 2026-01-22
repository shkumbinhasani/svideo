//! svideo-core - High-performance SVG video renderer
//!
//! This binary reads a SceneSpec JSON from stdin and outputs
//! rendered frames as raw RGBA data to stdout.

mod eval;
mod pipeline;
mod render;
mod spec;
mod svg;

use anyhow::{Context, Result};
use clap::{Parser, Subcommand};
use spec::{RenderSettings, SceneSpec};
use std::io::{self, Read};
use std::path::PathBuf;

#[derive(Parser)]
#[command(name = "svideo-core")]
#[command(about = "SVG video renderer core")]
#[command(version)]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// Render frames to stdout as raw RGBA
    Render {
        #[arg(long, default_value = "60")]
        fps: u32,

        #[arg(long)]
        start: Option<f64>,

        #[arg(long)]
        end: Option<f64>,

        #[arg(long)]
        width: Option<u32>,

        #[arg(long)]
        height: Option<u32>,
    },

    /// Output frames in specified format
    Frames {
        #[arg(long, default_value = "60")]
        fps: u32,

        #[arg(long, default_value = "rgba")]
        format: String,

        #[arg(long)]
        start: Option<f64>,

        #[arg(long)]
        end: Option<f64>,
    },

    /// Render frames as PNG sequence
    Pngs {
        #[arg(long, default_value = "60")]
        fps: u32,

        #[arg(long, default_value = "frames")]
        out_dir: PathBuf,

        #[arg(long)]
        start: Option<f64>,

        #[arg(long)]
        end: Option<f64>,
    },

    /// Render a single frame at specific time
    Frame {
        #[arg(long, default_value = "0")]
        time: f64,

        #[arg(long, default_value = "rgba")]
        format: String,
    },

    /// Output SVG markup for a specific time (debug)
    Svg {
        #[arg(long, default_value = "0")]
        time: f64,
    },

    /// Print info about the scene
    Info,
}

fn main() -> Result<()> {
    let cli = Cli::parse();

    // Read spec from stdin
    let spec = read_spec_from_stdin()?;

    match cli.command {
        Commands::Render {
            fps,
            start,
            end,
            width,
            height,
        } => {
            let settings = RenderSettings {
                fps,
                start_time: start.unwrap_or(0.0),
                end_time: end,
                width,
                height,
                motion_blur: None,
            };

            pipeline::render_to_stdout(&spec, &settings)?;
        }

        Commands::Frames {
            fps,
            format,
            start,
            end,
        } => {
            if format != "rgba" {
                anyhow::bail!("Only 'rgba' format is currently supported for streaming");
            }

            let settings = RenderSettings {
                fps,
                start_time: start.unwrap_or(0.0),
                end_time: end,
                ..Default::default()
            };

            pipeline::render_to_stdout(&spec, &settings)?;
        }

        Commands::Pngs {
            fps,
            out_dir,
            start,
            end,
        } => {
            let settings = RenderSettings {
                fps,
                start_time: start.unwrap_or(0.0),
                end_time: end,
                ..Default::default()
            };

            let count = pipeline::render_to_pngs(&spec, &settings, &out_dir)?;
            eprintln!("Rendered {} frames to {:?}", count, out_dir);
        }

        Commands::Frame { time, format } => {
            let ctx =
                eval::EvalContext::new(time, 60, spec.width, spec.height, spec.duration, spec.seed);

            let mut cache = render::RenderCache::new();
            cache.load_assets(&spec)?;

            let frame_data = render::render_frame(&spec, &ctx, &cache)?;

            if format == "rgba" {
                let stdout = io::stdout();
                let mut handle = stdout.lock();
                io::Write::write_all(&mut handle, &frame_data)?;
            } else if format == "png" {
                // Write PNG to stdout
                let stdout = io::stdout();
                let handle = stdout.lock();
                let mut encoder = png::Encoder::new(handle, spec.width, spec.height);
                encoder.set_color(png::ColorType::Rgba);
                encoder.set_depth(png::BitDepth::Eight);
                let mut writer = encoder.write_header()?;
                writer.write_image_data(&frame_data)?;
            } else {
                anyhow::bail!("Unknown format: {}", format);
            }
        }

        Commands::Svg { time } => {
            let ctx =
                eval::EvalContext::new(time, 60, spec.width, spec.height, spec.duration, spec.seed);

            let mut cache = render::RenderCache::new();
            cache.load_assets(&spec)?;

            let svg_markup = svg::generate_svg(&spec, &ctx, &cache.assets);
            println!("{}", svg_markup);
        }

        Commands::Info => {
            eprintln!("Scene Info:");
            eprintln!("  Size: {}x{}", spec.width, spec.height);
            eprintln!("  Duration: {}s", spec.duration);
            eprintln!("  Nodes: {}", spec.nodes.len());
            eprintln!("  Assets: {}", spec.assets.len());
            eprintln!("  Seed: {}", spec.seed);
            eprintln!("  Source: {}", spec.metadata.source_file);
        }
    }

    Ok(())
}

fn read_spec_from_stdin() -> Result<SceneSpec> {
    let mut input = String::new();
    io::stdin()
        .read_to_string(&mut input)
        .context("Failed to read from stdin")?;

    let spec: SceneSpec = serde_json::from_str(&input).context("Failed to parse SceneSpec JSON")?;

    Ok(spec)
}
