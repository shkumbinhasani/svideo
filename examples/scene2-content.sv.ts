// Scene 2: Content - Animated shapes
import { comp, rect, circle, kf, expr } from '@svideo/core';

export default comp({
  size: [1920, 1080],
  duration: 3,
  background: '#16213e',
  
  nodes: [
    // Three animated squares
    rect({
      x: kf({ '0s': 200, '1.5s': 960, '3s': 1720 }, { easing: 'inOutCubic' }),
      y: 540,
      w: 150,
      h: 150,
      fill: '#e94560',
      rotate: kf({ '0s': 0, '3s': 360 }),
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1, '2.7s': 1, '3s': 0 }),
    }),
    
    rect({
      x: kf({ '0s': 500, '1.5s': 960, '3s': 1420 }, { easing: 'inOutCubic' }),
      y: 540,
      w: 150,
      h: 150,
      fill: '#0f3460',
      rotate: kf({ '0s': 0, '3s': 360 }),
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1, '2.7s': 1, '3s': 0 }),
    }),
    
    rect({
      x: kf({ '0s': 800, '1.5s': 960, '3s': 1120 }, { easing: 'inOutCubic' }),
      y: 540,
      w: 150,
      h: 150,
      fill: '#533483',
      rotate: kf({ '0s': 0, '3s': 360 }),
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1, '2.7s': 1, '3s': 0 }),
    }),
    
    // Central pulsing circle
    circle({
      x: 960,
      y: 540,
      r: expr`80 + 20 * sin(4 * pi * t)`,
      fill: '#4ecdc4',
      opacity: kf({ '0s': 0, '0.5s': 0.8, '2.5s': 0.8, '3s': 0 }),
    }),
  ],
});
