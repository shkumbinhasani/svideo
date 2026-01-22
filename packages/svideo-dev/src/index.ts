// ============================================================================
// svideo-dev - Development preview server
// ============================================================================

import { resolve, dirname, basename } from 'path';
import { compileFile, serializeSpec, type SceneSpec } from '@svideo/core';

export interface DevServerOptions {
  port?: number;
  host?: string;
}

interface DevServerState {
  spec: SceneSpec | null;
  error: string | null;
  sourceFile: string;
  lastModified: number;
}

const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

/**
 * Start the development preview server
 */
export async function startDevServer(
  sourceFile: string,
  options: DevServerOptions = {}
): Promise<void> {
  const { port = 3000, host = 'localhost' } = options;
  const resolvedPath = resolve(sourceFile);
  
  const state: DevServerState = {
    spec: null,
    error: null,
    sourceFile: resolvedPath,
    lastModified: 0,
  };
  
  // Initial compile
  await recompile(state);
  
  // Watch for file changes
  const watcher = watchFile(resolvedPath, async () => {
    console.log(`${colors.yellow}[svideo]${colors.reset} File changed, recompiling...`);
    await recompile(state);
  });
  
  // Start server
  const server = Bun.serve({
    port,
    hostname: host,
    
    async fetch(req) {
      const url = new URL(req.url);
      
      // API endpoints
      if (url.pathname === '/api/spec') {
        if (state.error) {
          return Response.json({ error: state.error }, { status: 500 });
        }
        return Response.json(state.spec);
      }
      
      if (url.pathname === '/api/frame') {
        const t = parseFloat(url.searchParams.get('t') ?? '0');
        const format = url.searchParams.get('format') ?? 'svg';
        
        if (!state.spec) {
          return Response.json({ error: 'No spec loaded' }, { status: 500 });
        }
        
        if (format === 'svg') {
          const svg = generateFrameSvg(state.spec, t);
          return new Response(svg, {
            headers: { 'Content-Type': 'image/svg+xml' },
          });
        }
        
        if (format === 'png') {
          const png = await renderFramePng(state.spec, t);
          if (!png) {
            return Response.json({ error: 'Failed to render frame' }, { status: 500 });
          }
          return new Response(png, {
            headers: { 'Content-Type': 'image/png' },
          });
        }
        
        return Response.json({ error: 'Invalid format' }, { status: 400 });
      }
      
      if (url.pathname === '/api/status') {
        return Response.json({
          ok: state.error === null,
          error: state.error,
          sourceFile: state.sourceFile,
          lastModified: state.lastModified,
          spec: state.spec ? {
            width: state.spec.width,
            height: state.spec.height,
            duration: state.spec.duration,
            nodeCount: state.spec.nodes.length,
          } : null,
        });
      }
      
      // Serve the preview UI
      if (url.pathname === '/' || url.pathname === '/index.html') {
        return new Response(PREVIEW_HTML, {
          headers: { 'Content-Type': 'text/html' },
        });
      }
      
      // Serve the preview JS
      if (url.pathname === '/preview.js') {
        return new Response(PREVIEW_JS, {
          headers: { 'Content-Type': 'application/javascript' },
        });
      }
      
      // Serve the preview CSS
      if (url.pathname === '/preview.css') {
        return new Response(PREVIEW_CSS, {
          headers: { 'Content-Type': 'text/css' },
        });
      }
      
      return new Response('Not Found', { status: 404 });
    },
    
    websocket: {
      open(ws) {
        ws.subscribe('updates');
      },
      message(ws, message) {
        // Handle client messages if needed
      },
      close(ws) {
        ws.unsubscribe('updates');
      },
    },
  });
  
  console.log(`
${colors.bold}${colors.cyan}svideo dev${colors.reset}

  Preview:  ${colors.green}http://${host}:${port}${colors.reset}
  Source:   ${colors.dim}${resolvedPath}${colors.reset}
  
  ${colors.dim}Watching for changes...${colors.reset}
`);
  
  // Keep process running
  process.on('SIGINT', () => {
    console.log('\n\nShutting down...');
    watcher.close();
    server.stop();
    process.exit(0);
  });
}

async function recompile(state: DevServerState): Promise<void> {
  try {
    const result = await compileFile(state.sourceFile);
    
    if (result.errors.length > 0) {
      state.error = result.errors.map(e => e.message).join('\n');
      state.spec = null;
      console.error(`${colors.yellow}[svideo]${colors.reset} Compilation errors:`);
      for (const error of result.errors) {
        console.error(`  ${error.message}`);
      }
    } else {
      state.spec = result.spec;
      state.error = null;
      state.lastModified = Date.now();
      console.log(`${colors.green}[svideo]${colors.reset} Compiled successfully`);
    }
  } catch (e) {
    state.error = (e as Error).message;
    state.spec = null;
    console.error(`${colors.yellow}[svideo]${colors.reset} Error: ${(e as Error).message}`);
  }
}

function watchFile(filePath: string, onChange: () => void): { close: () => void } {
  const watcher = Bun.file(filePath);
  let lastMtime = 0;
  
  const interval = setInterval(async () => {
    try {
      const stat = await Bun.file(filePath).stat();
      if (stat && stat.mtime.getTime() > lastMtime) {
        lastMtime = stat.mtime.getTime();
        if (lastMtime > 0) {
          // Clear module cache and recompile
          delete require.cache[filePath];
          onChange();
        }
      }
    } catch {
      // File may not exist temporarily
    }
  }, 500);
  
  return {
    close: () => clearInterval(interval),
  };
}

/**
 * Generate SVG for a frame at time t (simplified version for preview)
 */
function generateFrameSvg(spec: SceneSpec, t: number): string {
  // For the dev preview, we generate SVG client-side
  // This just returns the spec as JSON wrapped in SVG for now
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${spec.width}" height="${spec.height}" viewBox="0 0 ${spec.width} ${spec.height}">
    ${spec.background ? `<rect width="100%" height="100%" fill="${spec.background}"/>` : ''}
    <text x="50%" y="50%" text-anchor="middle" fill="#888">Frame at t=${t.toFixed(3)}s</text>
  </svg>`;
}

/**
 * Render a frame to PNG using the Rust core
 */
async function renderFramePng(spec: SceneSpec, t: number): Promise<Uint8Array | null> {
  const corePath = resolve(import.meta.dir, '../../../target/release/svideo-core');
  
  try {
    const proc = Bun.spawn([corePath, 'frame', '--time', String(t), '--format', 'png'], {
      stdin: 'pipe',
      stdout: 'pipe',
      stderr: 'pipe',
    });
    
    // Use Bun's FileSink API
    proc.stdin.write(new TextEncoder().encode(serializeSpec(spec)));
    proc.stdin.end();
    
    const output = await new Response(proc.stdout).arrayBuffer();
    await proc.exited;
    
    if (proc.exitCode === 0) {
      return new Uint8Array(output);
    }
  } catch {
    // Fall through to null
  }
  
  return null;
}

// ============================================================================
// Embedded Preview UI
// ============================================================================

const PREVIEW_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>svideo dev</title>
  <link rel="stylesheet" href="/preview.css">
</head>
<body>
  <div id="app">
    <header>
      <h1>svideo dev</h1>
      <div id="status"></div>
    </header>
    
    <main>
      <div id="canvas-container">
        <svg id="preview" xmlns="http://www.w3.org/2000/svg"></svg>
      </div>
      
      <div id="controls">
        <div class="control-row">
          <button id="play-btn">Play</button>
          <span id="time-display">0.000s</span>
          <span id="frame-display">Frame 0</span>
        </div>
        
        <div class="control-row">
          <input type="range" id="scrubber" min="0" max="1000" value="0">
        </div>
        
        <div class="control-row">
          <label>FPS:</label>
          <select id="fps-select">
            <option value="24">24</option>
            <option value="30">30</option>
            <option value="60" selected>60</option>
          </select>
          
          <label>Scale:</label>
          <select id="scale-select">
            <option value="1">100%</option>
            <option value="0.5">50%</option>
            <option value="0.25">25%</option>
          </select>
          
          <label>
            <input type="checkbox" id="show-bounds"> Bounds
          </label>
        </div>
      </div>
    </main>
    
    <aside id="inspector">
      <h2>Inspector</h2>
      <div id="inspector-content"></div>
    </aside>
  </div>
  
  <div id="error-overlay" class="hidden">
    <pre id="error-message"></pre>
  </div>
  
  <script src="/preview.js"></script>
</body>
</html>`;

const PREVIEW_CSS = `
:root {
  --bg: #1a1a1a;
  --bg-secondary: #2a2a2a;
  --text: #eee;
  --text-secondary: #888;
  --accent: #4a9eff;
  --error: #ff4a4a;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  height: 100vh;
  overflow: hidden;
}

#app {
  display: grid;
  grid-template-rows: auto 1fr;
  grid-template-columns: 1fr 300px;
  height: 100vh;
}

header {
  grid-column: 1 / -1;
  padding: 12px 20px;
  background: var(--bg-secondary);
  display: flex;
  align-items: center;
  gap: 20px;
  border-bottom: 1px solid #333;
}

header h1 {
  font-size: 18px;
  font-weight: 600;
}

#status {
  font-size: 14px;
  color: var(--text-secondary);
}

#status.error {
  color: var(--error);
}

main {
  display: flex;
  flex-direction: column;
  padding: 20px;
  gap: 20px;
  overflow: hidden;
}

#canvas-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #111;
  border-radius: 8px;
  overflow: hidden;
}

#preview {
  max-width: 100%;
  max-height: 100%;
  background: #000;
}

#controls {
  background: var(--bg-secondary);
  padding: 16px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.control-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.control-row input[type="range"] {
  flex: 1;
}

button {
  background: var(--accent);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

button:hover {
  opacity: 0.9;
}

select {
  background: var(--bg);
  color: var(--text);
  border: 1px solid #444;
  padding: 6px 10px;
  border-radius: 4px;
}

label {
  font-size: 14px;
  color: var(--text-secondary);
}

#time-display, #frame-display {
  font-family: monospace;
  font-size: 14px;
  min-width: 80px;
}

#inspector {
  background: var(--bg-secondary);
  padding: 20px;
  border-left: 1px solid #333;
  overflow-y: auto;
}

#inspector h2 {
  font-size: 16px;
  margin-bottom: 16px;
  color: var(--text-secondary);
}

#inspector-content {
  font-size: 13px;
}

.node-item {
  padding: 8px;
  margin-bottom: 8px;
  background: var(--bg);
  border-radius: 4px;
  cursor: pointer;
}

.node-item:hover {
  background: #333;
}

.node-item .type {
  color: var(--accent);
  font-family: monospace;
}

.node-item .id {
  color: var(--text-secondary);
  font-size: 12px;
}

#error-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

#error-overlay.hidden {
  display: none;
}

#error-message {
  background: #2a1515;
  color: var(--error);
  padding: 20px;
  border-radius: 8px;
  max-width: 800px;
  max-height: 80vh;
  overflow: auto;
  font-family: monospace;
  font-size: 14px;
  white-space: pre-wrap;
  word-break: break-word;
}
`;

const PREVIEW_JS = `
// ============================================================================
// svideo dev preview - Client-side renderer
// ============================================================================

class PreviewApp {
  constructor() {
    this.spec = null;
    this.currentTime = 0;
    this.isPlaying = false;
    this.fps = 60;
    this.scale = 1;
    this.showBounds = false;
    this.animationFrame = null;
    this.lastFrameTime = 0;
    
    this.elements = {
      preview: document.getElementById('preview'),
      status: document.getElementById('status'),
      playBtn: document.getElementById('play-btn'),
      scrubber: document.getElementById('scrubber'),
      timeDisplay: document.getElementById('time-display'),
      frameDisplay: document.getElementById('frame-display'),
      fpsSelect: document.getElementById('fps-select'),
      scaleSelect: document.getElementById('scale-select'),
      showBoundsCheckbox: document.getElementById('show-bounds'),
      inspector: document.getElementById('inspector-content'),
      errorOverlay: document.getElementById('error-overlay'),
      errorMessage: document.getElementById('error-message'),
    };
    
    this.setupEventListeners();
    this.loadSpec();
    this.startPolling();
  }
  
  setupEventListeners() {
    this.elements.playBtn.addEventListener('click', () => this.togglePlay());
    
    this.elements.scrubber.addEventListener('input', (e) => {
      if (this.spec) {
        const progress = e.target.value / 1000;
        this.currentTime = progress * this.spec.duration;
        this.render();
      }
    });
    
    this.elements.fpsSelect.addEventListener('change', (e) => {
      this.fps = parseInt(e.target.value);
    });
    
    this.elements.scaleSelect.addEventListener('change', (e) => {
      this.scale = parseFloat(e.target.value);
      this.updateCanvasSize();
    });
    
    this.elements.showBoundsCheckbox.addEventListener('change', (e) => {
      this.showBounds = e.target.checked;
      this.render();
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        this.togglePlay();
      } else if (e.code === 'ArrowLeft') {
        this.currentTime = Math.max(0, this.currentTime - 1/this.fps);
        this.render();
      } else if (e.code === 'ArrowRight' && this.spec) {
        this.currentTime = Math.min(this.spec.duration, this.currentTime + 1/this.fps);
        this.render();
      }
    });
  }
  
  async loadSpec() {
    try {
      const response = await fetch('/api/spec');
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error);
      }
      
      this.spec = await response.json();
      this.hideError();
      this.updateStatus('Ready');
      this.updateCanvasSize();
      this.updateInspector();
      this.render();
    } catch (e) {
      this.showError(e.message);
      this.updateStatus('Error', true);
    }
  }
  
  startPolling() {
    // Poll for updates every second
    setInterval(async () => {
      try {
        const response = await fetch('/api/status');
        const status = await response.json();
        
        if (!status.ok) {
          this.showError(status.error);
          this.updateStatus('Error', true);
        } else if (status.lastModified > this.lastModified) {
          this.lastModified = status.lastModified;
          await this.loadSpec();
        }
      } catch {
        // Ignore polling errors
      }
    }, 1000);
  }
  
  togglePlay() {
    this.isPlaying = !this.isPlaying;
    this.elements.playBtn.textContent = this.isPlaying ? 'Pause' : 'Play';
    
    if (this.isPlaying) {
      this.lastFrameTime = performance.now();
      this.animate();
    } else if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }
  
  animate() {
    if (!this.isPlaying || !this.spec) return;
    
    const now = performance.now();
    const delta = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    
    this.currentTime += delta;
    
    // Loop
    if (this.currentTime >= this.spec.duration) {
      this.currentTime = 0;
    }
    
    this.render();
    this.animationFrame = requestAnimationFrame(() => this.animate());
  }
  
  render() {
    if (!this.spec) return;
    
    // Update UI
    this.elements.timeDisplay.textContent = this.currentTime.toFixed(3) + 's';
    this.elements.frameDisplay.textContent = 'Frame ' + Math.floor(this.currentTime * this.fps);
    this.elements.scrubber.value = (this.currentTime / this.spec.duration) * 1000;
    
    // Generate and render SVG
    const svg = this.generateSvg();
    this.elements.preview.innerHTML = svg;
  }
  
  generateSvg() {
    const spec = this.spec;
    const t = this.currentTime;
    const ctx = {
      t,
      fps: this.fps,
      frame: Math.floor(t * this.fps),
      width: spec.width,
      height: spec.height,
      duration: spec.duration,
      seed: spec.seed,
    };
    
    let svg = '';
    
    // Background
    if (spec.background) {
      svg += '<rect width="100%" height="100%" fill="' + spec.background + '"/>';
    }
    
    // Render nodes
    for (const node of spec.nodes) {
      svg += this.renderNode(node, ctx);
    }
    
    return svg;
  }
  
  renderNode(node, ctx) {
    // Evaluate properties
    const transform = this.evalTransform(node.transform, ctx);
    const props = this.evalProps(node.props, ctx);
    
    // Build transform string
    const transformStr = this.buildTransformString(transform);
    
    switch (node.type) {
      case 'rect':
        return this.renderRect(props, transform, transformStr);
      case 'circle':
        return this.renderCircle(props, transform, transformStr);
      case 'text':
        return this.renderText(props, transform, transformStr);
      case 'path':
        return this.renderPath(props, transform, transformStr);
      case 'group':
        return this.renderGroup(node, props, transform, transformStr, ctx);
      default:
        return '';
    }
  }
  
  evalTransform(transform, ctx) {
    const result = {
      x: 0, y: 0,
      scaleX: 1, scaleY: 1,
      rotate: 0,
      skewX: 0, skewY: 0,
      anchorX: 0, anchorY: 0,
      opacity: 1,
    };
    
    for (const [key, prop] of Object.entries(transform)) {
      const value = this.evalProperty(prop, ctx);
      if (key === 'scale') {
        result.scaleX = value;
        result.scaleY = value;
      } else if (result.hasOwnProperty(key)) {
        result[key] = value;
      }
    }
    
    return result;
  }
  
  evalProps(props, ctx) {
    const result = {};
    for (const [key, prop] of Object.entries(props)) {
      result[key] = this.evalProperty(prop, ctx);
    }
    return result;
  }
  
  evalProperty(prop, ctx) {
    switch (prop.kind) {
      case 'Const':
        return this.getConstValue(prop.value);
      case 'Expr':
        return this.evalExpr(prop.expr, ctx);
      case 'Keyframe':
        return this.evalKeyframe(prop.keyframe, ctx);
      default:
        return 0;
    }
  }
  
  getConstValue(value) {
    if (typeof value === 'object' && value !== null) {
      // Handle {Number: n} format from JSON
      if ('Number' in value) return value.Number;
      if ('String' in value) return value.String;
      if ('Bool' in value) return value.Bool;
    }
    return value;
  }
  
  evalExpr(expr, ctx) {
    switch (expr.kind) {
      case 'Const':
        return this.getConstValue(expr.value);
      case 'Var':
        switch (expr.name) {
          case 't': return ctx.t;
          case 'fps': return ctx.fps;
          case 'frame': return ctx.frame;
          case 'width': return ctx.width;
          case 'height': return ctx.height;
          case 'duration': return ctx.duration;
          case 'seed': return ctx.seed;
          case 'pi': case 'PI': return Math.PI;
          case 'e': case 'E': return Math.E;
          case 'tau': case 'TAU': return Math.PI * 2;
          default: return 0;
        }
      case 'Binary': {
        const l = this.evalExpr(expr.left, ctx);
        const r = this.evalExpr(expr.right, ctx);
        switch (expr.op) {
          case '+': return l + r;
          case '-': return l - r;
          case '*': return l * r;
          case '/': return r === 0 ? 0 : l / r;
          case '%': return r === 0 ? 0 : l % r;
          case '**': return Math.pow(l, r);
          case '<': return l < r ? 1 : 0;
          case '>': return l > r ? 1 : 0;
          case '<=': return l <= r ? 1 : 0;
          case '>=': return l >= r ? 1 : 0;
          case '==': return l === r ? 1 : 0;
          case '!=': return l !== r ? 1 : 0;
          case '&&': return (l && r) ? 1 : 0;
          case '||': return (l || r) ? 1 : 0;
          default: return 0;
        }
      }
      case 'Unary': {
        const v = this.evalExpr(expr.operand, ctx);
        switch (expr.op) {
          case '-': return -v;
          case '!': return v === 0 ? 1 : 0;
          default: return v;
        }
      }
      case 'Call': {
        const args = expr.args.map(a => this.evalExpr(a, ctx));
        return this.evalFunction(expr.name, args, ctx);
      }
      case 'Ternary': {
        const cond = this.evalExpr(expr.condition, ctx);
        return cond ? this.evalExpr(expr.consequent, ctx) : this.evalExpr(expr.alternate, ctx);
      }
      default:
        return 0;
    }
  }
  
  evalFunction(name, args, ctx) {
    const [a, b, c] = args;
    switch (name) {
      case 'sin': return Math.sin(a);
      case 'cos': return Math.cos(a);
      case 'tan': return Math.tan(a);
      case 'abs': return Math.abs(a);
      case 'sqrt': return Math.sqrt(a);
      case 'floor': return Math.floor(a);
      case 'ceil': return Math.ceil(a);
      case 'round': return Math.round(a);
      case 'min': return Math.min(a, b);
      case 'max': return Math.max(a, b);
      case 'clamp': return Math.min(Math.max(a, b), c);
      case 'lerp': return a + (b - a) * c;
      case 'smoothstep': {
        const t = Math.min(Math.max((c - a) / (b - a), 0), 1);
        return t * t * (3 - 2 * t);
      }
      // Easing functions
      case 'linear': return a;
      case 'inQuad': return a * a;
      case 'outQuad': return 1 - (1 - a) * (1 - a);
      case 'inOutQuad': return a < 0.5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2) / 2;
      case 'inCubic': return a * a * a;
      case 'outCubic': return 1 - Math.pow(1 - a, 3);
      case 'inOutCubic': return a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
      case 'outBack': {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(a - 1, 3) + c1 * Math.pow(a - 1, 2);
      }
      case 'rand': {
        // Deterministic random based on seed and frame
        const hash = this.pcgHash(ctx.seed + ctx.frame);
        return hash / 0xFFFFFFFF;
      }
      default: return 0;
    }
  }
  
  pcgHash(input) {
    let state = (input * 747796405 + 2891336453) >>> 0;
    let word = (((state >>> ((state >>> 28) + 4)) ^ state) * 277803737) >>> 0;
    return ((word >>> 22) ^ word) >>> 0;
  }
  
  evalKeyframe(keyframe, ctx) {
    const t = ctx.t;
    const stops = keyframe.stops;
    
    if (stops.length === 0) return 0;
    
    // Find surrounding stops
    let prevIdx = 0;
    let nextIdx = 0;
    
    for (let i = 0; i < stops.length; i++) {
      if (stops[i].time <= t) prevIdx = i;
      if (stops[i].time >= t) {
        nextIdx = i;
        break;
      }
      nextIdx = i;
    }
    
    const prevStop = stops[prevIdx];
    const nextStop = stops[nextIdx];
    
    const getValue = (v) => {
      if (typeof v === 'object' && v !== null && v.kind) {
        return this.evalExpr(v, ctx);
      }
      return this.getConstValue(v);
    };
    
    const prevVal = getValue(prevStop.value);
    if (prevIdx === nextIdx) return prevVal;
    
    const nextVal = getValue(nextStop.value);
    
    const segmentDuration = nextStop.time - prevStop.time;
    if (segmentDuration <= 0) return prevVal;
    
    const progress = (t - prevStop.time) / segmentDuration;
    const easing = nextStop.easing || keyframe.defaultEasing;
    const eased = this.evalFunction(easing, [progress], ctx);
    
    return prevVal + (nextVal - prevVal) * eased;
  }
  
  buildTransformString(t) {
    const parts = [];
    if (t.x !== 0 || t.y !== 0) parts.push('translate(' + t.x + ',' + t.y + ')');
    if (t.rotate !== 0) parts.push('rotate(' + t.rotate + ')');
    if (t.scaleX !== 1 || t.scaleY !== 1) {
      if (t.scaleX === t.scaleY) {
        parts.push('scale(' + t.scaleX + ')');
      } else {
        parts.push('scale(' + t.scaleX + ',' + t.scaleY + ')');
      }
    }
    return parts.join(' ');
  }
  
  renderRect(props, transform, transformStr) {
    const x = props.x || 0;
    const y = props.y || 0;
    const w = props.w || 100;
    const h = props.h || 100;
    const fill = props.fill || 'none';
    
    let attrs = 'x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"';
    if (transformStr) attrs += ' transform="' + transformStr + '"';
    if (transform.opacity < 1) attrs += ' opacity="' + transform.opacity + '"';
    if (props.stroke) attrs += ' stroke="' + props.stroke + '"';
    if (props.strokeWidth) attrs += ' stroke-width="' + props.strokeWidth + '"';
    if (props.rx) attrs += ' rx="' + props.rx + '"';
    
    return '<rect ' + attrs + '/>';
  }
  
  renderCircle(props, transform, transformStr) {
    const cx = props.x || 0;
    const cy = props.y || 0;
    const r = props.r || 50;
    const fill = props.fill || 'none';
    
    let attrs = 'cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"';
    if (transformStr) attrs += ' transform="' + transformStr + '"';
    if (transform.opacity < 1) attrs += ' opacity="' + transform.opacity + '"';
    if (props.stroke) attrs += ' stroke="' + props.stroke + '"';
    if (props.strokeWidth) attrs += ' stroke-width="' + props.strokeWidth + '"';
    
    return '<circle ' + attrs + '/>';
  }
  
  renderText(props, transform, transformStr) {
    const x = props.x || 0;
    const y = props.y || 0;
    const value = props.value || '';
    const size = props.size || 16;
    const fill = props.fill || '#000';
    const fontFamily = props.fontFamily || 'sans-serif';
    const align = props.align || 'left';
    
    const textAnchor = align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start';
    
    let attrs = 'x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '"';
    attrs += ' font-family="' + fontFamily + '" text-anchor="' + textAnchor + '"';
    if (transformStr) attrs += ' transform="' + transformStr + '"';
    if (transform.opacity < 1) attrs += ' opacity="' + transform.opacity + '"';
    
    return '<text ' + attrs + '>' + this.escapeXml(String(value)) + '</text>';
  }
  
  renderPath(props, transform, transformStr) {
    const d = props.d || '';
    const fill = props.fill || 'none';
    
    let attrs = 'd="' + d + '" fill="' + fill + '"';
    if (transformStr) attrs += ' transform="' + transformStr + '"';
    if (transform.opacity < 1) attrs += ' opacity="' + transform.opacity + '"';
    if (props.stroke) attrs += ' stroke="' + props.stroke + '"';
    if (props.strokeWidth) attrs += ' stroke-width="' + props.strokeWidth + '"';
    
    return '<path ' + attrs + '/>';
  }
  
  renderGroup(node, props, transform, transformStr, ctx) {
    let svg = '<g';
    if (transformStr) svg += ' transform="' + transformStr + '"';
    if (transform.opacity < 1) svg += ' opacity="' + transform.opacity + '"';
    svg += '>';
    
    for (const child of node.children || []) {
      svg += this.renderNode(child, ctx);
    }
    
    svg += '</g>';
    return svg;
  }
  
  escapeXml(s) {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  
  updateCanvasSize() {
    if (!this.spec) return;
    
    const w = this.spec.width * this.scale;
    const h = this.spec.height * this.scale;
    
    this.elements.preview.setAttribute('width', w);
    this.elements.preview.setAttribute('height', h);
    this.elements.preview.setAttribute('viewBox', '0 0 ' + this.spec.width + ' ' + this.spec.height);
  }
  
  updateStatus(text, isError = false) {
    this.elements.status.textContent = text;
    this.elements.status.className = isError ? 'error' : '';
  }
  
  updateInspector() {
    if (!this.spec) {
      this.elements.inspector.innerHTML = '<p>No composition loaded</p>';
      return;
    }
    
    let html = '<p>Size: ' + this.spec.width + 'x' + this.spec.height + '</p>';
    html += '<p>Duration: ' + this.spec.duration + 's</p>';
    html += '<p>Nodes:</p>';
    
    for (const node of this.spec.nodes) {
      html += this.renderInspectorNode(node);
    }
    
    this.elements.inspector.innerHTML = html;
  }
  
  renderInspectorNode(node, depth = 0) {
    const indent = '&nbsp;'.repeat(depth * 4);
    let html = '<div class="node-item" style="margin-left: ' + (depth * 12) + 'px">';
    html += '<span class="type">' + node.type + '</span> ';
    html += '<span class="id">' + node.id + '</span>';
    html += '</div>';
    
    if (node.children) {
      for (const child of node.children) {
        html += this.renderInspectorNode(child, depth + 1);
      }
    }
    
    return html;
  }
  
  showError(message) {
    this.elements.errorMessage.textContent = message;
    this.elements.errorOverlay.classList.remove('hidden');
  }
  
  hideError() {
    this.elements.errorOverlay.classList.add('hidden');
  }
}

// Initialize app
const app = new PreviewApp();
`;
