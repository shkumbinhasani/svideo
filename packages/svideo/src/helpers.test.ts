// ============================================================================
// Helpers tests
// ============================================================================

import { describe, test, expect } from 'bun:test';
import {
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
} from './helpers';
import { rect, kf } from './dsl';

describe('stagger', () => {
  test('offsets keyframes by index * delay', () => {
    const kfSpec = stagger(2, { '0s': 0, '0.3s': 1 }, { delay: '0.1s' });
    
    // Index 2 with 0.1s delay = 0.2s offset
    expect(kfSpec.stops[0]!.time).toBe(0.2);  // 0 + 0.2
    expect(kfSpec.stops[1]!.time).toBe(0.5);  // 0.3 + 0.2
  });

  test('applies startDelay', () => {
    const kfSpec = stagger(0, { '0s': 0, '0.3s': 1 }, { delay: '0.1s', startDelay: '0.5s' });
    
    // Index 0 with 0.5s start delay
    expect(kfSpec.stops[0]!.time).toBe(0.5);
    expect(kfSpec.stops[1]!.time).toBe(0.8);
  });

  test('accepts numeric delay', () => {
    const kfSpec = stagger(1, { '0s': 0, '0.2s': 1 }, { delay: 0.15 });
    
    expect(kfSpec.stops[0]!.time).toBe(0.15);
    expect(kfSpec.stops[1]!.time).toBe(0.35);
  });

  test('preserves values', () => {
    const kfSpec = stagger(0, { '0s': 100, '1s': 200 }, { delay: '0s' });
    
    expect(kfSpec.stops[0]!.value).toBe(100);
    expect(kfSpec.stops[1]!.value).toBe(200);
  });

  test('applies easing option', () => {
    const kfSpec = stagger(0, { '0s': 0, '1s': 1 }, { delay: '0s', easing: 'outCubic' });
    
    expect(kfSpec.defaultEasing).toBe('outCubic');
  });
});

describe('staggerNodes', () => {
  test('creates multiple nodes with staggered animations', () => {
    const nodes = staggerNodes(3, (i, delay) => rect({
      x: i * 100,
      opacity: delay({ '0s': 0, '0.2s': 1 }),
    }), { delay: '0.1s' });
    
    expect(nodes).toHaveLength(3);
    expect(nodes[0]!.type).toBe('rect');
    expect(nodes[0]!.props.x).toBe(0);
    expect(nodes[1]!.props.x).toBe(100);
    expect(nodes[2]!.props.x).toBe(200);
  });

  test('handles factory returning arrays', () => {
    const nodes = staggerNodes(2, (i) => [
      rect({ x: i * 100 }),
      rect({ x: i * 100 + 50 }),
    ], { delay: '0.1s' });
    
    expect(nodes).toHaveLength(4);
  });
});

describe('timeline', () => {
  test('creates timeline with initial position', () => {
    const tl = timeline();
    expect(tl.position).toBe(0);
  });

  test('marks current position', () => {
    const tl = timeline();
    tl.advance('1s').mark('intro');
    
    expect(tl.markers.get('intro')).toBe(1);
  });

  test('marks specific time', () => {
    const tl = timeline();
    tl.markAt('fade', '2.5s');
    
    expect(tl.markers.get('fade')).toBe(2.5);
  });

  test('advances position', () => {
    const tl = timeline();
    tl.advance('0.5s').advance('0.3s');
    
    expect(tl.position).toBe(0.8);
  });

  test('seeks to position', () => {
    const tl = timeline();
    tl.advance('1s').seek('0.2s');
    
    expect(tl.position).toBe(0.2);
  });

  test('after() returns time relative to marker', () => {
    const tl = timeline();
    tl.markAt('start', '1s');
    
    expect(tl.after('start')).toBe(1);
    expect(tl.after('start', '0.5s')).toBe(1.5);
  });

  test('after() throws for unknown marker', () => {
    const tl = timeline();
    
    expect(() => tl.after('unknown')).toThrow('Unknown marker: unknown');
  });

  test('resolve() parses marker references', () => {
    const tl = timeline();
    tl.markAt('intro', '2s');
    
    expect(tl.resolve('@intro')).toBe(2);
    expect(tl.resolve('@intro+0.5s')).toBe(2.5);
    expect(tl.resolve('@intro-0.3s')).toBe(1.7);
  });

  test('resolve() parses regular time strings', () => {
    const tl = timeline();
    
    expect(tl.resolve('1.5s')).toBe(1.5);
    expect(tl.resolve('500ms')).toBe(0.5);
  });

  test('kf() resolves marker references in keyframes', () => {
    const tl = timeline();
    tl.markAt('start', '1s');
    tl.markAt('end', '3s');
    
    const kfSpec = tl.kf({ '@start': 0, '@end': 100 });
    
    expect(kfSpec.stops[0]!.time).toBe(1);
    expect(kfSpec.stops[1]!.time).toBe(3);
  });

  test('kf() applies easing', () => {
    const tl = timeline();
    tl.markAt('start', '0s');
    
    const kfSpec = tl.kf({ '@start': 0, '1s': 1 }, { easing: 'inOutCubic' });
    
    expect(kfSpec.defaultEasing).toBe('inOutCubic');
  });

  test('method chaining', () => {
    const tl = timeline()
      .markAt('a', '0s')
      .advance('1s')
      .mark('b')
      .seek('0.5s')
      .mark('c');
    
    expect(tl.markers.get('a')).toBe(0);
    expect(tl.markers.get('b')).toBe(1);
    expect(tl.markers.get('c')).toBe(0.5);
  });
});

describe('sequence', () => {
  test('creates sequential keyframes', () => {
    const kfSpec = sequence([
      { duration: '0.2s', values: 0 },
      { duration: '0.3s', values: 50 },
      { duration: '0.5s', values: 100 },
    ]);
    
    expect(kfSpec.stops).toHaveLength(4); // 3 items + final hold
    expect(kfSpec.stops[0]).toEqual({ time: 0, value: 0, easing: 'linear' });
    expect(kfSpec.stops[1]).toEqual({ time: 0.2, value: 50, easing: 'linear' });
    expect(kfSpec.stops[2]).toEqual({ time: 0.5, value: 100, easing: 'linear' });
    expect(kfSpec.stops[3]).toEqual({ time: 1, value: 100, easing: 'linear' });
  });

  test('supports string values', () => {
    const kfSpec = sequence([
      { duration: '0.1s', values: 'H' },
      { duration: '0.1s', values: 'He' },
      { duration: '0.1s', values: 'Hel' },
    ]);
    
    expect(kfSpec.stops[0]!.value).toBe('H');
    expect(kfSpec.stops[1]!.value).toBe('He');
    expect(kfSpec.stops[2]!.value).toBe('Hel');
  });

  test('applies easing option', () => {
    const kfSpec = sequence([
      { duration: '0.5s', values: 0 },
    ], { easing: 'outCubic' });
    
    expect(kfSpec.defaultEasing).toBe('outCubic');
  });
});

describe('fadeIn', () => {
  test('creates fade-in keyframes with defaults', () => {
    const kfSpec = fadeIn();
    
    expect(kfSpec.stops).toHaveLength(2);
    expect(kfSpec.stops[0]).toEqual({ time: 0, value: 0, easing: 'outCubic' });
    expect(kfSpec.stops[1]).toEqual({ time: 0.3, value: 1, easing: 'outCubic' });
  });

  test('respects delay option', () => {
    const kfSpec = fadeIn({ delay: '0.5s' });
    
    expect(kfSpec.stops[0]!.time).toBe(0.5);
    expect(kfSpec.stops[1]!.time).toBe(0.8);
  });

  test('respects duration option', () => {
    const kfSpec = fadeIn({ duration: '0.5s' });
    
    expect(kfSpec.stops[0]!.time).toBe(0);
    expect(kfSpec.stops[1]!.time).toBe(0.5);
  });

  test('respects easing option', () => {
    const kfSpec = fadeIn({ easing: 'linear' });
    
    expect(kfSpec.defaultEasing).toBe('linear');
  });
});

describe('fadeOut', () => {
  test('creates fade-out keyframes with defaults', () => {
    const kfSpec = fadeOut();
    
    expect(kfSpec.stops).toHaveLength(2);
    expect(kfSpec.stops[0]).toEqual({ time: 0, value: 1, easing: 'inCubic' });
    expect(kfSpec.stops[1]).toEqual({ time: 0.3, value: 0, easing: 'inCubic' });
  });

  test('respects options', () => {
    const kfSpec = fadeOut({ delay: '1s', duration: '0.5s' });
    
    expect(kfSpec.stops[0]!.time).toBe(1);
    expect(kfSpec.stops[0]!.value).toBe(1);
    expect(kfSpec.stops[1]!.time).toBe(1.5);
    expect(kfSpec.stops[1]!.value).toBe(0);
  });
});

describe('slideIn', () => {
  test('creates slide animation on y-axis', () => {
    const kfSpec = slideIn('y', { from: { y: 100 } });
    
    expect(kfSpec.stops[0]!.value).toBe(100);
    expect(kfSpec.stops[1]!.value).toBe(0);
  });

  test('creates slide animation on x-axis', () => {
    const kfSpec = slideIn('x', { from: { x: -50 } });
    
    expect(kfSpec.stops[0]!.value).toBe(-50);
    expect(kfSpec.stops[1]!.value).toBe(0);
  });

  test('uses custom to value', () => {
    const kfSpec = slideIn('y', { from: { y: 100 }, to: { y: 50 } });
    
    expect(kfSpec.stops[0]!.value).toBe(100);
    expect(kfSpec.stops[1]!.value).toBe(50);
  });

  test('defaults easing to outCubic', () => {
    const kfSpec = slideIn('y');
    
    expect(kfSpec.defaultEasing).toBe('outCubic');
  });
});

describe('pop', () => {
  test('creates pop animation with overshoot', () => {
    const kfSpec = pop();
    
    expect(kfSpec.stops).toHaveLength(3);
    expect(kfSpec.stops[0]!.value).toBe(0);
    expect(kfSpec.stops[1]!.value).toBe(1.12); // default overshoot
    expect(kfSpec.stops[2]!.value).toBe(1);
  });

  test('respects overshoot option', () => {
    const kfSpec = pop({ overshoot: 1.25 });
    
    expect(kfSpec.stops[1]!.value).toBe(1.25);
  });

  test('respects delay and duration', () => {
    const kfSpec = pop({ delay: '0.5s', duration: '1s' });
    
    expect(kfSpec.stops[0]!.time).toBe(0.5);
    expect(kfSpec.stops[2]!.time).toBe(1.5);
  });
});

describe('delay', () => {
  test('offsets all keyframe times', () => {
    const original = kf({ '0s': 0, '1s': 100 });
    const delayed = delay('0.5s', original);
    
    expect(delayed.stops[0]!.time).toBe(0.5);
    expect(delayed.stops[1]!.time).toBe(1.5);
  });

  test('preserves values and easing', () => {
    const original = kf({ '0s': 50, '1s': 150 }, { easing: 'inOutCubic' });
    const delayed = delay(0.2, original);
    
    expect(delayed.stops[0]!.value).toBe(50);
    expect(delayed.stops[1]!.value).toBe(150);
    expect(delayed.defaultEasing).toBe('inOutCubic');
  });
});

describe('hold', () => {
  test('adds hold keyframe at start', () => {
    const original = kf({ '0s': 0, '0.5s': 100 });
    const held = hold(0, '0.3s', original);
    
    expect(held.stops).toHaveLength(3);
    expect(held.stops[0]).toEqual({ time: 0, value: 0, easing: 'linear' });
    expect(held.stops[1]!.time).toBe(0.3);  // offset by hold duration
    expect(held.stops[2]!.time).toBe(0.8);
  });

  test('holds custom value', () => {
    const original = kf({ '0s': 0, '0.5s': 100 });
    const held = hold(50, '0.2s', original);
    
    expect(held.stops[0]!.value).toBe(50);
  });
});
