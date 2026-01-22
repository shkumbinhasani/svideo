//! Scene specification types - mirrors the TypeScript SceneSpec
//!
//! These types are deserialized from JSON produced by the TypeScript compiler.

use serde::{Deserialize, Serialize};
use std::collections::HashMap;

/// Full scene specification
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SceneSpec {
    pub version: String,
    pub width: u32,
    pub height: u32,
    pub duration: f64, // seconds
    pub background: Option<String>,
    pub seed: u64,
    pub nodes: Vec<NodeSpec>,
    pub assets: Vec<AssetSpec>,
    pub fonts: Vec<FontSpec>,
    pub metadata: SceneMetadata,
}

/// Node specification
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NodeSpec {
    pub id: String,
    #[serde(rename = "type")]
    pub node_type: String,
    pub transform: HashMap<String, CompiledProperty>,
    pub props: HashMap<String, CompiledProperty>,
    #[serde(default)]
    pub children: Vec<NodeSpec>,
}

/// Compiled property value
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "kind")]
pub enum CompiledProperty {
    Const { value: PropertyValue },
    Expr { expr: ExpressionNode },
    Keyframe { keyframe: KeyframeSpec },
}

/// Raw property value
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(untagged)]
pub enum PropertyValue {
    Number(f64),
    String(String),
    Bool(bool),
    Gradient(GradientValue),
    Object(serde_json::Value), // Fallback for complex objects
}

/// Gradient stop
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GradientStop {
    pub offset: f64, // 0-1
    pub color: String,
}

/// Gradient value
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum GradientValue {
    #[serde(rename = "linear")]
    Linear {
        angle: Option<f64>,
        stops: Vec<GradientStop>,
    },
    #[serde(rename = "radial")]
    Radial {
        cx: Option<f64>,
        cy: Option<f64>,
        r: Option<f64>,
        stops: Vec<GradientStop>,
    },
}

impl PropertyValue {
    pub fn as_f64(&self) -> Option<f64> {
        match self {
            PropertyValue::Number(n) => Some(*n),
            PropertyValue::String(s) => s.parse().ok(),
            PropertyValue::Bool(b) => Some(if *b { 1.0 } else { 0.0 }),
            _ => None,
        }
    }

    pub fn as_string(&self) -> String {
        match self {
            PropertyValue::Number(n) => n.to_string(),
            PropertyValue::String(s) => s.clone(),
            PropertyValue::Bool(b) => b.to_string(),
            PropertyValue::Gradient(_) => String::new(), // Gradients handled separately
            PropertyValue::Object(v) => v.to_string(),
        }
    }

    pub fn as_gradient(&self) -> Option<&GradientValue> {
        match self {
            PropertyValue::Gradient(g) => Some(g),
            _ => None,
        }
    }
}

/// Expression AST node
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "kind")]
pub enum ExpressionNode {
    Const {
        value: PropertyValue,
    },
    Var {
        name: String,
    },
    Binary {
        op: String,
        left: Box<ExpressionNode>,
        right: Box<ExpressionNode>,
    },
    Unary {
        op: String,
        operand: Box<ExpressionNode>,
    },
    Call {
        name: String,
        args: Vec<ExpressionNode>,
    },
    Ternary {
        condition: Box<ExpressionNode>,
        consequent: Box<ExpressionNode>,
        alternate: Box<ExpressionNode>,
    },
}

/// Keyframe specification
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KeyframeSpec {
    pub stops: Vec<KeyframeStop>,
    #[serde(rename = "defaultEasing")]
    pub default_easing: String,
}

/// Single keyframe stop
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KeyframeStop {
    pub time: f64, // seconds
    pub value: KeyframeValue,
    pub easing: Option<String>,
}

/// Keyframe value (can be constant or expression)
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(untagged)]
pub enum KeyframeValue {
    Const(PropertyValue),
    Expr(ExpressionNode),
}

/// Asset reference
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AssetSpec {
    pub id: String,
    #[serde(rename = "type")]
    pub asset_type: String,
    pub path: String,
    pub content: Option<String>,
}

/// Font specification
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FontSpec {
    pub family: String,
    pub path: Option<String>,
    pub weight: Option<u32>,
    pub style: Option<String>,
}

/// Scene metadata
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SceneMetadata {
    #[serde(rename = "sourceFile")]
    pub source_file: String,
    #[serde(rename = "compiledAt")]
    pub compiled_at: String,
    pub dependencies: Vec<String>,
}

/// Render settings
#[derive(Debug, Clone)]
pub struct RenderSettings {
    pub fps: u32,
    pub start_time: f64,
    pub end_time: Option<f64>,
    pub width: Option<u32>,
    pub height: Option<u32>,
    pub motion_blur: Option<MotionBlurSettings>,
}

#[derive(Debug, Clone)]
pub struct MotionBlurSettings {
    pub samples: u32,
    pub shutter_angle: f64, // 0-360 degrees
}

impl Default for RenderSettings {
    fn default() -> Self {
        Self {
            fps: 60,
            start_time: 0.0,
            end_time: None,
            width: None,
            height: None,
            motion_blur: None,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_gradient_deserialization() {
        let json = r##"{"type":"linear","angle":135,"stops":[{"offset":0,"color":"#667eea"},{"offset":1,"color":"#764ba2"}]}"##;
        let result: Result<PropertyValue, _> = serde_json::from_str(json);
        println!("Gradient deser result: {:?}", result);
        assert!(matches!(result, Ok(PropertyValue::Gradient(_))));
    }
}
