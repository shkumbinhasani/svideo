//! Frame renderer - converts SVG to RGBA pixels using resvg
//!
//! This module handles the actual rasterization of SVG frames.

use crate::eval::EvalContext;
use crate::spec::SceneSpec;
use crate::svg::generate_svg;
use anyhow::{Context, Result};
use resvg::tiny_skia::{Pixmap, Transform};
use resvg::usvg::{Options, Tree};
use std::collections::HashMap;
use std::sync::Arc;

/// Cached resources for rendering
pub struct RenderCache {
    /// Loaded SVG asset contents
    pub assets: HashMap<String, String>,
    /// Font database for text rendering
    pub fontdb: Arc<resvg::usvg::fontdb::Database>,
}

impl RenderCache {
    pub fn new() -> Self {
        let mut fontdb = resvg::usvg::fontdb::Database::new();
        fontdb.load_system_fonts();

        Self {
            assets: HashMap::new(),
            fontdb: Arc::new(fontdb),
        }
    }

    /// Load assets from the scene spec
    pub fn load_assets(&mut self, spec: &SceneSpec) -> Result<()> {
        for asset in &spec.assets {
            match asset.asset_type.as_str() {
                "svg" => {
                    if let Some(content) = &asset.content {
                        // Use embedded content
                        self.assets.insert(asset.id.clone(), content.clone());
                    } else {
                        // Load from file
                        let content = std::fs::read_to_string(&asset.path)
                            .with_context(|| format!("Failed to load asset: {}", asset.path))?;
                        self.assets.insert(asset.id.clone(), content);
                    }
                }
                _ => {
                    // Other asset types can be added here
                }
            }
        }
        Ok(())
    }
}

impl Default for RenderCache {
    fn default() -> Self {
        Self::new()
    }
}

/// Render a single frame to RGBA pixels
pub fn render_frame(spec: &SceneSpec, ctx: &EvalContext, cache: &RenderCache) -> Result<Vec<u8>> {
    // Generate SVG for this frame
    let svg_string = generate_svg(spec, ctx, &cache.assets);

    // Parse SVG
    let options = Options {
        fontdb: cache.fontdb.clone(),
        ..Default::default()
    };

    let tree = Tree::from_str(&svg_string, &options).context("Failed to parse generated SVG")?;

    // Create pixmap
    let mut pixmap = Pixmap::new(spec.width, spec.height).context("Failed to create pixmap")?;

    // Clear to transparent (or background if specified)
    if let Some(bg) = &spec.background {
        if let Some(color) = parse_color(bg) {
            pixmap.fill(color);
        }
    }

    // Render SVG to pixmap
    resvg::render(&tree, Transform::identity(), &mut pixmap.as_mut());

    // Return RGBA data
    Ok(pixmap.take())
}

/// Render a frame directly to a pixmap (for reuse)
pub fn render_frame_to_pixmap(
    spec: &SceneSpec,
    ctx: &EvalContext,
    cache: &RenderCache,
    pixmap: &mut Pixmap,
) -> Result<()> {
    // Generate SVG for this frame
    let svg_string = generate_svg(spec, ctx, &cache.assets);

    // Parse SVG
    let options = Options {
        fontdb: cache.fontdb.clone(),
        ..Default::default()
    };

    let tree = Tree::from_str(&svg_string, &options).context("Failed to parse generated SVG")?;

    // Clear pixmap
    pixmap.fill(resvg::tiny_skia::Color::TRANSPARENT);

    // Apply background
    if let Some(bg) = &spec.background {
        if let Some(color) = parse_color(bg) {
            pixmap.fill(color);
        }
    }

    // Render
    resvg::render(&tree, Transform::identity(), &mut pixmap.as_mut());

    Ok(())
}

/// Parse a CSS color string to a tiny-skia Color
fn parse_color(color_str: &str) -> Option<resvg::tiny_skia::Color> {
    let s = color_str.trim();

    // Hex colors
    if s.starts_with('#') {
        let hex = &s[1..];
        return match hex.len() {
            3 => {
                // #RGB -> #RRGGBB
                let r = u8::from_str_radix(&hex[0..1].repeat(2), 16).ok()?;
                let g = u8::from_str_radix(&hex[1..2].repeat(2), 16).ok()?;
                let b = u8::from_str_radix(&hex[2..3].repeat(2), 16).ok()?;
                Some(resvg::tiny_skia::Color::from_rgba8(r, g, b, 255))
            }
            4 => {
                // #RGBA -> #RRGGBBAA
                let r = u8::from_str_radix(&hex[0..1].repeat(2), 16).ok()?;
                let g = u8::from_str_radix(&hex[1..2].repeat(2), 16).ok()?;
                let b = u8::from_str_radix(&hex[2..3].repeat(2), 16).ok()?;
                let a = u8::from_str_radix(&hex[3..4].repeat(2), 16).ok()?;
                Some(resvg::tiny_skia::Color::from_rgba8(r, g, b, a))
            }
            6 => {
                let r = u8::from_str_radix(&hex[0..2], 16).ok()?;
                let g = u8::from_str_radix(&hex[2..4], 16).ok()?;
                let b = u8::from_str_radix(&hex[4..6], 16).ok()?;
                Some(resvg::tiny_skia::Color::from_rgba8(r, g, b, 255))
            }
            8 => {
                let r = u8::from_str_radix(&hex[0..2], 16).ok()?;
                let g = u8::from_str_radix(&hex[2..4], 16).ok()?;
                let b = u8::from_str_radix(&hex[4..6], 16).ok()?;
                let a = u8::from_str_radix(&hex[6..8], 16).ok()?;
                Some(resvg::tiny_skia::Color::from_rgba8(r, g, b, a))
            }
            _ => None,
        };
    }

    // rgb() / rgba()
    if s.starts_with("rgb") {
        let inner = s
            .trim_start_matches("rgba(")
            .trim_start_matches("rgb(")
            .trim_end_matches(')');
        let parts: Vec<&str> = inner.split(',').collect();
        if parts.len() >= 3 {
            let r = parts[0].trim().parse::<u8>().ok()?;
            let g = parts[1].trim().parse::<u8>().ok()?;
            let b = parts[2].trim().parse::<u8>().ok()?;
            let a = if parts.len() >= 4 {
                let alpha = parts[3].trim().parse::<f32>().ok()?;
                (alpha * 255.0) as u8
            } else {
                255
            };
            return Some(resvg::tiny_skia::Color::from_rgba8(r, g, b, a));
        }
    }

    // Named colors (common ones)
    match s.to_lowercase().as_str() {
        "black" => Some(resvg::tiny_skia::Color::from_rgba8(0, 0, 0, 255)),
        "white" => Some(resvg::tiny_skia::Color::from_rgba8(255, 255, 255, 255)),
        "red" => Some(resvg::tiny_skia::Color::from_rgba8(255, 0, 0, 255)),
        "green" => Some(resvg::tiny_skia::Color::from_rgba8(0, 128, 0, 255)),
        "blue" => Some(resvg::tiny_skia::Color::from_rgba8(0, 0, 255, 255)),
        "yellow" => Some(resvg::tiny_skia::Color::from_rgba8(255, 255, 0, 255)),
        "cyan" => Some(resvg::tiny_skia::Color::from_rgba8(0, 255, 255, 255)),
        "magenta" => Some(resvg::tiny_skia::Color::from_rgba8(255, 0, 255, 255)),
        "transparent" => Some(resvg::tiny_skia::Color::from_rgba8(0, 0, 0, 0)),
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_hex_color() {
        let color = parse_color("#ff0000").unwrap();
        assert_eq!(color.red(), 1.0);
        assert_eq!(color.green(), 0.0);
        assert_eq!(color.blue(), 0.0);
        assert_eq!(color.alpha(), 1.0);
    }

    #[test]
    fn test_parse_short_hex() {
        let color = parse_color("#f00").unwrap();
        assert_eq!(color.red(), 1.0);
        assert_eq!(color.green(), 0.0);
        assert_eq!(color.blue(), 0.0);
    }

    #[test]
    fn test_parse_named_color() {
        let color = parse_color("black").unwrap();
        assert_eq!(color.red(), 0.0);
        assert_eq!(color.green(), 0.0);
        assert_eq!(color.blue(), 0.0);
    }
}
