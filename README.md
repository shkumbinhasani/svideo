# svideo

**Video as Code** - Create videos programmatically with TypeScript.

svideo lets you define video compositions in TypeScript, which compile to JSON and render via a high-performance Rust pipeline (resvg + ffmpeg). No timeline UI, no drag-and-drop - just code.

## Features

- **TypeScript-first** - Full type safety, IDE autocomplete, version control friendly
- **Keyframe animations** - Intuitive `kf()` API with 30+ easing functions
- **Expression system** - Dynamic values with `t`, `sin`, `cos`, math operations
- **Shapes & paths** - Rectangles, circles, paths, text, images, SVGs
- **Gradients** - Linear and radial gradients with multiple color stops
- **Effects** - Blur, shadows with animated properties
- **Groups & transforms** - Nested groups, rotation, scale, anchor points
- **Stagger animations** - Easy sequenced animations across multiple elements
- **High performance** - Rust renderer achieves 1000+ fps on typical compositions

## Quick Start

```bash
# Install dependencies
bun install

# Create a composition
cat > hello.sv.ts << 'EOF'
import { comp, rect, text, kf } from './packages/svideo/src';

export default comp({
  size: [1920, 1080],
  duration: 3,
  background: '#1a1a2e',
  nodes: [
    rect({
      x: kf({ '0s': -200, '1s': 860 }, 'outBack'),
      y: 440,
      w: 200,
      h: 200,
      fill: '#667eea',
      rx: 20,
    }),
    text({
      value: 'Hello, svideo!',
      x: 960,
      y: 540,
      size: 72,
      fill: '#ffffff',
      align: 'center',
      baseline: 'middle',
      opacity: kf({ '0.5s': 0, '1.5s': 1 }),
    }),
  ],
});
EOF

# Render to video
cd packages/svideo-cli
bun run src/index.ts render ../../hello.sv.ts --out hello.mp4 --fps 30
```

## API Reference

### Composition

```typescript
comp({
  size: [1920, 1080],  // [width, height]
  duration: 10,        // seconds
  background: '#000',  // optional background color
  seed: 12345,         // optional seed for deterministic randomness
  nodes: [...],        // array of nodes
});
```

### Nodes

```typescript
// Rectangle
rect({
  x: 100, y: 100,
  w: 200, h: 150,
  fill: '#ff0000',
  rx: 10,              // corner radius
  stroke: '#000',
  strokeWidth: 2,
});

// Circle
circle({
  x: 400, y: 300,
  r: 50,
  fill: '#00ff00',
});

// Text
text({
  value: 'Hello',
  x: 100, y: 100,
  size: 48,
  fill: '#ffffff',
  fontWeight: 700,
  align: 'center',     // 'left' | 'center' | 'right'
  baseline: 'middle',  // 'top' | 'middle' | 'bottom'
});

// Path (SVG path syntax)
path({
  d: 'M 100 100 L 200 200 Q 300 100 400 200',
  fill: 'none',
  stroke: '#0000ff',
  strokeWidth: 3,
});

// Group (nested transforms)
group({
  x: 500, y: 500,
  rotate: 45,
  children: [
    rect({ w: 100, h: 100, fill: '#f00' }),
    circle({ x: 50, y: 50, r: 30, fill: '#fff' }),
  ],
});

// Image
image({
  src: './photo.png',
  x: 0, y: 0,
  w: 400, h: 300,
});

// SVG
svg({
  src: './icon.svg',
  x: 100, y: 100,
  w: 64, h: 64,
});
```

### Transform Properties

All nodes support these transform properties:

```typescript
{
  x: 100,           // position
  y: 100,
  scale: 1.5,       // uniform scale
  scaleX: 2,        // horizontal scale
  scaleY: 0.5,      // vertical scale
  rotate: 45,       // rotation in degrees
  skewX: 10,        // skew
  skewY: 5,
  anchorX: 50,      // transform origin
  anchorY: 50,
  anchor: 'center', // shorthand: 'center' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight'
  opacity: 0.8,
}
```

### Keyframe Animation

```typescript
import { kf } from 'svideo';

// Basic keyframes
x: kf({ '0s': 0, '2s': 500 })

// With easing
x: kf({ '0s': 0, '2s': 500 }, 'outCubic')

// Or with options object
x: kf({ '0s': 0, '2s': 500 }, { easing: 'outCubic' })

// Multiple keyframes
opacity: kf({ '0s': 0, '0.5s': 1, '2s': 1, '2.5s': 0 })
```

### Easing Functions

```
linear

inQuad, outQuad, inOutQuad
inCubic, outCubic, inOutCubic
inQuart, outQuart, inOutQuart
inQuint, outQuint, inOutQuint
inSine, outSine, inOutSine
inExpo, outExpo, inOutExpo
inCirc, outCirc, inOutCirc
inBack, outBack, inOutBack
inElastic, outElastic, inOutElastic
inBounce, outBounce, inOutBounce
```

### Expressions

For dynamic values based on time:

```typescript
import { expr, t, sin, cos, mul, add, PI } from 'svideo';

// Template literal syntax
x: expr`sin(t * 2 * pi) * 100 + 500`

// Builder syntax
x: add(mul(sin(mul(t(), mul(2, PI))), 100), 500)

// Arrow function (auto-converted)
x: (t) => Math.sin(t * 2 * Math.PI) * 100 + 500
```

Available variables: `t` (time in seconds), `fps`, `frame`, `width`, `height`, `duration`, `seed`, `pi`, `e`, `tau`

### Gradients

```typescript
import { linearGradient, radialGradient, stop } from 'svideo';

// Linear gradient
fill: linearGradient(135, [  // angle in degrees
  stop(0, '#667eea'),
  stop(1, '#764ba2'),
])

// Multi-stop gradient
fill: linearGradient(90, [
  stop(0, '#ff0000'),
  stop(0.5, '#00ff00'),
  stop(1, '#0000ff'),
])

// Radial gradient
fill: radialGradient([
  stop(0, '#ffffff'),
  stop(1, '#000000'),
], { cx: 0.5, cy: 0.5, r: 0.5 })
```

### Effects

```typescript
// Blur
blur: 10,
blur: kf({ '0s': 0, '1s': 20 }),  // animated

// Shadow (flat properties)
shadowColor: 'rgba(0,0,0,0.5)',
shadowOffsetX: 5,
shadowOffsetY: 5,
shadowBlur: 10,
```

### Stagger Animations

```typescript
import { stagger } from 'svideo';

// Create staggered animations across multiple elements
...Array.from({ length: 5 }, (_, i) =>
  rect({
    x: 100 + i * 120,
    y: stagger(i, { '0s': 400, '0.5s': 200 }, { 
      delay: '0.1s',       // delay between each item
      startDelay: '0.5s',  // initial delay
      easing: 'outBack',
    }),
    w: 100, h: 100,
    fill: '#667eea',
  })
)
```

### Spring Animations

```typescript
import { spring } from 'svideo';

// Physics-based spring animation
y: spring(0, 500, {
  mass: 1,
  stiffness: 100,
  damping: 10,
  velocity: 0,
}, 2)  // duration to simulate
```

## CLI Commands

```bash
# Compile to JSON (for debugging)
bun run src/index.ts compile input.sv.ts

# Render to video
bun run src/index.ts render input.sv.ts --out output.mp4 --fps 30

# Options
--fps 60          # frame rate (default: 30)
--out file.mp4    # output path
```

## Project Structure

```
svideo/
├── packages/
│   ├── svideo/           # TypeScript DSL & compiler
│   │   └── src/
│   │       ├── dsl.ts    # Node constructors, kf(), gradients
│   │       ├── expr.ts   # Expression parser & builders
│   │       ├── compiler.ts
│   │       ├── helpers.ts # stagger, spring, etc.
│   │       └── types.ts
│   └── svideo-cli/       # CLI tool
├── crates/
│   └── svideo-core/      # Rust renderer
│       └── src/
│           ├── svg.rs    # SVG generation
│           ├── eval.rs   # Expression evaluation
│           ├── render.rs # Frame rendering (resvg)
│           └── pipeline.rs
└── examples/             # Example compositions
```

## Development

```bash
# Install dependencies
bun install

# Run TypeScript tests
bun test

# Run Rust tests
cargo test

# Build Rust binary
cargo build --release
```

## Examples

See the `examples/` directory for complete examples:

- `marketing-video.sv.ts` - Comprehensive demo of all features
- `animated-effects-demo.sv.ts` - Blur and shadow effects
- And more...

## How It Works

1. **Author** - Write compositions in TypeScript using the DSL
2. **Compile** - TypeScript compiles to a JSON scene specification
3. **Render** - Rust reads JSON, evaluates expressions/keyframes per frame, generates SVG
4. **Encode** - resvg renders SVG to pixels, piped to ffmpeg for video encoding

## License

MIT
