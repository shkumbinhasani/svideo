// ============================================================================
// Compiler - Compiles Composition DSL to SceneSpec JSON
// ============================================================================

import { resolve, dirname } from 'path';
import type {
  Composition,
  Node,
  SceneSpec,
  NodeSpec,
  CompiledProperty,
  ExpressionNode,
  KeyframeSpec,
  AssetSpec,
  FontSpec,
  Gradient,
} from './types';
import { parseExpression } from './expr';

export interface CompileOptions {
  sourceFile: string;
  embedAssets?: boolean;
}

export interface CompileResult {
  spec: SceneSpec;
  errors: CompileError[];
  warnings: string[];
}

export interface CompileError {
  message: string;
  node?: string;
  property?: string;
}

/**
 * Check if a value is an expression builder
 */
function isExprBuilder(val: unknown): val is { __expr: ExpressionNode } {
  return typeof val === 'object' && val !== null && '__expr' in val;
}

/**
 * Check if a value is a keyframe spec
 */
function isKeyframeSpec(val: unknown): val is KeyframeSpec {
  return typeof val === 'object' && val !== null && 'kind' in val && (val as any).kind === 'Keyframe';
}

/**
 * Check if a value is a gradient
 */
function isGradient(val: unknown): val is Gradient {
  return typeof val === 'object' && val !== null && 'type' in val && 
    ((val as any).type === 'linear' || (val as any).type === 'radial');
}

/**
 * Compile a single property value
 */
function compileProperty(value: unknown, propName: string): CompiledProperty {
  if (value === undefined || value === null) {
    throw new Error(`Property ${propName} is undefined`);
  }
  
  // Constant values
  if (typeof value === 'number' || typeof value === 'string' || typeof value === 'boolean') {
    return { kind: 'Const', value };
  }
  
  // Gradient - serialize as a special constant
  if (isGradient(value)) {
    return { kind: 'Const', value: value as unknown as string };
  }
  
  // Expression builder
  if (isExprBuilder(value)) {
    return { kind: 'Expr', expr: value.__expr };
  }
  
  // Keyframe spec
  if (isKeyframeSpec(value)) {
    return { kind: 'Keyframe', keyframe: value };
  }
  
  // Function - try to parse it
  if (typeof value === 'function') {
    const fnStr = value.toString();
    
    // Try to extract arrow function body
    const arrowMatch = fnStr.match(/^\s*(?:\(([^)]*)\)|(\w+))\s*=>\s*(.+)$/s);
    if (arrowMatch) {
      let body = arrowMatch[3]!.trim();
      // Remove trailing semicolon and clean up
      body = body.replace(/;$/, '').trim();
      // Remove block braces if simple return
      if (body.startsWith('{') && body.includes('return')) {
        const returnMatch = body.match(/\{\s*return\s+(.+?);?\s*\}/s);
        if (returnMatch) {
          body = returnMatch[1]!.trim();
        }
      }
      
      // Convert JS Math functions to our expression language
      const exprStr = body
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
      
      try {
        const expr = parseExpression(exprStr);
        return { kind: 'Expr', expr };
      } catch (e) {
        throw new Error(
          `Cannot compile function for property "${propName}": ${(e as Error).message}\n` +
          `Function body: ${body}\n` +
          `Use the expr\`...\` template or expression builder API for complex expressions.`
        );
      }
    }
    
    throw new Error(
      `Cannot compile function for property "${propName}". ` +
      `Use the expr\`...\` template or expression builder API instead.`
    );
  }
  
  throw new Error(`Invalid value type for property ${propName}: ${typeof value}`);
}

/**
 * Transform property names - go into transform object
 */
const TRANSFORM_PROPS = new Set([
  'x', 'y', 'scale', 'scaleX', 'scaleY', 'rotate', 'skewX', 'skewY',
  'anchorX', 'anchorY', 'anchor', 'opacity'
]);

/**
 * Compile a node and its children
 */
function compileNode(node: Node, assets: Map<string, AssetSpec>, sourceDir: string): NodeSpec {
  const transform: Record<string, CompiledProperty> = {};
  const props: Record<string, CompiledProperty> = {};
  const nodeId = node.props.id as string;
  
  for (const [key, value] of Object.entries(node.props)) {
    if (key === 'id' || key === 'children') continue;
    if (value === undefined) continue;
    
    try {
      const compiled = compileProperty(value, key);
      
      if (TRANSFORM_PROPS.has(key)) {
        transform[key] = compiled;
      } else {
        props[key] = compiled;
      }
    } catch (e) {
      throw new Error(`Error compiling node "${nodeId}", property "${key}": ${(e as Error).message}`);
    }
  }
  
  // Handle anchor shorthand
  if (transform.anchor && transform.anchor.kind === 'Const') {
    const anchorValue = transform.anchor.value as string;
    delete transform.anchor;
    
    // These will be resolved by the renderer based on node bounds
    switch (anchorValue) {
      case 'center':
        transform.anchorX = { kind: 'Const', value: 'center' };
        transform.anchorY = { kind: 'Const', value: 'center' };
        break;
      case 'topLeft':
        transform.anchorX = { kind: 'Const', value: 0 };
        transform.anchorY = { kind: 'Const', value: 0 };
        break;
      case 'topRight':
        transform.anchorX = { kind: 'Const', value: 'right' };
        transform.anchorY = { kind: 'Const', value: 0 };
        break;
      case 'bottomLeft':
        transform.anchorX = { kind: 'Const', value: 0 };
        transform.anchorY = { kind: 'Const', value: 'bottom' };
        break;
      case 'bottomRight':
        transform.anchorX = { kind: 'Const', value: 'right' };
        transform.anchorY = { kind: 'Const', value: 'bottom' };
        break;
    }
  }
  
  // Handle SVG src - register asset
  if (node.type === 'svg' && props.src) {
    const srcPath = props.src.value as string;
    const resolvedPath = resolve(sourceDir, srcPath);
    const assetId = `svg_${assets.size}`;
    
    if (!assets.has(resolvedPath)) {
      assets.set(resolvedPath, {
        id: assetId,
        type: 'svg',
        path: resolvedPath,
      });
    }
    
    // Replace src with asset ID reference
    props.src = { kind: 'Const', value: assets.get(resolvedPath)!.id };
  }
  
  // Handle image src - register asset
  if (node.type === 'image' && props.src) {
    const srcPath = props.src.value as string;
    const resolvedPath = resolve(sourceDir, srcPath);
    const assetId = `image_${assets.size}`;
    
    if (!assets.has(resolvedPath)) {
      assets.set(resolvedPath, {
        id: assetId,
        type: 'image',
        path: resolvedPath,
      });
    }
    
    // Replace src with asset ID reference
    props.src = { kind: 'Const', value: assets.get(resolvedPath)!.id };
  }
  
  // Compile children recursively
  let children: NodeSpec[] | undefined;
  if (node.children && node.children.length > 0) {
    children = node.children.map(child => compileNode(child, assets, sourceDir));
  }
  
  return {
    id: nodeId,
    type: node.type,
    transform,
    props,
    children,
  } as NodeSpec;
}

/**
 * Compile a composition into a SceneSpec
 */
export function compile(composition: Composition, options: CompileOptions): CompileResult {
  const errors: CompileError[] = [];
  const warnings: string[] = [];
  const assets = new Map<string, AssetSpec>();
  const sourceDir = dirname(options.sourceFile);
  
  const { def } = composition;
  
  // Compile all nodes
  const nodes: NodeSpec[] = [];
  for (const node of def.nodes) {
    try {
      nodes.push(compileNode(node, assets, sourceDir));
    } catch (e) {
      errors.push({ message: (e as Error).message });
    }
  }
  
  // Build fonts list
  const fonts: FontSpec[] = def.fonts ?? [];
  
  // Build the spec
  const spec: SceneSpec = {
    version: '1.0',
    width: def.size[0],
    height: def.size[1],
    duration: def.duration,
    background: def.background,
    seed: def.seed ?? Math.floor(Math.random() * 2147483647),
    nodes,
    assets: Array.from(assets.values()),
    fonts,
    metadata: {
      sourceFile: options.sourceFile,
      compiledAt: new Date().toISOString(),
      dependencies: Array.from(assets.keys()),
    },
  };
  
  return { spec, errors, warnings };
}

/**
 * Load and compile a composition from a TypeScript file
 */
export async function compileFile(filePath: string, options?: Partial<CompileOptions>): Promise<CompileResult> {
  const resolvedPath = resolve(filePath);
  
  // Import the file using Bun
  const module = await import(resolvedPath);
  
  // Get the default export
  const composition = module.default;
  
  if (!composition || !composition.__composition) {
    throw new Error(`File ${filePath} does not export a valid composition. Use: export default comp({...})`);
  }
  
  return compile(composition, {
    sourceFile: resolvedPath,
    embedAssets: options?.embedAssets ?? false,
    ...options,
  });
}

/**
 * Serialize a SceneSpec to JSON string
 */
export function serializeSpec(spec: SceneSpec): string {
  return JSON.stringify(spec, null, 2);
}
