//! Expression evaluator - evaluates expression AST at a given time
//!
//! This is a safe, deterministic evaluator that supports:
//! - Math operations
//! - Trigonometric functions
//! - Easing functions
//! - Interpolation helpers
//! - Seeded random functions

use crate::spec::{ExpressionNode, KeyframeSpec, KeyframeValue, PropertyValue};
use std::f64::consts::{E, PI, TAU};

/// Evaluation context for expressions
#[derive(Debug, Clone, Copy)]
pub struct EvalContext {
    pub t: f64,
    pub fps: f64,
    pub frame: f64,
    pub width: f64,
    pub height: f64,
    pub duration: f64,
    pub seed: u64,
}

impl EvalContext {
    pub fn new(t: f64, fps: u32, width: u32, height: u32, duration: f64, seed: u64) -> Self {
        Self {
            t,
            fps: fps as f64,
            frame: (t * fps as f64).floor(),
            width: width as f64,
            height: height as f64,
            duration,
            seed,
        }
    }
}

/// Evaluate an expression to a number
pub fn eval_expr(expr: &ExpressionNode, ctx: &EvalContext) -> f64 {
    match expr {
        ExpressionNode::Const { value } => value.as_f64().unwrap_or(0.0),

        ExpressionNode::Var { name } => match name.as_str() {
            "t" => ctx.t,
            "fps" => ctx.fps,
            "frame" => ctx.frame,
            "width" => ctx.width,
            "height" => ctx.height,
            "duration" => ctx.duration,
            "seed" => ctx.seed as f64,
            "pi" | "PI" => PI,
            "e" | "E" => E,
            "tau" | "TAU" => TAU,
            _ => 0.0,
        },

        ExpressionNode::Binary { op, left, right } => {
            let l = eval_expr(left, ctx);
            let r = eval_expr(right, ctx);
            match op.as_str() {
                "+" => l + r,
                "-" => l - r,
                "*" => l * r,
                "/" => {
                    if r == 0.0 {
                        0.0
                    } else {
                        l / r
                    }
                }
                "%" => {
                    if r == 0.0 {
                        0.0
                    } else {
                        l % r
                    }
                }
                "**" => l.powf(r),
                "<" => bool_to_f64(l < r),
                ">" => bool_to_f64(l > r),
                "<=" => bool_to_f64(l <= r),
                ">=" => bool_to_f64(l >= r),
                "==" => bool_to_f64((l - r).abs() < f64::EPSILON),
                "!=" => bool_to_f64((l - r).abs() >= f64::EPSILON),
                "&&" => bool_to_f64(l != 0.0 && r != 0.0),
                "||" => bool_to_f64(l != 0.0 || r != 0.0),
                _ => 0.0,
            }
        }

        ExpressionNode::Unary { op, operand } => {
            let v = eval_expr(operand, ctx);
            match op.as_str() {
                "-" => -v,
                "!" => bool_to_f64(v == 0.0),
                _ => v,
            }
        }

        ExpressionNode::Call { name, args } => {
            let evaluated: Vec<f64> = args.iter().map(|a| eval_expr(a, ctx)).collect();
            eval_function(name, &evaluated, ctx)
        }

        ExpressionNode::Ternary {
            condition,
            consequent,
            alternate,
        } => {
            let cond = eval_expr(condition, ctx);
            if cond != 0.0 {
                eval_expr(consequent, ctx)
            } else {
                eval_expr(alternate, ctx)
            }
        }
    }
}

fn bool_to_f64(b: bool) -> f64 {
    if b {
        1.0
    } else {
        0.0
    }
}

/// Evaluate a function call
fn eval_function(name: &str, args: &[f64], ctx: &EvalContext) -> f64 {
    match name {
        // Math functions
        "sin" => args.first().copied().unwrap_or(0.0).sin(),
        "cos" => args.first().copied().unwrap_or(0.0).cos(),
        "tan" => args.first().copied().unwrap_or(0.0).tan(),
        "asin" => args.first().copied().unwrap_or(0.0).asin(),
        "acos" => args.first().copied().unwrap_or(0.0).acos(),
        "atan" => args.first().copied().unwrap_or(0.0).atan(),
        "atan2" => {
            let y = args.first().copied().unwrap_or(0.0);
            let x = args.get(1).copied().unwrap_or(1.0);
            y.atan2(x)
        }
        "sinh" => args.first().copied().unwrap_or(0.0).sinh(),
        "cosh" => args.first().copied().unwrap_or(0.0).cosh(),
        "tanh" => args.first().copied().unwrap_or(0.0).tanh(),
        "sqrt" => args.first().copied().unwrap_or(0.0).sqrt(),
        "cbrt" => args.first().copied().unwrap_or(0.0).cbrt(),
        "pow" => {
            let base = args.first().copied().unwrap_or(0.0);
            let exp = args.get(1).copied().unwrap_or(1.0);
            base.powf(exp)
        }
        "exp" => args.first().copied().unwrap_or(0.0).exp(),
        "log" => args.first().copied().unwrap_or(1.0).ln(),
        "log2" => args.first().copied().unwrap_or(1.0).log2(),
        "log10" => args.first().copied().unwrap_or(1.0).log10(),
        "abs" => args.first().copied().unwrap_or(0.0).abs(),
        "sign" => {
            let v = args.first().copied().unwrap_or(0.0);
            if v > 0.0 {
                1.0
            } else if v < 0.0 {
                -1.0
            } else {
                0.0
            }
        }
        "floor" => args.first().copied().unwrap_or(0.0).floor(),
        "ceil" => args.first().copied().unwrap_or(0.0).ceil(),
        "round" => args.first().copied().unwrap_or(0.0).round(),
        "trunc" => args.first().copied().unwrap_or(0.0).trunc(),
        "fract" => {
            let v = args.first().copied().unwrap_or(0.0);
            v - v.floor()
        }

        // Interpolation functions
        "min" => {
            let a = args.first().copied().unwrap_or(0.0);
            let b = args.get(1).copied().unwrap_or(0.0);
            a.min(b)
        }
        "max" => {
            let a = args.first().copied().unwrap_or(0.0);
            let b = args.get(1).copied().unwrap_or(0.0);
            a.max(b)
        }
        "clamp" => {
            let x = args.first().copied().unwrap_or(0.0);
            let lo = args.get(1).copied().unwrap_or(0.0);
            let hi = args.get(2).copied().unwrap_or(1.0);
            x.clamp(lo, hi)
        }
        "lerp" => {
            let a = args.first().copied().unwrap_or(0.0);
            let b = args.get(1).copied().unwrap_or(1.0);
            let t = args.get(2).copied().unwrap_or(0.0);
            a + (b - a) * t
        }
        "smoothstep" => {
            let edge0 = args.first().copied().unwrap_or(0.0);
            let edge1 = args.get(1).copied().unwrap_or(1.0);
            let x = args.get(2).copied().unwrap_or(0.0);
            let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
            t * t * (3.0 - 2.0 * t)
        }
        "step" => {
            let edge = args.first().copied().unwrap_or(0.0);
            let x = args.get(1).copied().unwrap_or(0.0);
            if x < edge {
                0.0
            } else {
                1.0
            }
        }
        "mod" | "fmod" => {
            let x = args.first().copied().unwrap_or(0.0);
            let y = args.get(1).copied().unwrap_or(1.0);
            if y == 0.0 {
                0.0
            } else {
                x % y
            }
        }

        // Easing functions
        "linear" => args.first().copied().unwrap_or(0.0),
        "inQuad" => {
            let t = args.first().copied().unwrap_or(0.0);
            t * t
        }
        "outQuad" => {
            let t = args.first().copied().unwrap_or(0.0);
            1.0 - (1.0 - t) * (1.0 - t)
        }
        "inOutQuad" => {
            let t = args.first().copied().unwrap_or(0.0);
            if t < 0.5 {
                2.0 * t * t
            } else {
                1.0 - (-2.0 * t + 2.0).powi(2) / 2.0
            }
        }
        "inCubic" => {
            let t = args.first().copied().unwrap_or(0.0);
            t * t * t
        }
        "outCubic" => {
            let t = args.first().copied().unwrap_or(0.0);
            1.0 - (1.0 - t).powi(3)
        }
        "inOutCubic" => {
            let t = args.first().copied().unwrap_or(0.0);
            if t < 0.5 {
                4.0 * t * t * t
            } else {
                1.0 - (-2.0 * t + 2.0).powi(3) / 2.0
            }
        }
        "inQuart" => {
            let t = args.first().copied().unwrap_or(0.0);
            t * t * t * t
        }
        "outQuart" => {
            let t = args.first().copied().unwrap_or(0.0);
            1.0 - (1.0 - t).powi(4)
        }
        "inOutQuart" => {
            let t = args.first().copied().unwrap_or(0.0);
            if t < 0.5 {
                8.0 * t * t * t * t
            } else {
                1.0 - (-2.0 * t + 2.0).powi(4) / 2.0
            }
        }
        "inQuint" => {
            let t = args.first().copied().unwrap_or(0.0);
            t * t * t * t * t
        }
        "outQuint" => {
            let t = args.first().copied().unwrap_or(0.0);
            1.0 - (1.0 - t).powi(5)
        }
        "inOutQuint" => {
            let t = args.first().copied().unwrap_or(0.0);
            if t < 0.5 {
                16.0 * t * t * t * t * t
            } else {
                1.0 - (-2.0 * t + 2.0).powi(5) / 2.0
            }
        }
        "inSine" => {
            let t = args.first().copied().unwrap_or(0.0);
            1.0 - (t * PI / 2.0).cos()
        }
        "outSine" => {
            let t = args.first().copied().unwrap_or(0.0);
            (t * PI / 2.0).sin()
        }
        "inOutSine" => {
            let t = args.first().copied().unwrap_or(0.0);
            -(((t * PI).cos() - 1.0) / 2.0)
        }
        "inExpo" => {
            let t = args.first().copied().unwrap_or(0.0);
            if t == 0.0 {
                0.0
            } else {
                2.0_f64.powf(10.0 * t - 10.0)
            }
        }
        "outExpo" => {
            let t = args.first().copied().unwrap_or(0.0);
            if t == 1.0 {
                1.0
            } else {
                1.0 - 2.0_f64.powf(-10.0 * t)
            }
        }
        "inOutExpo" => {
            let t = args.first().copied().unwrap_or(0.0);
            if t == 0.0 {
                0.0
            } else if t == 1.0 {
                1.0
            } else if t < 0.5 {
                2.0_f64.powf(20.0 * t - 10.0) / 2.0
            } else {
                (2.0 - 2.0_f64.powf(-20.0 * t + 10.0)) / 2.0
            }
        }
        "inCirc" => {
            let t = args.first().copied().unwrap_or(0.0);
            1.0 - (1.0 - t * t).sqrt()
        }
        "outCirc" => {
            let t = args.first().copied().unwrap_or(0.0);
            (1.0 - (t - 1.0).powi(2)).sqrt()
        }
        "inOutCirc" => {
            let t = args.first().copied().unwrap_or(0.0);
            if t < 0.5 {
                (1.0 - (1.0 - (2.0 * t).powi(2)).sqrt()) / 2.0
            } else {
                ((1.0 - (-2.0 * t + 2.0).powi(2)).sqrt() + 1.0) / 2.0
            }
        }
        "inBack" => {
            let t = args.first().copied().unwrap_or(0.0);
            let c1 = 1.70158;
            let c3 = c1 + 1.0;
            c3 * t * t * t - c1 * t * t
        }
        "outBack" => {
            let t = args.first().copied().unwrap_or(0.0);
            let c1 = 1.70158;
            let c3 = c1 + 1.0;
            1.0 + c3 * (t - 1.0).powi(3) + c1 * (t - 1.0).powi(2)
        }
        "inOutBack" => {
            let t = args.first().copied().unwrap_or(0.0);
            let c1 = 1.70158;
            let c2 = c1 * 1.525;
            if t < 0.5 {
                ((2.0 * t).powi(2) * ((c2 + 1.0) * 2.0 * t - c2)) / 2.0
            } else {
                ((2.0 * t - 2.0).powi(2) * ((c2 + 1.0) * (t * 2.0 - 2.0) + c2) + 2.0) / 2.0
            }
        }
        "inElastic" => {
            let t = args.first().copied().unwrap_or(0.0);
            let c4 = (2.0 * PI) / 3.0;
            if t == 0.0 {
                0.0
            } else if t == 1.0 {
                1.0
            } else {
                -2.0_f64.powf(10.0 * t - 10.0) * ((t * 10.0 - 10.75) * c4).sin()
            }
        }
        "outElastic" => {
            let t = args.first().copied().unwrap_or(0.0);
            let c4 = (2.0 * PI) / 3.0;
            if t == 0.0 {
                0.0
            } else if t == 1.0 {
                1.0
            } else {
                2.0_f64.powf(-10.0 * t) * ((t * 10.0 - 0.75) * c4).sin() + 1.0
            }
        }
        "inOutElastic" => {
            let t = args.first().copied().unwrap_or(0.0);
            let c5 = (2.0 * PI) / 4.5;
            if t == 0.0 {
                0.0
            } else if t == 1.0 {
                1.0
            } else if t < 0.5 {
                -(2.0_f64.powf(20.0 * t - 10.0) * ((20.0 * t - 11.125) * c5).sin()) / 2.0
            } else {
                (2.0_f64.powf(-20.0 * t + 10.0) * ((20.0 * t - 11.125) * c5).sin()) / 2.0 + 1.0
            }
        }
        "inBounce" => {
            let t = args.first().copied().unwrap_or(0.0);
            1.0 - eval_function("outBounce", &[1.0 - t], ctx)
        }
        "outBounce" => {
            let t = args.first().copied().unwrap_or(0.0);
            let n1 = 7.5625;
            let d1 = 2.75;
            if t < 1.0 / d1 {
                n1 * t * t
            } else if t < 2.0 / d1 {
                let t = t - 1.5 / d1;
                n1 * t * t + 0.75
            } else if t < 2.5 / d1 {
                let t = t - 2.25 / d1;
                n1 * t * t + 0.9375
            } else {
                let t = t - 2.625 / d1;
                n1 * t * t + 0.984375
            }
        }
        "inOutBounce" => {
            let t = args.first().copied().unwrap_or(0.0);
            if t < 0.5 {
                (1.0 - eval_function("outBounce", &[1.0 - 2.0 * t], ctx)) / 2.0
            } else {
                (1.0 + eval_function("outBounce", &[2.0 * t - 1.0], ctx)) / 2.0
            }
        }

        // Random functions (seeded, deterministic)
        "rand" => {
            // Use a simple hash of seed + frame for deterministic random
            let hash = pcg_hash(ctx.seed.wrapping_add(ctx.frame as u64));
            (hash as f64) / (u64::MAX as f64)
        }
        "noise1d" => {
            let x = args.first().copied().unwrap_or(0.0);
            noise1d(x, ctx.seed)
        }
        "noise2d" => {
            let x = args.first().copied().unwrap_or(0.0);
            let y = args.get(1).copied().unwrap_or(0.0);
            noise2d(x, y, ctx.seed)
        }

        // Unknown function
        _ => 0.0,
    }
}

/// PCG hash for deterministic random
fn pcg_hash(input: u64) -> u64 {
    let state = input.wrapping_mul(747796405).wrapping_add(2891336453);
    let shift = ((state >> 28) & 0x0F).wrapping_add(4); // Mask to ensure shift is 4-19
    let word = ((state.wrapping_shr(shift as u32)) ^ state).wrapping_mul(277803737);
    (word >> 22) ^ word
}

/// Simple 1D noise function (deterministic)
fn noise1d(x: f64, seed: u64) -> f64 {
    let xi = x.floor() as i64;
    let xf = x - x.floor();

    // Smoothstep
    let u = xf * xf * (3.0 - 2.0 * xf);

    // Hash at integer positions
    let h0 = pcg_hash(seed.wrapping_add(xi as u64));
    let h1 = pcg_hash(seed.wrapping_add((xi + 1) as u64));

    // Convert to [-1, 1]
    let v0 = (h0 as f64) / (u64::MAX as f64) * 2.0 - 1.0;
    let v1 = (h1 as f64) / (u64::MAX as f64) * 2.0 - 1.0;

    // Interpolate
    v0 + (v1 - v0) * u
}

/// Simple 2D noise function (deterministic)
fn noise2d(x: f64, y: f64, seed: u64) -> f64 {
    let xi = x.floor() as i64;
    let yi = y.floor() as i64;
    let xf = x - x.floor();
    let yf = y - y.floor();

    // Smoothstep
    let u = xf * xf * (3.0 - 2.0 * xf);
    let v = yf * yf * (3.0 - 2.0 * yf);

    // Hash at corners
    let hash = |x: i64, y: i64| -> f64 {
        let h = pcg_hash(
            seed.wrapping_add((x as u64).wrapping_mul(374761393))
                .wrapping_add(y as u64),
        );
        (h as f64) / (u64::MAX as f64) * 2.0 - 1.0
    };

    let v00 = hash(xi, yi);
    let v10 = hash(xi + 1, yi);
    let v01 = hash(xi, yi + 1);
    let v11 = hash(xi + 1, yi + 1);

    // Bilinear interpolation
    let v0 = v00 + (v10 - v00) * u;
    let v1 = v01 + (v11 - v01) * u;
    v0 + (v1 - v0) * v
}

/// Evaluate keyframes at a given time
pub fn eval_keyframe(keyframe: &KeyframeSpec, ctx: &EvalContext) -> f64 {
    let t = ctx.t;
    let stops = &keyframe.stops;

    if stops.is_empty() {
        return 0.0;
    }

    // Find the surrounding stops
    let mut prev_idx = 0;
    let mut next_idx = 0;

    for (i, stop) in stops.iter().enumerate() {
        if stop.time <= t {
            prev_idx = i;
        }
        if stop.time >= t {
            next_idx = i;
            break;
        }
        next_idx = i;
    }

    let prev_stop = &stops[prev_idx];
    let next_stop = &stops[next_idx];

    // Get values
    let prev_val = match &prev_stop.value {
        KeyframeValue::Const(v) => v.as_f64().unwrap_or(0.0),
        KeyframeValue::Expr(e) => eval_expr(e, ctx),
    };

    if prev_idx == next_idx {
        return prev_val;
    }

    let next_val = match &next_stop.value {
        KeyframeValue::Const(v) => v.as_f64().unwrap_or(0.0),
        KeyframeValue::Expr(e) => eval_expr(e, ctx),
    };

    // Calculate progress
    let segment_duration = next_stop.time - prev_stop.time;
    if segment_duration <= 0.0 {
        return prev_val;
    }

    let progress = (t - prev_stop.time) / segment_duration;

    // Apply easing
    let easing = next_stop
        .easing
        .as_deref()
        .unwrap_or(&keyframe.default_easing);
    let eased = eval_function(easing, &[progress], ctx);

    // Interpolate
    prev_val + (next_val - prev_val) * eased
}

#[cfg(test)]
mod tests {
    use super::*;

    fn make_ctx(t: f64) -> EvalContext {
        EvalContext::new(t, 60, 1920, 1080, 10.0, 12345)
    }

    #[test]
    fn test_const() {
        let expr = ExpressionNode::Const {
            value: PropertyValue::Number(42.0),
        };
        assert_eq!(eval_expr(&expr, &make_ctx(0.0)), 42.0);
    }

    #[test]
    fn test_var_t() {
        let expr = ExpressionNode::Var {
            name: "t".to_string(),
        };
        assert_eq!(eval_expr(&expr, &make_ctx(1.5)), 1.5);
    }

    #[test]
    fn test_binary_add() {
        let expr = ExpressionNode::Binary {
            op: "+".to_string(),
            left: Box::new(ExpressionNode::Const {
                value: PropertyValue::Number(10.0),
            }),
            right: Box::new(ExpressionNode::Const {
                value: PropertyValue::Number(5.0),
            }),
        };
        assert_eq!(eval_expr(&expr, &make_ctx(0.0)), 15.0);
    }

    #[test]
    fn test_sin() {
        let expr = ExpressionNode::Call {
            name: "sin".to_string(),
            args: vec![ExpressionNode::Const {
                value: PropertyValue::Number(0.0),
            }],
        };
        assert!((eval_expr(&expr, &make_ctx(0.0)) - 0.0).abs() < 0.001);

        let expr = ExpressionNode::Call {
            name: "sin".to_string(),
            args: vec![ExpressionNode::Var {
                name: "pi".to_string(),
            }],
        };
        assert!((eval_expr(&expr, &make_ctx(0.0)) - 0.0).abs() < 0.001);
    }

    #[test]
    fn test_lerp() {
        let expr = ExpressionNode::Call {
            name: "lerp".to_string(),
            args: vec![
                ExpressionNode::Const {
                    value: PropertyValue::Number(0.0),
                },
                ExpressionNode::Const {
                    value: PropertyValue::Number(100.0),
                },
                ExpressionNode::Const {
                    value: PropertyValue::Number(0.5),
                },
            ],
        };
        assert_eq!(eval_expr(&expr, &make_ctx(0.0)), 50.0);
    }

    #[test]
    fn test_easing() {
        let ctx = make_ctx(0.0);

        // Linear at 0.5 should be 0.5
        assert_eq!(eval_function("linear", &[0.5], &ctx), 0.5);

        // outCubic at 1.0 should be 1.0
        assert!((eval_function("outCubic", &[1.0], &ctx) - 1.0).abs() < 0.001);

        // outBack should overshoot
        let out_back_mid = eval_function("outBack", &[0.5], &ctx);
        assert!(out_back_mid > 0.5); // Should have overshoot effect
    }

    #[test]
    fn test_ternary() {
        // t > 0.5 ? 100 : 0
        let expr = ExpressionNode::Ternary {
            condition: Box::new(ExpressionNode::Binary {
                op: ">".to_string(),
                left: Box::new(ExpressionNode::Var {
                    name: "t".to_string(),
                }),
                right: Box::new(ExpressionNode::Const {
                    value: PropertyValue::Number(0.5),
                }),
            }),
            consequent: Box::new(ExpressionNode::Const {
                value: PropertyValue::Number(100.0),
            }),
            alternate: Box::new(ExpressionNode::Const {
                value: PropertyValue::Number(0.0),
            }),
        };

        assert_eq!(eval_expr(&expr, &make_ctx(0.3)), 0.0);
        assert_eq!(eval_expr(&expr, &make_ctx(0.7)), 100.0);
    }

    #[test]
    fn test_deterministic_random() {
        let ctx1 = make_ctx(1.0);
        let ctx2 = make_ctx(1.0);
        let ctx3 = make_ctx(2.0);

        let r1 = eval_function("rand", &[], &ctx1);
        let r2 = eval_function("rand", &[], &ctx2);
        let r3 = eval_function("rand", &[], &ctx3);

        // Same frame + seed = same result
        assert_eq!(r1, r2);
        // Different frame = different result
        assert_ne!(r1, r3);
    }
}
