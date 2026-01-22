//! svideo-core library
//!
//! Re-exports for use as a library

pub mod eval;
pub mod pipeline;
pub mod render;
pub mod spec;
pub mod svg;

pub use eval::EvalContext;
pub use pipeline::{render_frames, render_to_pngs, render_to_stdout};
pub use render::RenderCache;
pub use spec::{RenderSettings, SceneSpec};
