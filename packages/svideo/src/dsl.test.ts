// ============================================================================
// DSL and compiler tests
// ============================================================================

import { describe, test, expect } from 'bun:test';
import {
  comp,
  rect,
  circle,
  text,
  svg,
  group,
  kf,
  parseTimeString,
  expr,
  compile,
} from '../src/index';

describe('Time String Parser', () => {
  test('parses seconds', () => {
    expect(parseTimeString('1s')).toBe(1);
    expect(parseTimeString('0.5s')).toBe(0.5);
    expect(parseTimeString('2.5s')).toBe(2.5);
  });

  test('parses milliseconds', () => {
    expect(parseTimeString('500ms')).toBe(0.5);
    expect(parseTimeString('1000ms')).toBe(1);
    expect(parseTimeString('100ms')).toBe(0.1);
  });

  test('parses plain numbers as seconds', () => {
    expect(parseTimeString('1')).toBe(1);
    expect(parseTimeString('0.5')).toBe(0.5);
  });

  test('handles whitespace', () => {
    expect(parseTimeString(' 1s ')).toBe(1);
    expect(parseTimeString('  500ms  ')).toBe(0.5);
  });

  test('throws on invalid format', () => {
    expect(() => parseTimeString('invalid')).toThrow();
    expect(() => parseTimeString('abc')).toThrow();
  });
});

describe('Keyframes', () => {
  test('creates keyframe spec', () => {
    const kfSpec = kf({ '0s': 0, '1s': 100 });
    
    expect(kfSpec.kind).toBe('Keyframe');
    expect(kfSpec.stops).toHaveLength(2);
    expect(kfSpec.stops[0]).toEqual({ time: 0, value: 0, easing: 'linear' });
    expect(kfSpec.stops[1]).toEqual({ time: 1, value: 100, easing: 'linear' });
  });

  test('sorts stops by time', () => {
    const kfSpec = kf({ '2s': 200, '0s': 0, '1s': 100 });
    
    expect(kfSpec.stops[0]!.time).toBe(0);
    expect(kfSpec.stops[1]!.time).toBe(1);
    expect(kfSpec.stops[2]!.time).toBe(2);
  });

  test('applies custom easing with options object', () => {
    const kfSpec = kf({ '0s': 0, '1s': 100 }, { easing: 'inOutCubic' });
    
    expect(kfSpec.defaultEasing).toBe('inOutCubic');
    expect(kfSpec.stops[0]!.easing).toBe('inOutCubic');
  });

  test('applies custom easing with string shorthand', () => {
    const kfSpec = kf({ '0s': 0, '1s': 100 }, 'outElastic');
    
    expect(kfSpec.defaultEasing).toBe('outElastic');
    expect(kfSpec.stops[0]!.easing).toBe('outElastic');
    expect(kfSpec.stops[1]!.easing).toBe('outElastic');
  });

  test('different easings produce different results', () => {
    const linear = kf({ '0s': 0, '1s': 100 }, 'linear');
    const outCubic = kf({ '0s': 0, '1s': 100 }, 'outCubic');
    const outBounce = kf({ '0s': 0, '1s': 100 }, 'outBounce');
    
    expect(linear.defaultEasing).toBe('linear');
    expect(outCubic.defaultEasing).toBe('outCubic');
    expect(outBounce.defaultEasing).toBe('outBounce');
  });

  test('throws on invalid easing name', () => {
    expect(() => kf({ '0s': 0, '1s': 100 }, 'easeInOut' as any)).toThrow(/Invalid easing "easeInOut"/);
    expect(() => kf({ '0s': 0, '1s': 100 }, 'invalid' as any)).toThrow(/Invalid easing/);
    expect(() => kf({ '0s': 0, '1s': 100 }, { easing: 'easeIn' as any })).toThrow(/Invalid easing/);
  });

  test('suggests similar easing names on error', () => {
    try {
      kf({ '0s': 0, '1s': 100 }, 'easeInOut' as any);
    } catch (e: any) {
      expect(e.message).toContain('Did you mean');
      expect(e.message).toContain('inOut');
    }
  });

  test('supports expression values', () => {
    const e = expr`t * 100`;
    const kfSpec = kf({ '0s': 0, '1s': e });
    
    expect(kfSpec.stops[1]!.value).toHaveProperty('kind');
  });
});

describe('Node Constructors', () => {
  test('creates rect node', () => {
    const node = rect({ x: 10, y: 20, w: 100, h: 50, fill: '#ff0000' });
    
    expect(node.__node).toBe(true);
    expect(node.type).toBe('rect');
    expect(node.props.x).toBe(10);
    expect(node.props.w).toBe(100);
    expect(node.props.fill).toBe('#ff0000');
  });

  test('creates circle node', () => {
    const node = circle({ x: 50, y: 50, r: 25, fill: '#00ff00' });
    
    expect(node.type).toBe('circle');
    expect(node.props.r).toBe(25);
  });

  test('creates text node', () => {
    const node = text({ value: 'Hello', x: 100, y: 100, size: 24 });
    
    expect(node.type).toBe('text');
    expect(node.props.value).toBe('Hello');
    expect(node.props.size).toBe(24);
  });

  test('creates svg node', () => {
    const node = svg({ src: 'logo.svg', x: 0, y: 0 });
    
    expect(node.type).toBe('svg');
    expect(node.props.src).toBe('logo.svg');
  });

  test('creates group node with children', () => {
    const child1 = rect({ w: 50, h: 50 });
    const child2 = circle({ r: 25 });
    const node = group({ x: 100, children: [child1, child2] });
    
    expect(node.type).toBe('group');
    expect(node.children).toHaveLength(2);
  });

  test('auto-generates node ids', () => {
    const node1 = rect({});
    const node2 = rect({});
    
    expect(node1.props.id).toBeDefined();
    expect(node2.props.id).toBeDefined();
    expect(node1.props.id).not.toBe(node2.props.id);
  });

  test('uses custom id if provided', () => {
    const node = rect({ id: 'my-rect' } as any);
    expect(node.props.id).toBe('my-rect');
  });
});

describe('Composition', () => {
  test('creates composition', () => {
    const composition = comp({
      size: [1920, 1080],
      duration: 5,
      nodes: [rect({})],
    });
    
    expect(composition.__composition).toBe(true);
    expect(composition.def.size).toEqual([1920, 1080]);
    expect(composition.def.duration).toBe(5);
    expect(composition.def.nodes).toHaveLength(1);
  });

  test('validates size', () => {
    expect(() =>
      comp({ size: [] as any, duration: 5, nodes: [rect({})] })
    ).toThrow();
  });

  test('validates duration', () => {
    expect(() =>
      comp({ size: [1920, 1080], duration: 0, nodes: [rect({})] })
    ).toThrow();
  });

  test('validates nodes', () => {
    expect(() =>
      comp({ size: [1920, 1080], duration: 5, nodes: [] })
    ).toThrow();
  });

  test('sets optional background', () => {
    const composition = comp({
      size: [1920, 1080],
      duration: 5,
      background: '#000000',
      nodes: [rect({})],
    });
    
    expect(composition.def.background).toBe('#000000');
  });

  test('sets optional seed', () => {
    const composition = comp({
      size: [1920, 1080],
      duration: 5,
      seed: 12345,
      nodes: [rect({})],
    });
    
    expect(composition.def.seed).toBe(12345);
  });
});

describe('Compiler', () => {
  test('compiles simple composition', () => {
    const composition = comp({
      size: [1920, 1080],
      duration: 5,
      background: '#000',
      nodes: [
        rect({ x: 0, y: 0, w: 100, h: 100, fill: '#ff0000' }),
      ],
    });
    
    const result = compile(composition, { sourceFile: '/test/file.sv.ts' });
    
    expect(result.errors).toHaveLength(0);
    expect(result.spec.width).toBe(1920);
    expect(result.spec.height).toBe(1080);
    expect(result.spec.duration).toBe(5);
    expect(result.spec.background).toBe('#000');
    expect(result.spec.nodes).toHaveLength(1);
  });

  test('compiles constant properties', () => {
    const composition = comp({
      size: [100, 100],
      duration: 1,
      nodes: [rect({ x: 50, fill: '#000' })],
    });
    
    const result = compile(composition, { sourceFile: '/test/file.sv.ts' });
    const node = result.spec.nodes[0]!;
    
    expect(node.transform.x).toEqual({ kind: 'Const', value: 50 });
    expect(node.props.fill).toEqual({ kind: 'Const', value: '#000' });
  });

  test('compiles keyframe properties', () => {
    const composition = comp({
      size: [100, 100],
      duration: 1,
      nodes: [rect({ x: kf({ '0s': 0, '1s': 100 }) })],
    });
    
    const result = compile(composition, { sourceFile: '/test/file.sv.ts' });
    const node = result.spec.nodes[0]!;
    
    expect(node.transform.x!.kind).toBe('Keyframe');
  });

  test('compiles expression properties', () => {
    const composition = comp({
      size: [100, 100],
      duration: 1,
      nodes: [rect({ x: expr`t * 100` })],
    });
    
    const result = compile(composition, { sourceFile: '/test/file.sv.ts' });
    const node = result.spec.nodes[0]!;
    
    expect(node.transform.x!.kind).toBe('Expr');
  });

  test('compiles function properties', () => {
    const composition = comp({
      size: [100, 100],
      duration: 1,
      nodes: [rect({ x: (t: number) => t * 100 })],
    });
    
    const result = compile(composition, { sourceFile: '/test/file.sv.ts' });
    const node = result.spec.nodes[0]!;
    
    expect(node.transform.x!.kind).toBe('Expr');
  });

  test('compiles nested groups', () => {
    const composition = comp({
      size: [100, 100],
      duration: 1,
      nodes: [
        group({
          x: 50,
          children: [
            rect({ w: 20, h: 20 }),
            circle({ r: 10 }),
          ],
        }),
      ],
    });
    
    const result = compile(composition, { sourceFile: '/test/file.sv.ts' });
    const groupNode = result.spec.nodes[0]!;
    
    expect(groupNode.type).toBe('group');
    expect(groupNode.children).toHaveLength(2);
    expect(groupNode.children![0]!.type).toBe('rect');
    expect(groupNode.children![1]!.type).toBe('circle');
  });

  test('handles anchor shortcuts', () => {
    const composition = comp({
      size: [100, 100],
      duration: 1,
      nodes: [rect({ anchor: 'center' })],
    });
    
    const result = compile(composition, { sourceFile: '/test/file.sv.ts' });
    const node = result.spec.nodes[0]!;
    
    expect(node.transform.anchorX).toEqual({ kind: 'Const', value: 'center' });
    expect(node.transform.anchorY).toEqual({ kind: 'Const', value: 'center' });
  });

  test('generates metadata', () => {
    const composition = comp({
      size: [100, 100],
      duration: 1,
      nodes: [rect({})],
    });
    
    const result = compile(composition, { sourceFile: '/test/file.sv.ts' });
    
    expect(result.spec.metadata.sourceFile).toBe('/test/file.sv.ts');
    expect(result.spec.metadata.compiledAt).toBeDefined();
  });

  test('generates random seed if not provided', () => {
    const composition = comp({
      size: [100, 100],
      duration: 1,
      nodes: [rect({})],
    });
    
    const result = compile(composition, { sourceFile: '/test/file.sv.ts' });
    
    expect(typeof result.spec.seed).toBe('number');
    expect(result.spec.seed).toBeGreaterThan(0);
  });

  test('uses provided seed', () => {
    const composition = comp({
      size: [100, 100],
      duration: 1,
      seed: 42,
      nodes: [rect({})],
    });
    
    const result = compile(composition, { sourceFile: '/test/file.sv.ts' });
    
    expect(result.spec.seed).toBe(42);
  });
});
