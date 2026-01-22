// ============================================================================
// Expression parser tests
// ============================================================================

import { describe, test, expect } from 'bun:test';
import { parseExpression, ExpressionParseError } from '../src/expr';
import type { ExpressionNode } from '../src/types';

describe('Expression Parser', () => {
  describe('Constants', () => {
    test('parses integer', () => {
      const ast = parseExpression('42');
      expect(ast).toEqual({ kind: 'Const', value: 42 });
    });

    test('parses float', () => {
      const ast = parseExpression('3.14159');
      expect(ast).toEqual({ kind: 'Const', value: 3.14159 });
    });

    test('parses negative number', () => {
      const ast = parseExpression('-5');
      expect(ast).toEqual({
        kind: 'Unary',
        op: '-',
        operand: { kind: 'Const', value: 5 },
      });
    });

    test('parses string', () => {
      const ast = parseExpression('"hello"');
      expect(ast).toEqual({ kind: 'Const', value: 'hello' });
    });

    test('parses scientific notation', () => {
      const ast = parseExpression('1e-3');
      expect(ast).toEqual({ kind: 'Const', value: 0.001 });
    });
  });

  describe('Variables', () => {
    test('parses t', () => {
      const ast = parseExpression('t');
      expect(ast).toEqual({ kind: 'Var', name: 't' });
    });

    test('parses pi', () => {
      const ast = parseExpression('pi');
      expect(ast).toEqual({ kind: 'Var', name: 'pi' });
    });

    test('parses PI (uppercase)', () => {
      const ast = parseExpression('PI');
      expect(ast).toEqual({ kind: 'Var', name: 'pi' });
    });

    test('parses context variables', () => {
      expect(parseExpression('fps')).toEqual({ kind: 'Var', name: 'fps' });
      expect(parseExpression('width')).toEqual({ kind: 'Var', name: 'width' });
      expect(parseExpression('height')).toEqual({ kind: 'Var', name: 'height' });
      expect(parseExpression('duration')).toEqual({ kind: 'Var', name: 'duration' });
    });

    test('rejects unknown variables', () => {
      expect(() => parseExpression('unknown')).toThrow(ExpressionParseError);
    });
  });

  describe('Binary Operations', () => {
    test('parses addition', () => {
      const ast = parseExpression('1 + 2');
      expect(ast).toEqual({
        kind: 'Binary',
        op: '+',
        left: { kind: 'Const', value: 1 },
        right: { kind: 'Const', value: 2 },
      });
    });

    test('parses subtraction', () => {
      const ast = parseExpression('5 - 3');
      expect(ast).toEqual({
        kind: 'Binary',
        op: '-',
        left: { kind: 'Const', value: 5 },
        right: { kind: 'Const', value: 3 },
      });
    });

    test('parses multiplication', () => {
      const ast = parseExpression('4 * 5');
      expect(ast).toEqual({
        kind: 'Binary',
        op: '*',
        left: { kind: 'Const', value: 4 },
        right: { kind: 'Const', value: 5 },
      });
    });

    test('parses division', () => {
      const ast = parseExpression('10 / 2');
      expect(ast).toEqual({
        kind: 'Binary',
        op: '/',
        left: { kind: 'Const', value: 10 },
        right: { kind: 'Const', value: 2 },
      });
    });

    test('parses modulo', () => {
      const ast = parseExpression('10 % 3');
      expect(ast).toEqual({
        kind: 'Binary',
        op: '%',
        left: { kind: 'Const', value: 10 },
        right: { kind: 'Const', value: 3 },
      });
    });

    test('parses power', () => {
      const ast = parseExpression('2 ** 3');
      expect(ast).toEqual({
        kind: 'Binary',
        op: '**',
        left: { kind: 'Const', value: 2 },
        right: { kind: 'Const', value: 3 },
      });
    });

    test('respects operator precedence', () => {
      const ast = parseExpression('1 + 2 * 3');
      expect(ast).toEqual({
        kind: 'Binary',
        op: '+',
        left: { kind: 'Const', value: 1 },
        right: {
          kind: 'Binary',
          op: '*',
          left: { kind: 'Const', value: 2 },
          right: { kind: 'Const', value: 3 },
        },
      });
    });

    test('parses parentheses', () => {
      const ast = parseExpression('(1 + 2) * 3');
      expect(ast).toEqual({
        kind: 'Binary',
        op: '*',
        left: {
          kind: 'Binary',
          op: '+',
          left: { kind: 'Const', value: 1 },
          right: { kind: 'Const', value: 2 },
        },
        right: { kind: 'Const', value: 3 },
      });
    });
  });

  describe('Comparisons', () => {
    test('parses less than', () => {
      const ast = parseExpression('t < 1');
      expect(ast.kind).toBe('Binary');
      expect((ast as any).op).toBe('<');
    });

    test('parses greater than or equal', () => {
      const ast = parseExpression('t >= 0.5');
      expect(ast.kind).toBe('Binary');
      expect((ast as any).op).toBe('>=');
    });

    test('parses equality', () => {
      const ast = parseExpression('t == 1');
      expect(ast.kind).toBe('Binary');
      expect((ast as any).op).toBe('==');
    });
  });

  describe('Logical Operations', () => {
    test('parses logical and', () => {
      const ast = parseExpression('t > 0 && t < 1');
      expect(ast.kind).toBe('Binary');
      expect((ast as any).op).toBe('&&');
    });

    test('parses logical or', () => {
      const ast = parseExpression('t < 0 || t > 1');
      expect(ast.kind).toBe('Binary');
      expect((ast as any).op).toBe('||');
    });

    test('parses logical not', () => {
      const ast = parseExpression('!t');
      expect(ast).toEqual({
        kind: 'Unary',
        op: '!',
        operand: { kind: 'Var', name: 't' },
      });
    });
  });

  describe('Function Calls', () => {
    test('parses sin', () => {
      const ast = parseExpression('sin(t)');
      expect(ast).toEqual({
        kind: 'Call',
        name: 'sin',
        args: [{ kind: 'Var', name: 't' }],
      });
    });

    test('parses multi-argument function', () => {
      const ast = parseExpression('lerp(0, 1, t)');
      expect(ast).toEqual({
        kind: 'Call',
        name: 'lerp',
        args: [
          { kind: 'Const', value: 0 },
          { kind: 'Const', value: 1 },
          { kind: 'Var', name: 't' },
        ],
      });
    });

    test('parses nested functions', () => {
      const ast = parseExpression('sin(cos(t))');
      expect(ast).toEqual({
        kind: 'Call',
        name: 'sin',
        args: [
          {
            kind: 'Call',
            name: 'cos',
            args: [{ kind: 'Var', name: 't' }],
          },
        ],
      });
    });

    test('parses easing functions', () => {
      const ast = parseExpression('outBack(t)');
      expect(ast).toEqual({
        kind: 'Call',
        name: 'outBack',
        args: [{ kind: 'Var', name: 't' }],
      });
    });

    test('rejects unknown functions', () => {
      expect(() => parseExpression('unknownFn(t)')).toThrow(ExpressionParseError);
    });
  });

  describe('Ternary', () => {
    test('parses ternary operator', () => {
      const ast = parseExpression('t > 0.5 ? 1 : 0');
      expect(ast.kind).toBe('Ternary');
      expect((ast as any).condition.kind).toBe('Binary');
      expect((ast as any).consequent).toEqual({ kind: 'Const', value: 1 });
      expect((ast as any).alternate).toEqual({ kind: 'Const', value: 0 });
    });

    test('parses nested ternary', () => {
      const ast = parseExpression('t < 0 ? -1 : t > 1 ? 1 : 0');
      expect(ast.kind).toBe('Ternary');
    });
  });

  describe('Complex Expressions', () => {
    test('parses sin wave', () => {
      const ast = parseExpression('6 * sin(2 * pi * 1.2 * t)');
      expect(ast.kind).toBe('Binary');
      expect((ast as any).op).toBe('*');
    });

    test('parses lerp with easing', () => {
      const ast = parseExpression('lerp(0.7, 1.0, outBack(clamp(t / 0.9, 0, 1)))');
      expect(ast.kind).toBe('Call');
      expect((ast as any).name).toBe('lerp');
    });

    test('parses clamp', () => {
      const ast = parseExpression('clamp(t / 0.2, 0, 1)');
      expect(ast).toEqual({
        kind: 'Call',
        name: 'clamp',
        args: [
          {
            kind: 'Binary',
            op: '/',
            left: { kind: 'Var', name: 't' },
            right: { kind: 'Const', value: 0.2 },
          },
          { kind: 'Const', value: 0 },
          { kind: 'Const', value: 1 },
        ],
      });
    });
  });

  describe('Error Handling', () => {
    test('throws on unterminated string', () => {
      expect(() => parseExpression('"hello')).toThrow(ExpressionParseError);
    });

    test('throws on invalid operator', () => {
      expect(() => parseExpression('1 & 2')).toThrow(ExpressionParseError);
    });

    test('throws on unexpected token', () => {
      expect(() => parseExpression('1 + + 2')).toThrow(ExpressionParseError);
    });

    test('throws on unmatched parenthesis', () => {
      expect(() => parseExpression('(1 + 2')).toThrow(ExpressionParseError);
    });
  });
});
