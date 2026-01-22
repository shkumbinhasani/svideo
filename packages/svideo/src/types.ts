// ============================================================================
// Core Types for svideo - Video as SVG System
// ============================================================================

/**
 * Expression AST - A safe, deterministic expression language
 * that can be evaluated in Rust without executing arbitrary JS
 */
export type ExpressionNode =
  | ConstExpr
  | VarExpr
  | BinaryExpr
  | UnaryExpr
  | CallExpr
  | TernaryExpr;

export interface ConstExpr {
  kind: 'Const';
  value: number | string | boolean;
}

export interface VarExpr {
  kind: 'Var';
  name: 't' | 'fps' | 'frame' | 'width' | 'height' | 'duration' | 'seed' | 'pi' | 'e' | 'tau';
}

export interface BinaryExpr {
  kind: 'Binary';
  op: '+' | '-' | '*' | '/' | '%' | '**' | '<' | '>' | '<=' | '>=' | '==' | '!=' | '&&' | '||';
  left: ExpressionNode;
  right: ExpressionNode;
}

export interface UnaryExpr {
  kind: 'Unary';
  op: '-' | '!';
  operand: ExpressionNode;
}

export interface CallExpr {
  kind: 'Call';
  name: string;
  args: ExpressionNode[];
}

export interface TernaryExpr {
  kind: 'Ternary';
  condition: ExpressionNode;
  consequent: ExpressionNode;
  alternate: ExpressionNode;
}

/**
 * Easing function names supported by the system
 */
export type EasingName =
  | 'linear'
  | 'inQuad'
  | 'outQuad'
  | 'inOutQuad'
  | 'inCubic'
  | 'outCubic'
  | 'inOutCubic'
  | 'inQuart'
  | 'outQuart'
  | 'inOutQuart'
  | 'inQuint'
  | 'outQuint'
  | 'inOutQuint'
  | 'inSine'
  | 'outSine'
  | 'inOutSine'
  | 'inExpo'
  | 'outExpo'
  | 'inOutExpo'
  | 'inCirc'
  | 'outCirc'
  | 'inOutCirc'
  | 'inBack'
  | 'outBack'
  | 'inOutBack'
  | 'inElastic'
  | 'outElastic'
  | 'inOutElastic'
  | 'inBounce'
  | 'outBounce'
  | 'inOutBounce';

/**
 * Spring animation configuration
 */
export interface SpringConfig {
  mass?: number;      // default: 1
  stiffness?: number; // default: 100
  damping?: number;   // default: 10
  velocity?: number;  // initial velocity, default: 0
}

/**
 * Gradient stop
 */
export interface GradientStop {
  offset: number; // 0-1
  color: string;
}

/**
 * Linear gradient definition
 */
export interface LinearGradient {
  type: 'linear';
  angle?: number; // degrees, default 0 (left to right)
  stops: GradientStop[];
}

/**
 * Radial gradient definition
 */
export interface RadialGradient {
  type: 'radial';
  cx?: number; // center x (0-1), default 0.5
  cy?: number; // center y (0-1), default 0.5
  r?: number;  // radius (0-1), default 0.5
  stops: GradientStop[];
}

export type Gradient = LinearGradient | RadialGradient;

/**
 * Shadow effect
 */
export interface ShadowEffect {
  color?: string;   // default: 'rgba(0,0,0,0.5)'
  offsetX?: number; // default: 0
  offsetY?: number; // default: 4
  blur?: number;    // default: 8
}

/**
 * Blur effect
 */
export interface BlurEffect {
  radius: number;
}

/**
 * Mask/clip reference
 */
export interface MaskRef {
  id: string; // reference to another node's id
  type?: 'mask' | 'clip'; // default: 'mask'
}

/**
 * Keyframe definition for a property
 */
export interface KeyframeStop {
  time: number; // seconds
  value: number | string | ExpressionNode;
  easing?: EasingName;
}

export interface KeyframeSpec {
  kind: 'Keyframe';
  stops: KeyframeStop[];
  defaultEasing: EasingName;
}

/**
 * Property value can be constant, expression, or keyframed
 */
export type PropertyValue =
  | number
  | string
  | boolean
  | ExpressionNode
  | KeyframeSpec;

/**
 * Compiled property for SceneSpec
 */
export interface CompiledProperty {
  kind: 'Const' | 'Expr' | 'Keyframe';
  value?: number | string | boolean;
  expr?: ExpressionNode;
  keyframe?: KeyframeSpec;
}

/**
 * Fill value - can be a color string or a gradient
 */
export type FillValue = string | Gradient;

/**
 * Transform properties common to all nodes
 */
export interface TransformProps {
  x?: PropertyValue;
  y?: PropertyValue;
  scale?: PropertyValue;
  scaleX?: PropertyValue;
  scaleY?: PropertyValue;
  rotate?: PropertyValue; // degrees
  skewX?: PropertyValue;
  skewY?: PropertyValue;
  anchorX?: PropertyValue;
  anchorY?: PropertyValue;
  anchor?: 'center' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';
  opacity?: PropertyValue;
  // Blur effect (flat)
  blur?: PropertyValue;
  // Shadow effect (flat properties - all animatable)
  shadowColor?: string;
  shadowOffsetX?: PropertyValue;
  shadowOffsetY?: PropertyValue;
  shadowBlur?: PropertyValue;
  // Masking/clipping (reference to another node's id)
  mask?: string;
  clip?: string;
}

/**
 * Base node interface
 */
export interface BaseNodeSpec {
  id?: string;
  type: string;
  transform: Record<string, CompiledProperty>;
  props: Record<string, CompiledProperty>;
  children?: NodeSpec[];
}

/**
 * Rectangle node
 */
export interface RectNodeSpec extends BaseNodeSpec {
  type: 'rect';
}

/**
 * Circle node
 */
export interface CircleNodeSpec extends BaseNodeSpec {
  type: 'circle';
}

/**
 * Path node (SVG path data)
 */
export interface PathNodeSpec extends BaseNodeSpec {
  type: 'path';
}

/**
 * Text node
 */
export interface TextNodeSpec extends BaseNodeSpec {
  type: 'text';
}

/**
 * External SVG node
 */
export interface SvgNodeSpec extends BaseNodeSpec {
  type: 'svg';
}

/**
 * Group node for composing children
 */
export interface GroupNodeSpec extends BaseNodeSpec {
  type: 'group';
}

/**
 * Image node
 */
export interface ImageNodeSpec extends BaseNodeSpec {
  type: 'image';
}

export type NodeSpec =
  | RectNodeSpec
  | CircleNodeSpec
  | PathNodeSpec
  | TextNodeSpec
  | SvgNodeSpec
  | GroupNodeSpec
  | ImageNodeSpec;

/**
 * Full scene specification - the JSON that Rust consumes
 */
export interface SceneSpec {
  version: '1.0';
  width: number;
  height: number;
  duration: number; // seconds
  background?: string;
  seed: number;
  nodes: NodeSpec[];
  assets: AssetSpec[];
  fonts: FontSpec[];
  metadata: SceneMetadata;
}

export interface AssetSpec {
  id: string;
  type: 'svg' | 'image';
  path: string;
  content?: string; // embedded content for SVGs
}

export interface FontSpec {
  family: string;
  path?: string;
  weight?: number;
  style?: 'normal' | 'italic';
}

export interface SceneMetadata {
  sourceFile: string;
  compiledAt: string;
  dependencies: string[];
}

/**
 * Render settings passed to the Rust core
 */
export interface RenderSettings {
  fps: number;
  startTime?: number;
  endTime?: number;
  width?: number;
  height?: number;
  motionBlur?: {
    samples: number;
    shutterAngle: number; // 0-360 degrees
  };
  outputFormat: 'rgba' | 'png' | 'mp4' | 'webm' | 'gif';
  outputPath?: string;
  ffmpegPreset?: 'h264' | 'h264_hw' | 'prores' | 'webm';
  crf?: number;
  audioPath?: string;
}

// ============================================================================
// Authoring DSL Types (user-facing)
// ============================================================================

/**
 * Context available in expression evaluation
 */
export interface EvalContext {
  t: number;
  fps: number;
  frame: number;
  width: number;
  height: number;
  duration: number;
  seed: number;
}

/**
 * Dynamic value type - can be constant or time-based function
 */
export type DynamicValue<T> = T | ((t: number, ctx: EvalContext) => T) | ExpressionBuilder<T>;

/**
 * Expression builder for type-safe expression construction
 */
export interface ExpressionBuilder<T> {
  __expr: ExpressionNode;
  __type: T;
}

/**
 * Keyframe input map - "0s": value, "1.5s": value, etc.
 */
export type KeyframeMap<T> = Record<string, T | ExpressionBuilder<T>>;

export interface KeyframeOptions {
  easing?: EasingName;
}

/**
 * Node authoring props
 */
export interface RectProps extends TransformProps {
  w?: DynamicValue<number>;
  h?: DynamicValue<number>;
  fill?: DynamicValue<string> | Gradient;
  stroke?: DynamicValue<string> | Gradient;
  strokeWidth?: DynamicValue<number>;
  rx?: DynamicValue<number>;
  ry?: DynamicValue<number>;
}

export interface CircleProps extends TransformProps {
  r?: DynamicValue<number>;
  fill?: DynamicValue<string> | Gradient;
  stroke?: DynamicValue<string> | Gradient;
  strokeWidth?: DynamicValue<number>;
}

export interface PathProps extends TransformProps {
  d: string;
  fill?: DynamicValue<string> | Gradient;
  stroke?: DynamicValue<string> | Gradient;
  strokeWidth?: DynamicValue<number>;
}

export interface TextProps extends TransformProps {
  value: DynamicValue<string>;
  size?: DynamicValue<number>;
  fill?: DynamicValue<string>;
  fontFamily?: string;
  fontWeight?: number;
  align?: 'left' | 'center' | 'right';
  baseline?: 'top' | 'middle' | 'bottom';
}

export interface SvgProps extends TransformProps {
  src: string;
  tint?: DynamicValue<string>;
}

export interface ImageProps extends TransformProps {
  src: string;
  w?: DynamicValue<number>;
  h?: DynamicValue<number>;
  fit?: 'fill' | 'contain' | 'cover';
}

export interface GroupProps extends TransformProps {
  children?: Node[];
}

/**
 * Node types for authoring
 */
export interface Node {
  __node: true;
  type: string;
  props: Record<string, unknown>;
  children?: Node[];
}

/**
 * Composition definition
 */
export interface CompositionDef {
  size: [number, number];
  duration: number;
  background?: string;
  seed?: number;
  nodes: Node[];
  fonts?: FontSpec[];
}

export interface Composition {
  __composition: true;
  def: CompositionDef;
}
