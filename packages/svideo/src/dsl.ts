// ============================================================================
// DSL - User-facing authoring API
// ============================================================================

import type {
  Node,
  Composition,
  CompositionDef,
  RectProps,
  CircleProps,
  PathProps,
  TextProps,
  SvgProps,
  GroupProps,
  ImageProps,
  KeyframeMap,
  KeyframeOptions,
  EasingName,
  KeyframeSpec,
  KeyframeStop,
  ExpressionBuilder,
  ExpressionNode,
  TransformProps,
  DynamicValue,
  EvalContext,
  LinearGradient,
  RadialGradient,
  GradientStop,
  SpringConfig,
} from './types';
import { parseExpression } from './expr';

/**
 * Parse a time string like "0s", "1.5s", "500ms" into seconds
 */
export function parseTimeString(time: string): number {
  const trimmed = time.trim();
  
  if (trimmed.endsWith('ms')) {
    const ms = parseFloat(trimmed.slice(0, -2));
    if (isNaN(ms)) {
      throw new Error(`Invalid time string: ${time}`);
    }
    return ms / 1000;
  }
  
  if (trimmed.endsWith('s')) {
    const s = parseFloat(trimmed.slice(0, -1));
    if (isNaN(s)) {
      throw new Error(`Invalid time string: ${time}`);
    }
    return s;
  }
  
  // Try parsing as a plain number (assumed to be seconds)
  const num = parseFloat(trimmed);
  if (isNaN(num)) {
    throw new Error(`Invalid time string: ${time}. Expected format: "1s", "500ms", or a number`);
  }
  return num;
}

/**
 * Valid easing names - must match EasingName type and Rust eval.rs
 */
const VALID_EASINGS = new Set<string>([
  'linear',
  'inQuad', 'outQuad', 'inOutQuad',
  'inCubic', 'outCubic', 'inOutCubic',
  'inQuart', 'outQuart', 'inOutQuart',
  'inQuint', 'outQuint', 'inOutQuint',
  'inSine', 'outSine', 'inOutSine',
  'inExpo', 'outExpo', 'inOutExpo',
  'inCirc', 'outCirc', 'inOutCirc',
  'inBack', 'outBack', 'inOutBack',
  'inElastic', 'outElastic', 'inOutElastic',
  'inBounce', 'outBounce', 'inOutBounce',
]);

/**
 * Validate an easing name
 */
function validateEasing(easing: string): void {
  if (!VALID_EASINGS.has(easing)) {
    const suggestions = Array.from(VALID_EASINGS)
      .filter(e => e.toLowerCase().includes(easing.toLowerCase().replace('ease', '')))
      .slice(0, 3);
    
    let msg = `Invalid easing "${easing}".`;
    if (suggestions.length > 0) {
      msg += ` Did you mean: ${suggestions.join(', ')}?`;
    }
    msg += ` Valid easings: ${Array.from(VALID_EASINGS).join(', ')}`;
    throw new Error(msg);
  }
}

/**
 * Create keyframes from a time->value map
 * @param map - Object mapping time strings to values
 * @param optionsOrEasing - Either a KeyframeOptions object or an easing name string
 */
export function kf<T extends number | string>(
  map: KeyframeMap<T>,
  optionsOrEasing: KeyframeOptions | EasingName = {}
): KeyframeSpec {
  // Support both string shorthand and options object
  const options: KeyframeOptions = typeof optionsOrEasing === 'string' 
    ? { easing: optionsOrEasing } 
    : optionsOrEasing;
  const { easing = 'linear' } = options;
  
  // Validate easing name
  validateEasing(easing);
  
  const stops: KeyframeStop[] = [];
  
  for (const [timeStr, value] of Object.entries(map)) {
    const time = parseTimeString(timeStr);
    
    let compiledValue: number | string | ExpressionNode;
    if (typeof value === 'object' && value !== null && '__expr' in value) {
      compiledValue = (value as ExpressionBuilder<unknown>).__expr;
    } else {
      compiledValue = value as T;
    }
    
    stops.push({
      time,
      value: compiledValue,
      easing,
    });
  }
  
  // Sort stops by time
  stops.sort((a, b) => a.time - b.time);
  
  if (stops.length === 0) {
    throw new Error('Keyframes must have at least one stop');
  }
  
  return {
    kind: 'Keyframe',
    stops,
    defaultEasing: easing,
  };
}

/**
 * Check if a value is an expression builder
 */
function isExprBuilder(val: unknown): val is ExpressionBuilder<unknown> {
  return typeof val === 'object' && val !== null && '__expr' in val;
}

/**
 * Check if a value is a keyframe spec
 */
function isKeyframeSpec(val: unknown): val is KeyframeSpec {
  return typeof val === 'object' && val !== null && 'kind' in val && (val as any).kind === 'Keyframe';
}

/**
 * Check if a value is a function (runtime dynamic value)
 */
function isDynamicFunction(val: unknown): val is (t: number, ctx: EvalContext) => unknown {
  return typeof val === 'function';
}

/**
 * Convert a dynamic value to an expression or constant
 * If it's a function, we need to analyze it or throw an error
 */
function compileDynamicValue(value: DynamicValue<unknown>, propName: string): ExpressionNode | KeyframeSpec | number | string | boolean {
  if (value === undefined || value === null) {
    throw new Error(`Property ${propName} cannot be undefined or null`);
  }
  
  if (typeof value === 'number' || typeof value === 'string' || typeof value === 'boolean') {
    return value;
  }
  
  if (isExprBuilder(value)) {
    return value.__expr;
  }
  
  if (isKeyframeSpec(value)) {
    return value;
  }
  
  if (isDynamicFunction(value)) {
    // Functions need to be converted to expressions
    // We'll try to extract the function body and parse it
    const fnStr = value.toString();
    
    // Try to extract arrow function body
    // Patterns: (t) => expr, t => expr, (t, ctx) => expr
    const arrowMatch = fnStr.match(/^\s*(?:\(([^)]*)\)|(\w+))\s*=>\s*(.+)$/s);
    if (arrowMatch) {
      const body = arrowMatch[3]!.trim();
      // Remove trailing semicolon if present
      const cleanBody = body.replace(/;$/, '').trim();
      
      try {
        // Convert JS Math functions to our expression language
        let exprStr = cleanBody
          .replace(/Math\.PI/g, 'pi')
          .replace(/Math\.E/g, 'e')
          .replace(/Math\.sin/g, 'sin')
          .replace(/Math\.cos/g, 'cos')
          .replace(/Math\.tan/g, 'tan')
          .replace(/Math\.abs/g, 'abs')
          .replace(/Math\.sqrt/g, 'sqrt')
          .replace(/Math\.pow/g, 'pow')
          .replace(/Math\.floor/g, 'floor')
          .replace(/Math\.ceil/g, 'ceil')
          .replace(/Math\.round/g, 'round')
          .replace(/Math\.min/g, 'min')
          .replace(/Math\.max/g, 'max')
          .replace(/Math\.exp/g, 'exp')
          .replace(/Math\.log/g, 'log');
        
        return parseExpression(exprStr);
      } catch (e) {
        throw new Error(
          `Cannot compile function for property "${propName}": ${(e as Error).message}\n` +
          `Function body: ${cleanBody}\n` +
          `Use the expr\`...\` template or expression builder API instead of arrow functions for complex expressions.`
        );
      }
    }
    
    throw new Error(
      `Cannot compile function for property "${propName}". ` +
      `Use the expr\`...\` template or expression builder API instead.`
    );
  }
  
  throw new Error(`Invalid value for property ${propName}: ${typeof value}`);
}

let nodeIdCounter = 0;

/**
 * Create a node with the given type and props
 */
function createNode(type: string, props: Record<string, unknown>): Node {
  return {
    __node: true,
    type,
    props: { ...props, id: props.id ?? `${type}_${nodeIdCounter++}` },
    children: props.children as Node[] | undefined,
  };
}

// ============================================================================
// Primitive node constructors
// ============================================================================

export function rect(props: RectProps = {}): Node {
  return createNode('rect', props);
}

export function circle(props: CircleProps = {}): Node {
  return createNode('circle', props);
}

export function path(props: PathProps): Node {
  return createNode('path', props);
}

export function text(props: TextProps): Node {
  return createNode('text', props);
}

export function svg(props: SvgProps): Node {
  return createNode('svg', props);
}

export function group(props: GroupProps = {}): Node {
  return createNode('group', props);
}

export function image(props: ImageProps): Node {
  return createNode('image', props);
}

// ============================================================================
// Gradient helpers
// ============================================================================

/**
 * Create a linear gradient
 * @param angle Angle in degrees (0 = left to right, 90 = top to bottom)
 * @param stops Array of gradient stops with offset (0-1) and color
 */
export function linearGradient(angle: number, stops: GradientStop[]): LinearGradient {
  return {
    type: 'linear',
    angle,
    stops,
  };
}

/**
 * Create a radial gradient
 * @param stops Array of gradient stops
 * @param opts Optional center (cx, cy) and radius (r), all 0-1
 */
export function radialGradient(
  stops: GradientStop[],
  opts: { cx?: number; cy?: number; r?: number } = {}
): RadialGradient {
  return {
    type: 'radial',
    cx: opts.cx,
    cy: opts.cy,
    r: opts.r,
    stops,
  };
}

/**
 * Create a gradient stop
 */
export function stop(offset: number, color: string): GradientStop {
  return { offset, color };
}

// ============================================================================
// Spring animation helper
// ============================================================================

/**
 * Generate keyframes from a spring animation
 * @param from Starting value
 * @param to Target value
 * @param config Spring configuration
 * @param duration Duration in seconds to simulate (spring settles within this time)
 * @param fps Keyframe density (default: 60)
 */
export function spring(
  from: number,
  to: number,
  config: SpringConfig = {},
  duration: number = 1,
  fps: number = 60
): KeyframeSpec {
  const {
    mass = 1,
    stiffness = 100,
    damping = 10,
    velocity = 0,
  } = config;

  const stops: KeyframeStop[] = [];
  const dt = 1 / fps;
  const numFrames = Math.ceil(duration * fps);

  let x = from;
  let v = velocity;
  const target = to;

  for (let i = 0; i <= numFrames; i++) {
    const time = i * dt;
    stops.push({
      time,
      value: x,
      easing: 'linear', // Spring handles its own easing via physics
    });

    // Spring physics: F = -k * displacement - c * velocity
    const displacement = x - target;
    const springForce = -stiffness * displacement;
    const dampingForce = -damping * v;
    const acceleration = (springForce + dampingForce) / mass;

    v += acceleration * dt;
    x += v * dt;
  }

  return {
    kind: 'Keyframe',
    stops,
    defaultEasing: 'linear',
  };
}

// ============================================================================
// Composition
// ============================================================================

/**
 * Create a composition
 */
export function comp(def: CompositionDef): Composition {
  // Reset node ID counter for each composition
  nodeIdCounter = 0;
  
  // Validate
  if (!def.size || def.size.length !== 2) {
    throw new Error('Composition must have a size [width, height]');
  }
  if (def.duration <= 0) {
    throw new Error('Composition must have a positive duration');
  }
  if (!def.nodes || def.nodes.length === 0) {
    throw new Error('Composition must have at least one node');
  }
  
  return {
    __composition: true,
    def,
  };
}

// ============================================================================
// Export convenience functions
// ============================================================================

export { expr, t, fps, frame, width, height, duration, seed, PI, TAU, E } from './expr';
export {
  sin, cos, tan, asin, acos, atan, atan2,
  sqrt, abs, floor, ceil, round, sign, exp, log,
  min, max, clamp, lerp, smoothstep,
  linear, inQuad, outQuad, inOutQuad,
  inCubic, outCubic, inOutCubic,
  inQuart, outQuart, inOutQuart,
  inQuint, outQuint, inOutQuint,
  inSine, outSine, inOutSine,
  inExpo, outExpo, inOutExpo,
  inCirc, outCirc, inOutCirc,
  inBack, outBack, inOutBack,
  inElastic, outElastic, inOutElastic,
  inBounce, outBounce, inOutBounce,
  clamp01, add, sub, mul, div, mod, pow,
  rand, noise1d, noise2d,
} from './expr';
