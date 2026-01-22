// ============================================================================
// Example 1: Simple shapes animation
// ============================================================================

import {
  comp,
  rect,
  circle,
  kf,
  expr,
  t,
  PI,
  sin,
  cos,
  mul,
  add,
  lerp,
  clamp01,
  outCubic,
  inOutCubic,
} from '@svideo/core';

export default comp({
  size: [1920, 1080],
  duration: 4,
  background: '#1a1a2e',
  
  nodes: [
    // Animated background gradient circle
    circle({
      x: 960,
      y: 540,
      r: kf({ '0s': 0, '2s': 800 }, { easing: 'outCubic' }),
      fill: '#16213e',
      opacity: 0.5,
    }),
    
    // Bouncing squares
    rect({
      x: kf({ '0s': 100, '1s': 800, '2s': 1500, '3s': 800, '4s': 100 }, { easing: 'inOutCubic' }),
      y: expr`400 + 100 * sin(2 * pi * t)`,
      w: 120,
      h: 120,
      fill: '#e94560',
      rotate: expr`t * 90`,
      anchor: 'center',
    }),
    
    rect({
      x: kf({ '0s': 1820, '1s': 1120, '2s': 420, '3s': 1120, '4s': 1820 }, { easing: 'inOutCubic' }),
      y: expr`680 + 100 * sin(2 * pi * t + pi)`,
      w: 120,
      h: 120,
      fill: '#0f3460',
      rotate: expr`-t * 90`,
      anchor: 'center',
    }),
    
    // Pulsing center circle
    circle({
      x: 960,
      y: 540,
      r: expr`80 + 20 * sin(4 * pi * t)`,
      fill: '#533483',
      opacity: kf({ '0s': 0, '0.5s': 1, '3.5s': 1, '4s': 0 }, { easing: 'inOutCubic' }),
    }),
    
    // Orbiting small circles
    circle({
      x: expr`960 + 200 * cos(2 * pi * t)`,
      y: expr`540 + 200 * sin(2 * pi * t)`,
      r: 30,
      fill: '#ff6b6b',
    }),
    
    circle({
      x: expr`960 + 200 * cos(2 * pi * t + 2 * pi / 3)`,
      y: expr`540 + 200 * sin(2 * pi * t + 2 * pi / 3)`,
      r: 30,
      fill: '#4ecdc4',
    }),
    
    circle({
      x: expr`960 + 200 * cos(2 * pi * t + 4 * pi / 3)`,
      y: expr`540 + 200 * sin(2 * pi * t + 4 * pi / 3)`,
      r: 30,
      fill: '#ffe66d',
    }),
  ],
});
