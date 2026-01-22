// ============================================================================
// svideo - Video as SVG
// Main entry point for the authoring DSL
// ============================================================================

// Core types
export type {
  // Expression types
  ExpressionNode,
  ConstExpr,
  VarExpr,
  BinaryExpr,
  UnaryExpr,
  CallExpr,
  TernaryExpr,
  ExpressionBuilder,
  
  // Keyframe types
  EasingName,
  KeyframeStop,
  KeyframeSpec,
  KeyframeMap,
  KeyframeOptions,
  
  // Property types
  PropertyValue,
  CompiledProperty,
  DynamicValue,
  EvalContext,
  
  // Node types
  TransformProps,
  RectProps,
  CircleProps,
  PathProps,
  TextProps,
  SvgProps,
  GroupProps,
  ImageProps,
  Node,
  NodeSpec,
  BaseNodeSpec,
  RectNodeSpec,
  CircleNodeSpec,
  PathNodeSpec,
  TextNodeSpec,
  SvgNodeSpec,
  GroupNodeSpec,
  ImageNodeSpec,
  
  // Gradient types
  GradientStop,
  LinearGradient,
  RadialGradient,
  Gradient,
  FillValue,
  
  // Effect types
  ShadowEffect,
  BlurEffect,
  MaskRef,
  SpringConfig,
  
  // Composition types
  CompositionDef,
  Composition,
  SceneSpec,
  AssetSpec,
  FontSpec,
  SceneMetadata,
  
  // Render types
  RenderSettings,
} from './types';

// DSL functions
export {
  // Composition
  comp,
  
  // Primitives
  rect,
  circle,
  path,
  text,
  svg,
  group,
  image,
  
  // Gradients
  linearGradient,
  radialGradient,
  stop,
  
  // Spring animation
  spring,
  
  // Keyframes
  kf,
  parseTimeString,
  
  // Expression template
  expr,
  
  // Variables
  t,
  fps,
  frame,
  width,
  height,
  duration,
  seed,
  
  // Constants
  PI,
  TAU,
  E,
  
  // Math operations
  add,
  sub,
  mul,
  div,
  mod,
  pow,
  
  // Math functions
  sin,
  cos,
  tan,
  asin,
  acos,
  atan,
  atan2,
  sqrt,
  abs,
  floor,
  ceil,
  round,
  sign,
  exp,
  log,
  
  // Interpolation
  min,
  max,
  clamp,
  lerp,
  smoothstep,
  clamp01,
  
  // Easing functions
  linear,
  inQuad,
  outQuad,
  inOutQuad,
  inCubic,
  outCubic,
  inOutCubic,
  inQuart,
  outQuart,
  inOutQuart,
  inQuint,
  outQuint,
  inOutQuint,
  inSine,
  outSine,
  inOutSine,
  inExpo,
  outExpo,
  inOutExpo,
  inCirc,
  outCirc,
  inOutCirc,
  inBack,
  outBack,
  inOutBack,
  inElastic,
  outElastic,
  inOutElastic,
  inBounce,
  outBounce,
  inOutBounce,
  
  // Random
  rand,
  noise1d,
  noise2d,
} from './dsl';

// Compiler
export {
  compile,
  compileFile,
  serializeSpec,
  type CompileOptions,
  type CompileResult,
  type CompileError,
} from './compiler';

// Expression parser (for advanced use)
export {
  parseExpression,
  ExpressionParseError,
} from './expr';

// Helpers - Animation utilities
export {
  stagger,
  staggerNodes,
  timeline,
  sequence,
  fadeIn,
  fadeOut,
  slideIn,
  pop,
  delay,
  hold,
  type StaggerOptions,
  type Timeline,
  type SequenceItem,
  type FadeInOptions,
  type SlideOptions,
  type PopOptions,
} from './helpers';
