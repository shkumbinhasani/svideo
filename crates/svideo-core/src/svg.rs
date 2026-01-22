//! SVG generation from scene spec at a given time
//!
//! Converts the evaluated scene nodes into SVG markup for rasterization.

use crate::eval::{eval_expr, eval_keyframe, EvalContext};
use crate::spec::{CompiledProperty, GradientValue, NodeSpec, PropertyValue, SceneSpec};
use std::collections::HashMap;
use std::fmt::Write;

/// Evaluated property values for a node at a specific time
pub struct EvaluatedNode {
    pub id: String,
    pub node_type: String,
    pub transform: EvaluatedTransform,
    pub props: HashMap<String, EvaluatedValue>,
    pub children: Vec<EvaluatedNode>,
}

pub struct EvaluatedTransform {
    pub x: f64,
    pub y: f64,
    pub scale_x: f64,
    pub scale_y: f64,
    pub rotate: f64,
    pub skew_x: f64,
    pub skew_y: f64,
    pub anchor_x: f64,
    pub anchor_y: f64,
    pub opacity: f64,
}

impl Default for EvaluatedTransform {
    fn default() -> Self {
        Self {
            x: 0.0,
            y: 0.0,
            scale_x: 1.0,
            scale_y: 1.0,
            rotate: 0.0,
            skew_x: 0.0,
            skew_y: 0.0,
            anchor_x: 0.0,
            anchor_y: 0.0,
            opacity: 1.0,
        }
    }
}

#[derive(Debug, Clone)]
pub enum EvaluatedValue {
    Number(f64),
    String(String),
    Bool(bool),
    Gradient(GradientValue),
}

impl EvaluatedValue {
    pub fn as_f64(&self) -> f64 {
        match self {
            EvaluatedValue::Number(n) => *n,
            EvaluatedValue::String(s) => s.parse().unwrap_or(0.0),
            EvaluatedValue::Bool(b) => {
                if *b {
                    1.0
                } else {
                    0.0
                }
            }
            EvaluatedValue::Gradient(_) => 0.0,
        }
    }

    pub fn as_string(&self) -> String {
        match self {
            EvaluatedValue::Number(n) => n.to_string(),
            EvaluatedValue::String(s) => s.clone(),
            EvaluatedValue::Bool(b) => b.to_string(),
            EvaluatedValue::Gradient(_) => String::new(),
        }
    }

    pub fn as_gradient(&self) -> Option<&GradientValue> {
        match self {
            EvaluatedValue::Gradient(g) => Some(g),
            _ => None,
        }
    }
}

/// Evaluate a compiled property at a given context
fn eval_property(prop: &CompiledProperty, ctx: &EvalContext) -> EvaluatedValue {
    match prop {
        CompiledProperty::Const { value } => match value {
            PropertyValue::Number(n) => EvaluatedValue::Number(*n),
            PropertyValue::String(s) => EvaluatedValue::String(s.clone()),
            PropertyValue::Bool(b) => EvaluatedValue::Bool(*b),
            PropertyValue::Gradient(g) => EvaluatedValue::Gradient(g.clone()),
            PropertyValue::Object(v) => EvaluatedValue::String(v.to_string()),
        },
        CompiledProperty::Expr { expr } => EvaluatedValue::Number(eval_expr(expr, ctx)),
        CompiledProperty::Keyframe { keyframe } => {
            EvaluatedValue::Number(eval_keyframe(keyframe, ctx))
        }
    }
}

/// Evaluate all node properties at a given time
fn evaluate_node(node: &NodeSpec, ctx: &EvalContext) -> EvaluatedNode {
    let mut transform = EvaluatedTransform::default();

    // Evaluate transform properties
    for (key, prop) in &node.transform {
        let val = eval_property(prop, ctx);
        match key.as_str() {
            "x" => transform.x = val.as_f64(),
            "y" => transform.y = val.as_f64(),
            "scale" => {
                transform.scale_x = val.as_f64();
                transform.scale_y = val.as_f64();
            }
            "scaleX" => transform.scale_x = val.as_f64(),
            "scaleY" => transform.scale_y = val.as_f64(),
            "rotate" => transform.rotate = val.as_f64(),
            "skewX" => transform.skew_x = val.as_f64(),
            "skewY" => transform.skew_y = val.as_f64(),
            "anchorX" => {
                // Handle string values like "center"
                if let EvaluatedValue::String(s) = &val {
                    if s == "center" {
                        // Will be resolved later based on node bounds
                        transform.anchor_x = f64::NAN;
                    } else if s == "right" {
                        transform.anchor_x = f64::INFINITY;
                    } else {
                        transform.anchor_x = val.as_f64();
                    }
                } else {
                    transform.anchor_x = val.as_f64();
                }
            }
            "anchorY" => {
                if let EvaluatedValue::String(s) = &val {
                    if s == "center" {
                        transform.anchor_y = f64::NAN;
                    } else if s == "bottom" {
                        transform.anchor_y = f64::INFINITY;
                    } else {
                        transform.anchor_y = val.as_f64();
                    }
                } else {
                    transform.anchor_y = val.as_f64();
                }
            }
            "opacity" => transform.opacity = val.as_f64().clamp(0.0, 1.0),
            _ => {}
        }
    }

    // Evaluate other properties
    let mut props = HashMap::new();
    for (key, prop) in &node.props {
        props.insert(key.clone(), eval_property(prop, ctx));
    }

    // Evaluate children
    let children = node
        .children
        .iter()
        .map(|child| evaluate_node(child, ctx))
        .collect();

    EvaluatedNode {
        id: node.id.clone(),
        node_type: node.node_type.clone(),
        transform,
        props,
        children,
    }
}

/// Context for collecting SVG definitions (gradients, filters, masks)
struct DefsContext {
    gradients: Vec<(String, GradientValue)>,
    filters: Vec<(String, FilterDef)>,
    masks: Vec<String>,
    clips: Vec<String>,
    counter: usize,
}

struct FilterDef {
    blur: Option<f64>,
    shadow_color: Option<String>,
    shadow_offset_x: Option<f64>,
    shadow_offset_y: Option<f64>,
    shadow_blur: Option<f64>,
}

impl DefsContext {
    fn new() -> Self {
        Self {
            gradients: Vec::new(),
            filters: Vec::new(),
            masks: Vec::new(),
            clips: Vec::new(),
            counter: 0,
        }
    }

    fn add_gradient(&mut self, gradient: &GradientValue) -> String {
        let id = format!("grad_{}", self.counter);
        self.counter += 1;
        self.gradients.push((id.clone(), gradient.clone()));
        format!("url(#{})", id)
    }

    fn add_filter(
        &mut self,
        blur: Option<f64>,
        shadow_color: Option<String>,
        shadow_offset_x: Option<f64>,
        shadow_offset_y: Option<f64>,
        shadow_blur: Option<f64>,
    ) -> String {
        let id = format!("filter_{}", self.counter);
        self.counter += 1;
        self.filters.push((
            id.clone(),
            FilterDef {
                blur,
                shadow_color,
                shadow_offset_x,
                shadow_offset_y,
                shadow_blur,
            },
        ));
        format!("url(#{})", id)
    }

    fn render_defs(&self) -> String {
        if self.gradients.is_empty() && self.filters.is_empty() {
            return String::new();
        }

        let mut defs = String::from("<defs>");

        // Render gradients
        for (id, gradient) in &self.gradients {
            match gradient {
                GradientValue::Linear { angle, stops } => {
                    let angle_rad = angle.unwrap_or(0.0) * std::f64::consts::PI / 180.0;
                    let x1 = 50.0 - 50.0 * angle_rad.cos();
                    let y1 = 50.0 - 50.0 * angle_rad.sin();
                    let x2 = 50.0 + 50.0 * angle_rad.cos();
                    let y2 = 50.0 + 50.0 * angle_rad.sin();

                    write!(
                        defs,
                        r#"<linearGradient id="{}" x1="{}%" y1="{}%" x2="{}%" y2="{}%">"#,
                        id, x1, y1, x2, y2
                    )
                    .unwrap();

                    for stop in stops {
                        write!(
                            defs,
                            r#"<stop offset="{}%" stop-color="{}"/>"#,
                            stop.offset * 100.0,
                            stop.color
                        )
                        .unwrap();
                    }
                    defs.push_str("</linearGradient>");
                }
                GradientValue::Radial { cx, cy, r, stops } => {
                    let cx = cx.unwrap_or(0.5) * 100.0;
                    let cy = cy.unwrap_or(0.5) * 100.0;
                    let r = r.unwrap_or(0.5) * 100.0;

                    write!(
                        defs,
                        r#"<radialGradient id="{}" cx="{}%" cy="{}%" r="{}%">"#,
                        id, cx, cy, r
                    )
                    .unwrap();

                    for stop in stops {
                        write!(
                            defs,
                            r#"<stop offset="{}%" stop-color="{}"/>"#,
                            stop.offset * 100.0,
                            stop.color
                        )
                        .unwrap();
                    }
                    defs.push_str("</radialGradient>");
                }
            }
        }

        // Render filters
        for (id, filter) in &self.filters {
            write!(defs, r#"<filter id="{}">"#, id).unwrap();

            if let Some(blur_radius) = filter.blur {
                write!(
                    defs,
                    r#"<feGaussianBlur in="SourceGraphic" stdDeviation="{}"/>"#,
                    blur_radius
                )
                .unwrap();
            }

            if let Some(shadow_color) = &filter.shadow_color {
                let dx = filter.shadow_offset_x.unwrap_or(0.0);
                let dy = filter.shadow_offset_y.unwrap_or(4.0);
                let blur = filter.shadow_blur.unwrap_or(8.0);

                write!(
                    defs,
                    r#"<feDropShadow dx="{}" dy="{}" stdDeviation="{}" flood-color="{}"/>"#,
                    dx,
                    dy,
                    blur / 2.0,
                    shadow_color
                )
                .unwrap();
            }

            defs.push_str("</filter>");
        }

        defs.push_str("</defs>");
        defs
    }
}

/// Generate SVG markup from a scene at a given time
pub fn generate_svg(
    spec: &SceneSpec,
    ctx: &EvalContext,
    assets: &HashMap<String, String>,
) -> String {
    let mut defs_ctx = DefsContext::new();

    // Render nodes to a buffer first - this collects all gradient/filter defs
    let mut nodes_svg = String::with_capacity(4096);
    for node in &spec.nodes {
        let evaluated = evaluate_node(node, ctx);
        render_node(&mut nodes_svg, &evaluated, assets, spec, &mut defs_ctx);
    }

    // Now assemble the final SVG with defs first
    let mut svg = String::with_capacity(8192);

    // SVG header
    write!(
        svg,
        r#"<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{}" height="{}" viewBox="0 0 {} {}">"#,
        spec.width, spec.height, spec.width, spec.height
    )
    .unwrap();

    // Defs (gradients, filters) - now populated from the render pass
    svg.push_str(&defs_ctx.render_defs());

    // Background
    if let Some(bg) = &spec.background {
        write!(svg, r#"<rect width="100%" height="100%" fill="{}"/>"#, bg).unwrap();
    }

    // Append the rendered nodes
    svg.push_str(&nodes_svg);

    svg.push_str("</svg>");
    svg
}

/// Render a single node to SVG markup
fn render_node(
    svg: &mut String,
    node: &EvaluatedNode,
    assets: &HashMap<String, String>,
    spec: &SceneSpec,
    defs_ctx: &mut DefsContext,
) {
    // Skip if fully transparent
    if node.transform.opacity <= 0.0 {
        return;
    }

    // Calculate node bounds for anchor resolution
    let bounds = calculate_node_bounds(node, spec);

    // Build transform string
    let transform = build_transform_string(&node.transform, &bounds);

    match node.node_type.as_str() {
        "rect" => render_rect(svg, node, &transform, defs_ctx),
        "circle" => render_circle(svg, node, &transform, defs_ctx),
        "path" => render_path(svg, node, &transform, defs_ctx),
        "text" => render_text(svg, node, &transform),
        "svg" => render_svg_asset(svg, node, &transform, assets),
        "image" => render_image(svg, node, &transform, assets),
        "group" => render_group(svg, node, &transform, assets, spec, defs_ctx),
        _ => {}
    }
}

struct NodeBounds {
    width: f64,
    height: f64,
}

fn calculate_node_bounds(node: &EvaluatedNode, spec: &SceneSpec) -> NodeBounds {
    match node.node_type.as_str() {
        "rect" => {
            let w = node.props.get("w").map(|v| v.as_f64()).unwrap_or(100.0);
            let h = node.props.get("h").map(|v| v.as_f64()).unwrap_or(100.0);
            NodeBounds {
                width: w,
                height: h,
            }
        }
        "circle" => {
            let r = node.props.get("r").map(|v| v.as_f64()).unwrap_or(50.0);
            NodeBounds {
                width: r * 2.0,
                height: r * 2.0,
            }
        }
        "text" => {
            // Approximate text bounds
            let size = node.props.get("size").map(|v| v.as_f64()).unwrap_or(16.0);
            let value = node
                .props
                .get("value")
                .map(|v| v.as_string())
                .unwrap_or_default();
            let char_width = size * 0.6; // Approximate
            NodeBounds {
                width: value.len() as f64 * char_width,
                height: size,
            }
        }
        "svg" | "image" => {
            // SVG/image assets - use explicit dimensions or spec dimensions as fallback
            let w = node
                .props
                .get("w")
                .map(|v| v.as_f64())
                .unwrap_or(spec.width as f64);
            let h = node
                .props
                .get("h")
                .map(|v| v.as_f64())
                .unwrap_or(spec.height as f64);
            NodeBounds {
                width: w,
                height: h,
            }
        }
        _ => NodeBounds {
            width: 100.0,
            height: 100.0,
        },
    }
}

fn build_transform_string(transform: &EvaluatedTransform, bounds: &NodeBounds) -> String {
    let mut parts = Vec::new();

    // Resolve anchor
    let ax = if transform.anchor_x.is_nan() {
        bounds.width / 2.0
    } else if transform.anchor_x.is_infinite() {
        bounds.width
    } else {
        transform.anchor_x
    };

    let ay = if transform.anchor_y.is_nan() {
        bounds.height / 2.0
    } else if transform.anchor_y.is_infinite() {
        bounds.height
    } else {
        transform.anchor_y
    };

    // Translate to position
    if transform.x != 0.0 || transform.y != 0.0 {
        parts.push(format!("translate({}, {})", transform.x, transform.y));
    }

    // Apply anchor offset for rotation/scale
    if ax != 0.0 || ay != 0.0 {
        parts.push(format!("translate({}, {})", -ax, -ay));
    }

    // Rotate
    if transform.rotate != 0.0 {
        if ax != 0.0 || ay != 0.0 {
            parts.push(format!("rotate({}, {}, {})", transform.rotate, ax, ay));
        } else {
            parts.push(format!("rotate({})", transform.rotate));
        }
    }

    // Scale
    if transform.scale_x != 1.0 || transform.scale_y != 1.0 {
        if transform.scale_x == transform.scale_y {
            parts.push(format!("scale({})", transform.scale_x));
        } else {
            parts.push(format!(
                "scale({}, {})",
                transform.scale_x, transform.scale_y
            ));
        }
    }

    // Skew
    if transform.skew_x != 0.0 {
        parts.push(format!("skewX({})", transform.skew_x));
    }
    if transform.skew_y != 0.0 {
        parts.push(format!("skewY({})", transform.skew_y));
    }

    parts.join(" ")
}

fn render_rect(
    svg: &mut String,
    node: &EvaluatedNode,
    transform: &str,
    defs_ctx: &mut DefsContext,
) {
    let x = node.props.get("x").map(|v| v.as_f64()).unwrap_or(0.0);
    let y = node.props.get("y").map(|v| v.as_f64()).unwrap_or(0.0);
    let w = node.props.get("w").map(|v| v.as_f64()).unwrap_or(100.0);
    let h = node.props.get("h").map(|v| v.as_f64()).unwrap_or(100.0);

    // Handle fill - could be color string or gradient
    let fill = if let Some(fill_val) = node.props.get("fill") {
        if let Some(gradient) = fill_val.as_gradient() {
            defs_ctx.add_gradient(gradient)
        } else {
            fill_val.as_string()
        }
    } else {
        "none".to_string()
    };

    // Handle stroke - could be color string or gradient
    let stroke = node.props.get("stroke").map(|v| {
        if let Some(gradient) = v.as_gradient() {
            defs_ctx.add_gradient(gradient)
        } else {
            v.as_string()
        }
    });

    let stroke_width = node.props.get("strokeWidth").map(|v| v.as_f64());
    let rx = node.props.get("rx").map(|v| v.as_f64());
    let ry = node.props.get("ry").map(|v| v.as_f64());

    // Check for effects
    let blur = node.props.get("blur").map(|v| v.as_f64());
    let shadow_color = node.props.get("shadowColor").map(|v| v.as_string());
    let shadow_offset_x = node.props.get("shadowOffsetX").map(|v| v.as_f64());
    let shadow_offset_y = node.props.get("shadowOffsetY").map(|v| v.as_f64());
    let shadow_blur = node.props.get("shadowBlur").map(|v| v.as_f64());
    let filter_url = if blur.is_some() || shadow_color.is_some() {
        Some(defs_ctx.add_filter(
            blur,
            shadow_color,
            shadow_offset_x,
            shadow_offset_y,
            shadow_blur,
        ))
    } else {
        None
    };

    write!(
        svg,
        r#"<rect x="{}" y="{}" width="{}" height="{}" fill="{}""#,
        x, y, w, h, fill
    )
    .unwrap();

    if !transform.is_empty() {
        write!(svg, r#" transform="{}""#, transform).unwrap();
    }
    if node.transform.opacity < 1.0 {
        write!(svg, r#" opacity="{}""#, node.transform.opacity).unwrap();
    }
    if let Some(s) = stroke {
        write!(svg, r#" stroke="{}""#, s).unwrap();
    }
    if let Some(sw) = stroke_width {
        write!(svg, r#" stroke-width="{}""#, sw).unwrap();
    }
    if let Some(r) = rx {
        write!(svg, r#" rx="{}""#, r).unwrap();
    }
    if let Some(r) = ry {
        write!(svg, r#" ry="{}""#, r).unwrap();
    }
    if let Some(f) = filter_url {
        write!(svg, r#" filter="{}""#, f).unwrap();
    }

    svg.push_str("/>");
}

fn render_circle(
    svg: &mut String,
    node: &EvaluatedNode,
    transform: &str,
    defs_ctx: &mut DefsContext,
) {
    let cx = node.props.get("x").map(|v| v.as_f64()).unwrap_or(0.0);
    let cy = node.props.get("y").map(|v| v.as_f64()).unwrap_or(0.0);
    let r = node.props.get("r").map(|v| v.as_f64()).unwrap_or(50.0);

    // Handle fill - could be color string or gradient
    let fill = if let Some(fill_val) = node.props.get("fill") {
        if let Some(gradient) = fill_val.as_gradient() {
            defs_ctx.add_gradient(gradient)
        } else {
            fill_val.as_string()
        }
    } else {
        "none".to_string()
    };

    let stroke = node.props.get("stroke").map(|v| {
        if let Some(gradient) = v.as_gradient() {
            defs_ctx.add_gradient(gradient)
        } else {
            v.as_string()
        }
    });
    let stroke_width = node.props.get("strokeWidth").map(|v| v.as_f64());

    // Check for effects
    let blur = node.props.get("blur").map(|v| v.as_f64());
    let shadow_color = node.props.get("shadowColor").map(|v| v.as_string());
    let shadow_offset_x = node.props.get("shadowOffsetX").map(|v| v.as_f64());
    let shadow_offset_y = node.props.get("shadowOffsetY").map(|v| v.as_f64());
    let shadow_blur = node.props.get("shadowBlur").map(|v| v.as_f64());
    let filter_url = if blur.is_some() || shadow_color.is_some() {
        Some(defs_ctx.add_filter(
            blur,
            shadow_color,
            shadow_offset_x,
            shadow_offset_y,
            shadow_blur,
        ))
    } else {
        None
    };

    write!(
        svg,
        r#"<circle cx="{}" cy="{}" r="{}" fill="{}""#,
        cx, cy, r, fill
    )
    .unwrap();

    if !transform.is_empty() {
        write!(svg, r#" transform="{}""#, transform).unwrap();
    }
    if node.transform.opacity < 1.0 {
        write!(svg, r#" opacity="{}""#, node.transform.opacity).unwrap();
    }
    if let Some(s) = stroke {
        write!(svg, r#" stroke="{}""#, s).unwrap();
    }
    if let Some(sw) = stroke_width {
        write!(svg, r#" stroke-width="{}""#, sw).unwrap();
    }
    if let Some(f) = filter_url {
        write!(svg, r#" filter="{}""#, f).unwrap();
    }

    svg.push_str("/>");
}

fn render_path(
    svg: &mut String,
    node: &EvaluatedNode,
    transform: &str,
    defs_ctx: &mut DefsContext,
) {
    let d = node
        .props
        .get("d")
        .map(|v| v.as_string())
        .unwrap_or_default();

    // Handle fill - could be color string or gradient
    let fill = if let Some(fill_val) = node.props.get("fill") {
        if let Some(gradient) = fill_val.as_gradient() {
            defs_ctx.add_gradient(gradient)
        } else {
            fill_val.as_string()
        }
    } else {
        "none".to_string()
    };

    let stroke = node.props.get("stroke").map(|v| {
        if let Some(gradient) = v.as_gradient() {
            defs_ctx.add_gradient(gradient)
        } else {
            v.as_string()
        }
    });
    let stroke_width = node.props.get("strokeWidth").map(|v| v.as_f64());

    // Check for effects
    let blur = node.props.get("blur").map(|v| v.as_f64());
    let shadow_color = node.props.get("shadowColor").map(|v| v.as_string());
    let shadow_offset_x = node.props.get("shadowOffsetX").map(|v| v.as_f64());
    let shadow_offset_y = node.props.get("shadowOffsetY").map(|v| v.as_f64());
    let shadow_blur = node.props.get("shadowBlur").map(|v| v.as_f64());
    let filter_url = if blur.is_some() || shadow_color.is_some() {
        Some(defs_ctx.add_filter(
            blur,
            shadow_color,
            shadow_offset_x,
            shadow_offset_y,
            shadow_blur,
        ))
    } else {
        None
    };

    write!(svg, r#"<path d="{}" fill="{}""#, d, fill).unwrap();

    if !transform.is_empty() {
        write!(svg, r#" transform="{}""#, transform).unwrap();
    }
    if node.transform.opacity < 1.0 {
        write!(svg, r#" opacity="{}""#, node.transform.opacity).unwrap();
    }
    if let Some(s) = stroke {
        write!(svg, r#" stroke="{}""#, s).unwrap();
    }
    if let Some(sw) = stroke_width {
        write!(svg, r#" stroke-width="{}""#, sw).unwrap();
    }
    if let Some(f) = filter_url {
        write!(svg, r#" filter="{}""#, f).unwrap();
    }

    svg.push_str("/>");
}

fn render_text(svg: &mut String, node: &EvaluatedNode, transform: &str) {
    let x = node.props.get("x").map(|v| v.as_f64()).unwrap_or(0.0);
    let y = node.props.get("y").map(|v| v.as_f64()).unwrap_or(0.0);
    let value = node
        .props
        .get("value")
        .map(|v| v.as_string())
        .unwrap_or_default();
    let size = node.props.get("size").map(|v| v.as_f64()).unwrap_or(16.0);
    let fill = node
        .props
        .get("fill")
        .map(|v| v.as_string())
        .unwrap_or_else(|| "#000".to_string());
    let font_family = node
        .props
        .get("fontFamily")
        .map(|v| v.as_string())
        .unwrap_or_else(|| "sans-serif".to_string());
    let font_weight = node.props.get("fontWeight").map(|v| v.as_f64());
    let align = node
        .props
        .get("align")
        .map(|v| v.as_string())
        .unwrap_or_else(|| "left".to_string());
    let baseline = node
        .props
        .get("baseline")
        .map(|v| v.as_string())
        .unwrap_or_else(|| "auto".to_string());

    let text_anchor = match align.as_str() {
        "center" => "middle",
        "right" => "end",
        _ => "start",
    };

    let dominant_baseline = match baseline.as_str() {
        "top" => "hanging",
        "middle" => "central",
        "bottom" => "text-bottom",
        _ => "auto",
    };

    write!(
        svg,
        r#"<text x="{}" y="{}" font-size="{}" fill="{}" font-family="{}" text-anchor="{}" dominant-baseline="{}""#,
        x, y, size, fill, font_family, text_anchor, dominant_baseline
    )
    .unwrap();

    if let Some(fw) = font_weight {
        write!(svg, r#" font-weight="{}""#, fw as i32).unwrap();
    }
    if !transform.is_empty() {
        write!(svg, r#" transform="{}""#, transform).unwrap();
    }
    if node.transform.opacity < 1.0 {
        write!(svg, r#" opacity="{}""#, node.transform.opacity).unwrap();
    }

    write!(svg, ">{}</text>", escape_xml(&value)).unwrap();
}

fn render_svg_asset(
    svg: &mut String,
    node: &EvaluatedNode,
    transform: &str,
    assets: &HashMap<String, String>,
) {
    let asset_id = node
        .props
        .get("src")
        .map(|v| v.as_string())
        .unwrap_or_default();

    if let Some(content) = assets.get(&asset_id) {
        // Wrap in a group with transform
        write!(svg, r#"<g"#).unwrap();

        if !transform.is_empty() {
            write!(svg, r#" transform="{}""#, transform).unwrap();
        }
        if node.transform.opacity < 1.0 {
            write!(svg, r#" opacity="{}""#, node.transform.opacity).unwrap();
        }

        svg.push('>');

        // Extract SVG content (remove outer svg tags if present)
        let inner = extract_svg_content(content);
        svg.push_str(&inner);

        svg.push_str("</g>");
    }
}

fn render_group(
    svg: &mut String,
    node: &EvaluatedNode,
    transform: &str,
    assets: &HashMap<String, String>,
    spec: &SceneSpec,
    defs_ctx: &mut DefsContext,
) {
    write!(svg, "<g").unwrap();

    if !transform.is_empty() {
        write!(svg, r#" transform="{}""#, transform).unwrap();
    }
    if node.transform.opacity < 1.0 {
        write!(svg, r#" opacity="{}""#, node.transform.opacity).unwrap();
    }

    svg.push('>');

    for child in &node.children {
        render_node(svg, child, assets, spec, defs_ctx);
    }

    svg.push_str("</g>");
}

/// Render an image node
fn render_image(
    svg: &mut String,
    node: &EvaluatedNode,
    transform: &str,
    assets: &HashMap<String, String>,
) {
    let asset_id = node
        .props
        .get("src")
        .map(|v| v.as_string())
        .unwrap_or_default();

    let w = node.props.get("w").map(|v| v.as_f64());
    let h = node.props.get("h").map(|v| v.as_f64());
    let _fit = node
        .props
        .get("fit")
        .map(|v| v.as_string())
        .unwrap_or_else(|| "fill".to_string());

    if let Some(content) = assets.get(&asset_id) {
        write!(svg, r#"<image xlink:href="{}""#, content).unwrap();

        if let Some(width) = w {
            write!(svg, r#" width="{}""#, width).unwrap();
        }
        if let Some(height) = h {
            write!(svg, r#" height="{}""#, height).unwrap();
        }
        if !transform.is_empty() {
            write!(svg, r#" transform="{}""#, transform).unwrap();
        }
        if node.transform.opacity < 1.0 {
            write!(svg, r#" opacity="{}""#, node.transform.opacity).unwrap();
        }

        // TODO: handle fit modes with preserveAspectRatio
        svg.push_str("/>");
    }
}

/// Extract the inner content of an SVG (remove outer <svg> tags)
fn extract_svg_content(svg: &str) -> String {
    // Find the first > after <svg
    if let Some(start) = svg.find("<svg") {
        if let Some(end_of_opening) = svg[start..].find('>') {
            let content_start = start + end_of_opening + 1;
            // Find the closing </svg>
            if let Some(content_end) = svg.rfind("</svg>") {
                return svg[content_start..content_end].to_string();
            }
        }
    }
    svg.to_string()
}

/// Escape XML special characters
fn escape_xml(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&apos;")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::spec::*;

    fn make_test_spec() -> SceneSpec {
        SceneSpec {
            version: "1.0".to_string(),
            width: 1920,
            height: 1080,
            duration: 10.0,
            background: Some("#000".to_string()),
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
    fn test_empty_scene() {
        let spec = make_test_spec();
        let ctx = EvalContext::new(0.0, 60, 1920, 1080, 10.0, 12345);
        let svg = generate_svg(&spec, &ctx, &HashMap::new());

        assert!(svg.contains(r#"width="1920""#));
        assert!(svg.contains(r#"height="1080""#));
        assert!(svg.contains("fill=\"#000\""));
    }

    #[test]
    fn test_xml_escape() {
        assert_eq!(escape_xml("a < b"), "a &lt; b");
        assert_eq!(escape_xml("a & b"), "a &amp; b");
    }
}
