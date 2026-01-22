# Authoring Guide

## Composition

```typescript
import { comp, rect, text } from '@svideo/core';

export default comp({
  size: [1920, 1080],  // [width, height]
  duration: 5,          // seconds
  background: '#000',   // optional
  seed: 12345,          // optional, for deterministic random
  nodes: [
    // nodes here
  ],
});
```

## Nodes

### rect
```typescript
rect({ x, y, w, h, fill, stroke, strokeWidth, rx, ry })
```

### circle
```typescript
circle({ x, y, r, fill, stroke, strokeWidth })
```

### path
```typescript
path({ d: 'M0 0 L100 0 L100 100 Z', fill, stroke })
```

### text
```typescript
text({
  value: 'Hello',
  x: 960, y: 540,
  size: 48,
  fill: '#fff',
  fontFamily: 'Arial',
  fontWeight: 700,
  align: 'center',      // left, center, right
  baseline: 'middle',   // top, middle, bottom
})
```

### svg
```typescript
svg({ src: 'assets/logo.svg', x: 100, y: 100 })
```

### group
```typescript
group({
  x: 500, y: 500,
  rotate: 45,
  children: [
    rect({ w: 100, h: 100, fill: '#f00' }),
    circle({ r: 30, fill: '#0f0' }),
  ],
})
```

## Transforms

All nodes support:

| Property | Description |
|----------|-------------|
| `x`, `y` | Position |
| `scale` | Uniform scale |
| `scaleX`, `scaleY` | Axis scale |
| `rotate` | Degrees |
| `skewX`, `skewY` | Skew degrees |
| `anchor` | `topLeft`, `center`, `topRight`, `bottomLeft`, `bottomRight` |
| `anchorX`, `anchorY` | Custom anchor |
| `opacity` | 0-1 |

## Animation

### Static Values
```typescript
rect({ x: 100, fill: '#ff0000' })
```

### Keyframes
```typescript
import { kf } from '@svideo/core';

x: kf({ '0s': 0, '1s': 500, '2s': 250 })
x: kf({ '0s': 0, '1s': 100 }, { easing: 'outCubic' })
```

**Time formats:** `'1s'`, `'0.5s'`, `'500ms'`, `'1.5'`

### Expressions
```typescript
import { expr } from '@svideo/core';

y: expr`500 + 100 * sin(2 * pi * t)`
opacity: expr`clamp(t / 0.5, 0, 1)`
rotate: expr`t * 360`
```

### Arrow Functions
```typescript
x: t => t * 100
y: t => 500 + 100 * Math.sin(2 * Math.PI * t)
```

## Easing Functions

`linear`, `inQuad`, `outQuad`, `inOutQuad`, `inCubic`, `outCubic`, `inOutCubic`, `inQuart`, `outQuart`, `inOutQuart`, `inQuint`, `outQuint`, `inOutQuint`, `inSine`, `outSine`, `inOutSine`, `inExpo`, `outExpo`, `inOutExpo`, `inCirc`, `outCirc`, `inOutCirc`, `inBack`, `outBack`, `inOutBack`, `inElastic`, `outElastic`, `inOutElastic`, `inBounce`, `outBounce`, `inOutBounce`

## Expression Variables

| Variable | Description |
|----------|-------------|
| `t` | Time in seconds |
| `fps` | Frames per second |
| `frame` | Current frame |
| `width`, `height` | Composition size |
| `duration` | Total duration |
| `seed` | Random seed |
| `pi`, `e`, `tau` | Constants |

## Expression Functions

**Math:** `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2`, `sqrt`, `abs`, `floor`, `ceil`, `round`, `sign`, `pow`, `exp`, `log`, `min`, `max`, `clamp`, `lerp`, `smoothstep`

**Random:** `rand()`, `noise1d(x)`, `noise2d(x, y)`

**Easing:** All easing functions work as `easingName(t)`

## Animation Helpers

### stagger
Offset keyframes by index:
```typescript
import { stagger } from '@svideo/core';

items.map((item, i) => rect({
  opacity: stagger(i, { '0s': 0, '0.3s': 1 }, { delay: '0.1s' }),
  y: stagger(i, { '0s': 50, '0.4s': 0 }, { delay: '0.1s', easing: 'outCubic' }),
}))
```

### staggerNodes
Create multiple staggered nodes:
```typescript
import { staggerNodes, circle } from '@svideo/core';

...staggerNodes(5, (i, delay) => circle({
  x: 100 + i * 60,
  r: 20,
  opacity: delay({ '0s': 0, '0.2s': 1 }),
}), { delay: '0.1s' })
```

### timeline
Named markers for timing:
```typescript
import { timeline } from '@svideo/core';

const tl = timeline()
  .markAt('intro', '0s')
  .markAt('main', '1.2s')
  .markAt('outro', '4s');

rect({
  opacity: tl.kf({ '@intro': 0, '@intro+0.3s': 1, '@outro': 1, '@outro+0.5s': 0 }),
})
```

### sequence
Step-based animations:
```typescript
import { sequence } from '@svideo/core';

text({
  value: sequence([
    { duration: '0.1s', values: 'H' },
    { duration: '0.1s', values: 'He' },
    { duration: '0.1s', values: 'Hello' },
  ]),
})
```

### Presets
```typescript
import { fadeIn, fadeOut, slideIn, pop } from '@svideo/core';

opacity: fadeIn({ delay: '0.5s', duration: '0.3s' })
opacity: fadeOut({ delay: '2s' })
y: slideIn('y', { from: { y: 100 }, duration: '0.4s' })
scale: pop({ delay: '0.5s', overshoot: 1.15 })
```

### delay / hold
Modify existing keyframes:
```typescript
import { delay, hold, kf } from '@svideo/core';

opacity: delay('0.5s', kf({ '0s': 0, '0.3s': 1 }))
opacity: hold(0, '0.5s', kf({ '0s': 0, '0.3s': 1 }))
```

## Colors

Supported formats:
- Hex: `#ff0000`, `#f00`, `#ff000080`
- RGB: `rgb(255, 0, 0)`, `rgba(255, 0, 0, 0.5)`
- Named: `red`, `blue`, `transparent`

## Layering

Nodes render in order—later nodes appear on top:
```typescript
nodes: [
  rect({ fill: '#f00' }),  // back
  rect({ fill: '#0f0' }),  // middle
  rect({ fill: '#00f' }),  // front
]
```

## Coordinate System

- Origin (0, 0) is top-left
- X increases right
- Y increases down
- Units are pixels
