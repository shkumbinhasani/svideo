// ============================================================================
// Helpers - Animation utilities and helper functions
// ============================================================================

import type {
  Node,
  KeyframeSpec,
  KeyframeStop,
  KeyframeMap,
  KeyframeOptions,
  EasingName,
  TransformProps,
} from './types';
import { parseTimeString, kf } from './dsl';

// ============================================================================
// Stagger Helper
// ============================================================================

export interface StaggerOptions extends KeyframeOptions {
  /** Delay between each item (e.g., '0.1s', '100ms', or number in seconds) */
  delay: string | number;
  /** Starting delay before first item (default: 0) */
  startDelay?: string | number;
}

/**
 * Create staggered keyframes for an index in a list.
 * 
 * @example
 * // Three cards appearing with 0.1s stagger
 * cards.map((card, i) => rect({
 *   opacity: stagger(i, { '0s': 0, '0.2s': 1 }, { delay: '0.1s' }),
 *   y: stagger(i, { '0s': 100, '0.3s': 0 }, { delay: '0.1s', easing: 'outCubic' }),
 * }))
 */
export function stagger<T extends number | string>(
  index: number,
  map: KeyframeMap<T>,
  options: StaggerOptions
): KeyframeSpec {
  const delay = typeof options.delay === 'string' 
    ? parseTimeString(options.delay) 
    : options.delay;
  const startDelay = options.startDelay 
    ? (typeof options.startDelay === 'string' ? parseTimeString(options.startDelay) : options.startDelay)
    : 0;
  
  const offset = startDelay + (index * delay);
  
  // Create new map with offset times
  const offsetMap: KeyframeMap<T> = {};
  for (const [timeStr, value] of Object.entries(map)) {
    const time = parseTimeString(timeStr);
    const newTime = time + offset;
    offsetMap[`${newTime}s`] = value;
  }
  
  return kf(offsetMap, { easing: options.easing });
}

/**
 * Create multiple staggered nodes from a factory function.
 * 
 * @example
 * // Create 5 staggered circles
 * ...staggerNodes(5, (i, delay) => circle({
 *   x: 100 + i * 50,
 *   y: 100,
 *   r: 20,
 *   opacity: delay({ '0s': 0, '0.2s': 1 }),
 * }), { delay: '0.1s' })
 */
export function staggerNodes<T extends Node>(
  count: number,
  factory: (index: number, delay: <V extends number | string>(map: KeyframeMap<V>, opts?: KeyframeOptions) => KeyframeSpec) => T | T[],
  options: Omit<StaggerOptions, 'easing'> & { easing?: EasingName }
): T[] {
  const nodes: T[] = [];
  
  for (let i = 0; i < count; i++) {
    const delayFn = <V extends number | string>(map: KeyframeMap<V>, opts?: KeyframeOptions) => 
      stagger(i, map, { ...options, ...opts });
    
    const result = factory(i, delayFn);
    if (Array.isArray(result)) {
      nodes.push(...result);
    } else {
      nodes.push(result);
    }
  }
  
  return nodes;
}

// ============================================================================
// Timeline / Marker System
// ============================================================================

export interface Timeline {
  /** Current position in seconds */
  position: number;
  /** Named markers */
  markers: Map<string, number>;
  /** Add a marker at the current position */
  mark(name: string): Timeline;
  /** Add a marker at a specific time */
  markAt(name: string, time: string | number): Timeline;
  /** Move position forward */
  advance(duration: string | number): Timeline;
  /** Set position to a specific time */
  seek(time: string | number): Timeline;
  /** Get time relative to a marker */
  after(marker: string, offset?: string | number): number;
  /** Resolve a time string that may contain marker references */
  resolve(time: string): number;
  /** Create keyframes with marker-aware timing */
  kf<T extends number | string>(map: Record<string, T>, options?: KeyframeOptions): KeyframeSpec;
}

/**
 * Create a timeline for managing animation timing with markers.
 * 
 * @example
 * const tl = timeline();
 * 
 * tl.markAt('intro', '0s');
 * tl.markAt('content', '1.2s');
 * tl.markAt('outro', '4s');
 * 
 * // Use markers in keyframes
 * opacity: tl.kf({ '@intro': 0, '@intro+0.3s': 1, '@outro': 1, '@outro+0.5s': 0 })
 */
export function timeline(startPosition: number = 0): Timeline {
  const markers = new Map<string, number>();
  let position = startPosition;
  
  const tl: Timeline = {
    get position() { return position; },
    markers,
    
    mark(name: string) {
      markers.set(name, position);
      return tl;
    },
    
    markAt(name: string, time: string | number) {
      const t = typeof time === 'string' ? parseTimeString(time) : time;
      markers.set(name, t);
      return tl;
    },
    
    advance(duration: string | number) {
      const d = typeof duration === 'string' ? parseTimeString(duration) : duration;
      position += d;
      return tl;
    },
    
    seek(time: string | number) {
      position = typeof time === 'string' ? parseTimeString(time) : time;
      return tl;
    },
    
    after(marker: string, offset: string | number = 0) {
      const markerTime = markers.get(marker);
      if (markerTime === undefined) {
        throw new Error(`Unknown marker: ${marker}`);
      }
      const off = typeof offset === 'string' ? parseTimeString(offset) : offset;
      return markerTime + off;
    },
    
    resolve(time: string): number {
      // Check for marker reference: @markerName or @markerName+0.5s or @markerName-0.2s
      const markerMatch = time.match(/^@(\w+)([+-][\d.]+(?:m?s)?)?$/);
      if (markerMatch) {
        const [, markerName, offsetStr] = markerMatch;
        const markerTime = markers.get(markerName!);
        if (markerTime === undefined) {
          throw new Error(`Unknown marker: ${markerName}`);
        }
        if (offsetStr) {
          const offset = parseTimeString(offsetStr.replace(/^\+/, ''));
          return markerTime + offset;
        }
        return markerTime;
      }
      
      // Regular time string
      return parseTimeString(time);
    },
    
    kf<T extends number | string>(map: Record<string, T>, options?: KeyframeOptions): KeyframeSpec {
      // Resolve all marker references in the map
      const resolvedMap: KeyframeMap<T> = {};
      for (const [timeStr, value] of Object.entries(map)) {
        const resolvedTime = tl.resolve(timeStr);
        resolvedMap[`${resolvedTime}s`] = value;
      }
      return kf(resolvedMap, options);
    },
  };
  
  return tl;
}

// ============================================================================
// Sequence Helper
// ============================================================================

export interface SequenceItem<T> {
  duration: string | number;
  values: T | ((progress: number) => T);
}

/**
 * Create keyframes from a sequence of durations and values.
 * Useful for step-based animations.
 * 
 * @example
 * // Typing animation
 * value: sequence([
 *   { duration: '0.2s', values: 'H' },
 *   { duration: '0.2s', values: 'He' },
 *   { duration: '0.2s', values: 'Hel' },
 *   { duration: '0.2s', values: 'Hell' },
 *   { duration: '0.2s', values: 'Hello' },
 * ])
 */
export function sequence<T extends number | string>(
  items: SequenceItem<T>[],
  options?: KeyframeOptions
): KeyframeSpec {
  const map: KeyframeMap<T> = {};
  let currentTime = 0;
  
  for (const item of items) {
    const duration = typeof item.duration === 'string' 
      ? parseTimeString(item.duration) 
      : item.duration;
    
    const value = typeof item.values === 'function' 
      ? item.values(0) 
      : item.values;
    
    map[`${currentTime}s`] = value;
    currentTime += duration;
  }
  
  // Add final keyframe to hold the last value
  if (items.length > 0) {
    const lastItem = items[items.length - 1]!;
    const lastValue = typeof lastItem.values === 'function' 
      ? lastItem.values(1) 
      : lastItem.values;
    map[`${currentTime}s`] = lastValue;
  }
  
  return kf(map, options);
}

// ============================================================================
// Animation Presets
// ============================================================================

export interface FadeInOptions extends KeyframeOptions {
  delay?: string | number;
  duration?: string | number;
}

/**
 * Quick fade-in animation.
 * 
 * @example
 * opacity: fadeIn({ delay: '0.5s', duration: '0.3s', easing: 'outCubic' })
 */
export function fadeIn(options: FadeInOptions = {}): KeyframeSpec {
  const delay = options.delay 
    ? (typeof options.delay === 'string' ? parseTimeString(options.delay) : options.delay)
    : 0;
  const duration = options.duration
    ? (typeof options.duration === 'string' ? parseTimeString(options.duration) : options.duration)
    : 0.3;
  
  return kf({
    [`${delay}s`]: 0,
    [`${delay + duration}s`]: 1,
  }, { easing: options.easing ?? 'outCubic' });
}

/**
 * Quick fade-out animation.
 */
export function fadeOut(options: FadeInOptions = {}): KeyframeSpec {
  const delay = options.delay 
    ? (typeof options.delay === 'string' ? parseTimeString(options.delay) : options.delay)
    : 0;
  const duration = options.duration
    ? (typeof options.duration === 'string' ? parseTimeString(options.duration) : options.duration)
    : 0.3;
  
  return kf({
    [`${delay}s`]: 1,
    [`${delay + duration}s`]: 0,
  }, { easing: options.easing ?? 'inCubic' });
}

export interface SlideOptions extends FadeInOptions {
  from?: { x?: number; y?: number };
  to?: { x?: number; y?: number };
}

/**
 * Slide animation helper.
 * 
 * @example
 * y: slideIn({ from: { y: 50 }, duration: '0.4s', easing: 'outCubic' })
 */
export function slideIn(axis: 'x' | 'y', options: SlideOptions = {}): KeyframeSpec {
  const delay = options.delay 
    ? (typeof options.delay === 'string' ? parseTimeString(options.delay) : options.delay)
    : 0;
  const duration = options.duration
    ? (typeof options.duration === 'string' ? parseTimeString(options.duration) : options.duration)
    : 0.4;
  
  const from = axis === 'x' ? (options.from?.x ?? 50) : (options.from?.y ?? 50);
  const to = axis === 'x' ? (options.to?.x ?? 0) : (options.to?.y ?? 0);
  
  return kf({
    [`${delay}s`]: from,
    [`${delay + duration}s`]: to,
  }, { easing: options.easing ?? 'outCubic' });
}

export interface PopOptions extends KeyframeOptions {
  delay?: string | number;
  duration?: string | number;
  overshoot?: number; // e.g., 1.12 for 12% overshoot
}

/**
 * Pop animation with overshoot (confidence pop).
 * 
 * @example
 * scale: pop({ delay: '0.5s', overshoot: 1.15, easing: 'outBack' })
 */
export function pop(options: PopOptions = {}): KeyframeSpec {
  const delay = options.delay 
    ? (typeof options.delay === 'string' ? parseTimeString(options.delay) : options.delay)
    : 0;
  const duration = options.duration
    ? (typeof options.duration === 'string' ? parseTimeString(options.duration) : options.duration)
    : 0.4;
  const overshoot = options.overshoot ?? 1.12;
  
  // 0 -> overshoot -> 1
  const overshootTime = delay + duration * 0.6;
  const settleTime = delay + duration;
  
  return kf({
    [`${delay}s`]: 0,
    [`${overshootTime}s`]: overshoot,
    [`${settleTime}s`]: 1,
  }, { easing: options.easing ?? 'outCubic' });
}

// ============================================================================
// Delay Helper
// ============================================================================

/**
 * Add a delay to existing keyframes.
 * 
 * @example
 * opacity: delay('0.5s', kf({ '0s': 0, '0.3s': 1 }))
 */
export function delay(delayTime: string | number, keyframes: KeyframeSpec): KeyframeSpec {
  const offset = typeof delayTime === 'string' ? parseTimeString(delayTime) : delayTime;
  
  const newStops: KeyframeStop[] = keyframes.stops.map(stop => ({
    ...stop,
    time: stop.time + offset,
  }));
  
  return {
    ...keyframes,
    stops: newStops,
  };
}

/**
 * Hold a value for a duration before starting keyframes.
 * 
 * @example
 * opacity: hold(0, '0.5s', kf({ '0s': 0, '0.3s': 1 }))
 */
export function hold<T extends number | string>(
  value: T,
  holdDuration: string | number,
  keyframes: KeyframeSpec
): KeyframeSpec {
  const holdTime = typeof holdDuration === 'string' ? parseTimeString(holdDuration) : holdDuration;
  
  // Add hold keyframe at start
  const holdStop: KeyframeStop = {
    time: 0,
    value,
    easing: keyframes.defaultEasing,
  };
  
  // Offset all other keyframes
  const offsetStops = keyframes.stops.map(stop => ({
    ...stop,
    time: stop.time + holdTime,
  }));
  
  return {
    ...keyframes,
    stops: [holdStop, ...offsetStops],
  };
}
