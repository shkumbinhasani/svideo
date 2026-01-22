// ============================================================================
// Expression Parser - Parses expr`...` template strings into AST
// ============================================================================

import type { ExpressionNode, ExpressionBuilder } from './types';

// Built-in function names that are allowed
const BUILTIN_FUNCTIONS = new Set([
  // Math functions
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
  'sinh', 'cosh', 'tanh',
  'sqrt', 'cbrt', 'pow', 'exp', 'log', 'log2', 'log10',
  'abs', 'sign', 'floor', 'ceil', 'round', 'trunc', 'fract',
  'min', 'max', 'clamp', 'lerp', 'smoothstep', 'step',
  'mod', 'fmod',
  // Easing functions
  'linear', 'inQuad', 'outQuad', 'inOutQuad',
  'inCubic', 'outCubic', 'inOutCubic',
  'inQuart', 'outQuart', 'inOutQuart',
  'inQuint', 'outQuint', 'inOutQuint',
  'inSine', 'outSine', 'inOutSine',
  'inExpo', 'outExpo', 'inOutExpo',
  'inCirc', 'outCirc', 'inOutCirc',
  'inBack', 'outBack', 'inOutBack',
  'inElastic', 'outElastic', 'inOutElastic',
  'inBounce', 'outBounce', 'inOutBounce',
  // Random (seeded)
  'rand', 'noise1d', 'noise2d',
  // Color functions
  'rgb', 'rgba', 'hsl', 'hsla',
]);

// Built-in variables/constants
const BUILTIN_VARS = new Set([
  't', 'fps', 'frame', 'width', 'height', 'duration', 'seed',
  'pi', 'e', 'tau', 'PI', 'E', 'TAU',
]);

// Token types for lexer
type TokenType =
  | 'NUMBER'
  | 'STRING'
  | 'IDENT'
  | 'LPAREN'
  | 'RPAREN'
  | 'COMMA'
  | 'PLUS'
  | 'MINUS'
  | 'STAR'
  | 'SLASH'
  | 'PERCENT'
  | 'STARSTAR'
  | 'LT'
  | 'GT'
  | 'LTE'
  | 'GTE'
  | 'EQ'
  | 'NEQ'
  | 'AND'
  | 'OR'
  | 'NOT'
  | 'QUESTION'
  | 'COLON'
  | 'EOF';

interface Token {
  type: TokenType;
  value: string | number;
  pos: number;
}

class Lexer {
  private pos = 0;
  private tokens: Token[] = [];

  constructor(private input: string) {}

  tokenize(): Token[] {
    while (this.pos < this.input.length) {
      this.skipWhitespace();
      if (this.pos >= this.input.length) break;

      const char = this.input[this.pos]!;

      // Numbers
      if (this.isDigit(char) || (char === '.' && this.isDigit(this.peek(1)))) {
        this.readNumber();
        continue;
      }

      // Strings
      if (char === '"' || char === "'") {
        this.readString(char);
        continue;
      }

      // Identifiers
      if (this.isAlpha(char) || char === '_') {
        this.readIdent();
        continue;
      }

      // Operators and punctuation
      switch (char) {
        case '(':
          this.addToken('LPAREN', '(');
          break;
        case ')':
          this.addToken('RPAREN', ')');
          break;
        case ',':
          this.addToken('COMMA', ',');
          break;
        case '+':
          this.addToken('PLUS', '+');
          break;
        case '-':
          this.addToken('MINUS', '-');
          break;
        case '*':
          if (this.peek(1) === '*') {
            this.pos++;
            this.addToken('STARSTAR', '**');
          } else {
            this.addToken('STAR', '*');
          }
          break;
        case '/':
          this.addToken('SLASH', '/');
          break;
        case '%':
          this.addToken('PERCENT', '%');
          break;
        case '<':
          if (this.peek(1) === '=') {
            this.pos++;
            this.addToken('LTE', '<=');
          } else {
            this.addToken('LT', '<');
          }
          break;
        case '>':
          if (this.peek(1) === '=') {
            this.pos++;
            this.addToken('GTE', '>=');
          } else {
            this.addToken('GT', '>');
          }
          break;
        case '=':
          if (this.peek(1) === '=') {
            this.pos++;
            this.addToken('EQ', '==');
          } else {
            throw new ExpressionParseError(`Unexpected '=' at position ${this.pos}. Did you mean '=='?`);
          }
          break;
        case '!':
          if (this.peek(1) === '=') {
            this.pos++;
            this.addToken('NEQ', '!=');
          } else {
            this.addToken('NOT', '!');
          }
          break;
        case '&':
          if (this.peek(1) === '&') {
            this.pos++;
            this.addToken('AND', '&&');
          } else {
            throw new ExpressionParseError(`Unexpected '&' at position ${this.pos}. Did you mean '&&'?`);
          }
          break;
        case '|':
          if (this.peek(1) === '|') {
            this.pos++;
            this.addToken('OR', '||');
          } else {
            throw new ExpressionParseError(`Unexpected '|' at position ${this.pos}. Did you mean '||'?`);
          }
          break;
        case '?':
          this.addToken('QUESTION', '?');
          break;
        case ':':
          this.addToken('COLON', ':');
          break;
        default:
          throw new ExpressionParseError(`Unexpected character '${char}' at position ${this.pos}`);
      }
      this.pos++;
    }

    this.tokens.push({ type: 'EOF', value: '', pos: this.pos });
    return this.tokens;
  }

  private skipWhitespace(): void {
    while (this.pos < this.input.length && /\s/.test(this.input[this.pos]!)) {
      this.pos++;
    }
  }

  private isDigit(char: string): boolean {
    return char >= '0' && char <= '9';
  }

  private isAlpha(char: string): boolean {
    return (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z');
  }

  private isAlphaNumeric(char: string): boolean {
    return this.isAlpha(char) || this.isDigit(char) || char === '_';
  }

  private peek(offset: number): string {
    return this.input[this.pos + offset] ?? '';
  }

  private addToken(type: TokenType, value: string | number): void {
    this.tokens.push({ type, value, pos: this.pos });
  }

  private readNumber(): void {
    const start = this.pos;
    let hasDecimal = false;
    let hasExponent = false;

    while (this.pos < this.input.length) {
      const char = this.input[this.pos]!;
      if (this.isDigit(char)) {
        this.pos++;
      } else if (char === '.' && !hasDecimal && !hasExponent) {
        hasDecimal = true;
        this.pos++;
      } else if ((char === 'e' || char === 'E') && !hasExponent) {
        hasExponent = true;
        this.pos++;
        if (this.input[this.pos] === '+' || this.input[this.pos] === '-') {
          this.pos++;
        }
      } else {
        break;
      }
    }

    const numStr = this.input.slice(start, this.pos);
    const num = parseFloat(numStr);
    if (isNaN(num)) {
      throw new ExpressionParseError(`Invalid number '${numStr}' at position ${start}`);
    }
    this.tokens.push({ type: 'NUMBER', value: num, pos: start });
  }

  private readString(quote: string): void {
    const start = this.pos;
    this.pos++; // skip opening quote
    let value = '';
    while (this.pos < this.input.length && this.input[this.pos] !== quote) {
      if (this.input[this.pos] === '\\') {
        this.pos++;
        const escaped = this.input[this.pos];
        switch (escaped) {
          case 'n': value += '\n'; break;
          case 't': value += '\t'; break;
          case 'r': value += '\r'; break;
          case '\\': value += '\\'; break;
          case '"': value += '"'; break;
          case "'": value += "'"; break;
          default: value += escaped;
        }
      } else {
        value += this.input[this.pos];
      }
      this.pos++;
    }
    if (this.pos >= this.input.length) {
      throw new ExpressionParseError(`Unterminated string starting at position ${start}`);
    }
    this.pos++; // skip closing quote
    this.tokens.push({ type: 'STRING', value, pos: start });
  }

  private readIdent(): void {
    const start = this.pos;
    while (this.pos < this.input.length && this.isAlphaNumeric(this.input[this.pos]!)) {
      this.pos++;
    }
    const ident = this.input.slice(start, this.pos);
    this.tokens.push({ type: 'IDENT', value: ident, pos: start });
  }
}

export class ExpressionParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ExpressionParseError';
  }
}

class Parser {
  private pos = 0;

  constructor(private tokens: Token[]) {}

  parse(): ExpressionNode {
    const expr = this.parseTernary();
    if (this.current().type !== 'EOF') {
      throw new ExpressionParseError(
        `Unexpected token '${this.current().value}' at position ${this.current().pos}`
      );
    }
    return expr;
  }

  private current(): Token {
    return this.tokens[this.pos] ?? { type: 'EOF', value: '', pos: -1 };
  }

  private consume(type: TokenType): Token {
    const token = this.current();
    if (token.type !== type) {
      throw new ExpressionParseError(
        `Expected ${type} but got ${token.type} at position ${token.pos}`
      );
    }
    this.pos++;
    return token;
  }

  private match(...types: TokenType[]): boolean {
    return types.includes(this.current().type);
  }

  // Ternary: condition ? consequent : alternate
  private parseTernary(): ExpressionNode {
    const condition = this.parseOr();
    if (this.match('QUESTION')) {
      this.consume('QUESTION');
      const consequent = this.parseTernary();
      this.consume('COLON');
      const alternate = this.parseTernary();
      return { kind: 'Ternary', condition, consequent, alternate };
    }
    return condition;
  }

  // Logical OR: ||
  private parseOr(): ExpressionNode {
    let left = this.parseAnd();
    while (this.match('OR')) {
      this.consume('OR');
      const right = this.parseAnd();
      left = { kind: 'Binary', op: '||', left, right };
    }
    return left;
  }

  // Logical AND: &&
  private parseAnd(): ExpressionNode {
    let left = this.parseEquality();
    while (this.match('AND')) {
      this.consume('AND');
      const right = this.parseEquality();
      left = { kind: 'Binary', op: '&&', left, right };
    }
    return left;
  }

  // Equality: == !=
  private parseEquality(): ExpressionNode {
    let left = this.parseComparison();
    while (this.match('EQ', 'NEQ')) {
      const op = this.current().value as '==' | '!=';
      this.pos++;
      const right = this.parseComparison();
      left = { kind: 'Binary', op, left, right };
    }
    return left;
  }

  // Comparison: < > <= >=
  private parseComparison(): ExpressionNode {
    let left = this.parseAdditive();
    while (this.match('LT', 'GT', 'LTE', 'GTE')) {
      const op = this.current().value as '<' | '>' | '<=' | '>=';
      this.pos++;
      const right = this.parseAdditive();
      left = { kind: 'Binary', op, left, right };
    }
    return left;
  }

  // Additive: + -
  private parseAdditive(): ExpressionNode {
    let left = this.parseMultiplicative();
    while (this.match('PLUS', 'MINUS')) {
      const op = this.current().value as '+' | '-';
      this.pos++;
      const right = this.parseMultiplicative();
      left = { kind: 'Binary', op, left, right };
    }
    return left;
  }

  // Multiplicative: * / %
  private parseMultiplicative(): ExpressionNode {
    let left = this.parsePower();
    while (this.match('STAR', 'SLASH', 'PERCENT')) {
      const op = this.current().value as '*' | '/' | '%';
      this.pos++;
      const right = this.parsePower();
      left = { kind: 'Binary', op, left, right };
    }
    return left;
  }

  // Power: ** (right associative)
  private parsePower(): ExpressionNode {
    const left = this.parseUnary();
    if (this.match('STARSTAR')) {
      this.consume('STARSTAR');
      const right = this.parsePower(); // right associative
      return { kind: 'Binary', op: '**', left, right };
    }
    return left;
  }

  // Unary: - !
  private parseUnary(): ExpressionNode {
    if (this.match('MINUS')) {
      this.consume('MINUS');
      const operand = this.parseUnary();
      return { kind: 'Unary', op: '-', operand };
    }
    if (this.match('NOT')) {
      this.consume('NOT');
      const operand = this.parseUnary();
      return { kind: 'Unary', op: '!', operand };
    }
    return this.parseCall();
  }

  // Function call or primary
  private parseCall(): ExpressionNode {
    if (this.match('IDENT')) {
      const name = this.current().value as string;
      const identPos = this.current().pos;
      this.pos++;

      // Check for function call
      if (this.match('LPAREN')) {
        // Validate function name
        if (!BUILTIN_FUNCTIONS.has(name)) {
          throw new ExpressionParseError(
            `Unknown function '${name}' at position ${identPos}. ` +
            `Available functions: ${Array.from(BUILTIN_FUNCTIONS).join(', ')}`
          );
        }
        this.consume('LPAREN');
        const args: ExpressionNode[] = [];
        if (!this.match('RPAREN')) {
          args.push(this.parseTernary());
          while (this.match('COMMA')) {
            this.consume('COMMA');
            args.push(this.parseTernary());
          }
        }
        this.consume('RPAREN');
        return { kind: 'Call', name, args };
      }

      // It's a variable
      const lowerName = name.toLowerCase();
      const varName = lowerName === 'pi' ? 'pi' : lowerName === 'tau' ? 'tau' : lowerName === 'e' ? 'e' : name;
      
      if (!BUILTIN_VARS.has(name) && !BUILTIN_VARS.has(varName)) {
        throw new ExpressionParseError(
          `Unknown variable '${name}' at position ${identPos}. ` +
          `Available variables: ${Array.from(BUILTIN_VARS).join(', ')}`
        );
      }
      return { kind: 'Var', name: varName as any };
    }

    return this.parsePrimary();
  }

  // Primary: number, string, parenthesized expression
  private parsePrimary(): ExpressionNode {
    if (this.match('NUMBER')) {
      const value = this.consume('NUMBER').value as number;
      return { kind: 'Const', value };
    }

    if (this.match('STRING')) {
      const value = this.consume('STRING').value as string;
      return { kind: 'Const', value };
    }

    if (this.match('LPAREN')) {
      this.consume('LPAREN');
      const expr = this.parseTernary();
      this.consume('RPAREN');
      return expr;
    }

    throw new ExpressionParseError(
      `Unexpected token '${this.current().value}' at position ${this.current().pos}`
    );
  }
}

/**
 * Parse an expression string into an AST
 */
export function parseExpression(input: string): ExpressionNode {
  const lexer = new Lexer(input);
  const tokens = lexer.tokenize();
  const parser = new Parser(tokens);
  return parser.parse();
}

/**
 * Tagged template literal for expressions
 * Usage: expr`sin(2 * pi * t) * 10`
 */
export function expr<T = number>(
  strings: TemplateStringsArray,
  ...values: (number | string | ExpressionBuilder<unknown>)[]
): ExpressionBuilder<T> {
  // Build the expression string, substituting values
  let exprString = '';
  for (let i = 0; i < strings.length; i++) {
    exprString += strings[i];
    if (i < values.length) {
      const val = values[i];
      if (typeof val === 'number') {
        exprString += val.toString();
      } else if (typeof val === 'string') {
        exprString += `"${val}"`;
      } else if (val && typeof val === 'object' && '__expr' in val) {
        // Embed nested expression - we'd need to serialize it
        // For now, throw an error suggesting direct composition
        throw new ExpressionParseError(
          'Nested expression builders are not supported in template literals. ' +
          'Use the expression builder API instead.'
        );
      }
    }
  }

  const ast = parseExpression(exprString.trim());
  return { __expr: ast, __type: undefined as T };
}

/**
 * Create a variable reference expression
 */
export function t(): ExpressionBuilder<number> {
  return { __expr: { kind: 'Var', name: 't' }, __type: undefined as number };
}

export function fps(): ExpressionBuilder<number> {
  return { __expr: { kind: 'Var', name: 'fps' }, __type: undefined as number };
}

export function frame(): ExpressionBuilder<number> {
  return { __expr: { kind: 'Var', name: 'frame' }, __type: undefined as number };
}

export function width(): ExpressionBuilder<number> {
  return { __expr: { kind: 'Var', name: 'width' }, __type: undefined as number };
}

export function height(): ExpressionBuilder<number> {
  return { __expr: { kind: 'Var', name: 'height' }, __type: undefined as number };
}

export function duration(): ExpressionBuilder<number> {
  return { __expr: { kind: 'Var', name: 'duration' }, __type: undefined as number };
}

export function seed(): ExpressionBuilder<number> {
  return { __expr: { kind: 'Var', name: 'seed' }, __type: undefined as number };
}

// Constants
export const PI: ExpressionBuilder<number> = { __expr: { kind: 'Var', name: 'pi' }, __type: undefined as number };
export const TAU: ExpressionBuilder<number> = { __expr: { kind: 'Var', name: 'tau' }, __type: undefined as number };
export const E: ExpressionBuilder<number> = { __expr: { kind: 'Var', name: 'e' }, __type: undefined as number };

// Helper to create constant expressions
export function constant<T extends number | string | boolean>(value: T): ExpressionBuilder<T> {
  return { __expr: { kind: 'Const', value }, __type: undefined as T };
}

// Binary operations
function binary<T>(
  op: '+' | '-' | '*' | '/' | '%' | '**',
  a: ExpressionBuilder<number> | number,
  b: ExpressionBuilder<number> | number
): ExpressionBuilder<T> {
  const left = typeof a === 'number' ? { kind: 'Const' as const, value: a } : a.__expr;
  const right = typeof b === 'number' ? { kind: 'Const' as const, value: b } : b.__expr;
  return { __expr: { kind: 'Binary', op, left, right }, __type: undefined as T };
}

export function add(a: ExpressionBuilder<number> | number, b: ExpressionBuilder<number> | number): ExpressionBuilder<number> {
  return binary('+', a, b);
}

export function sub(a: ExpressionBuilder<number> | number, b: ExpressionBuilder<number> | number): ExpressionBuilder<number> {
  return binary('-', a, b);
}

export function mul(a: ExpressionBuilder<number> | number, b: ExpressionBuilder<number> | number): ExpressionBuilder<number> {
  return binary('*', a, b);
}

export function div(a: ExpressionBuilder<number> | number, b: ExpressionBuilder<number> | number): ExpressionBuilder<number> {
  return binary('/', a, b);
}

export function mod(a: ExpressionBuilder<number> | number, b: ExpressionBuilder<number> | number): ExpressionBuilder<number> {
  return binary('%', a, b);
}

export function pow(a: ExpressionBuilder<number> | number, b: ExpressionBuilder<number> | number): ExpressionBuilder<number> {
  return binary('**', a, b);
}

// Function calls
function call(name: string, ...args: (ExpressionBuilder<number> | number)[]): ExpressionBuilder<number> {
  const compiledArgs = args.map(a => 
    typeof a === 'number' ? { kind: 'Const' as const, value: a } : a.__expr
  );
  return { __expr: { kind: 'Call', name, args: compiledArgs }, __type: undefined as number };
}

// Math functions
export function sin(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('sin', x); }
export function cos(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('cos', x); }
export function tan(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('tan', x); }
export function asin(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('asin', x); }
export function acos(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('acos', x); }
export function atan(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('atan', x); }
export function atan2(y: ExpressionBuilder<number> | number, x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('atan2', y, x); }
export function sqrt(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('sqrt', x); }
export function abs(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('abs', x); }
export function floor(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('floor', x); }
export function ceil(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('ceil', x); }
export function round(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('round', x); }
export function sign(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('sign', x); }
export function exp(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('exp', x); }
export function log(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('log', x); }

// Interpolation functions
export function min(a: ExpressionBuilder<number> | number, b: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('min', a, b); }
export function max(a: ExpressionBuilder<number> | number, b: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('max', a, b); }
export function clamp(x: ExpressionBuilder<number> | number, lo: ExpressionBuilder<number> | number, hi: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('clamp', x, lo, hi); }
export function lerp(a: ExpressionBuilder<number> | number, b: ExpressionBuilder<number> | number, t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('lerp', a, b, t); }
export function smoothstep(edge0: ExpressionBuilder<number> | number, edge1: ExpressionBuilder<number> | number, x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('smoothstep', edge0, edge1, x); }

// Easing functions
export function linear(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('linear', t); }
export function inQuad(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inQuad', t); }
export function outQuad(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('outQuad', t); }
export function inOutQuad(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inOutQuad', t); }
export function inCubic(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inCubic', t); }
export function outCubic(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('outCubic', t); }
export function inOutCubic(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inOutCubic', t); }
export function inQuart(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inQuart', t); }
export function outQuart(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('outQuart', t); }
export function inOutQuart(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inOutQuart', t); }
export function inQuint(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inQuint', t); }
export function outQuint(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('outQuint', t); }
export function inOutQuint(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inOutQuint', t); }
export function inSine(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inSine', t); }
export function outSine(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('outSine', t); }
export function inOutSine(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inOutSine', t); }
export function inExpo(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inExpo', t); }
export function outExpo(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('outExpo', t); }
export function inOutExpo(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inOutExpo', t); }
export function inCirc(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inCirc', t); }
export function outCirc(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('outCirc', t); }
export function inOutCirc(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inOutCirc', t); }
export function inBack(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inBack', t); }
export function outBack(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('outBack', t); }
export function inOutBack(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inOutBack', t); }
export function inElastic(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inElastic', t); }
export function outElastic(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('outElastic', t); }
export function inOutElastic(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inOutElastic', t); }
export function inBounce(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inBounce', t); }
export function outBounce(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('outBounce', t); }
export function inOutBounce(t: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('inOutBounce', t); }

// Random functions (seeded)
export function rand(): ExpressionBuilder<number> { return call('rand'); }
export function noise1d(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('noise1d', x); }
export function noise2d(x: ExpressionBuilder<number> | number, y: ExpressionBuilder<number> | number): ExpressionBuilder<number> { return call('noise2d', x, y); }

// Utility: clamp to [0,1]
export function clamp01(x: ExpressionBuilder<number> | number): ExpressionBuilder<number> {
  return clamp(x, 0, 1);
}
