// Scene 3: Outro - Closing animation
import { comp, rect, text, circle, kf, expr } from '@svideo/core';

export default comp({
  size: [1920, 1080],
  duration: 2.5,
  background: '#0f0f23',
  
  nodes: [
    // Particles flying outward (simulated with circles)
    // Angle 0
    circle({
      x: kf({ '0s': 960, '1.5s': 1760 }, { easing: 'outCubic' }),
      y: kf({ '0s': 540, '1.5s': 540 }, { easing: 'outCubic' }),
      r: kf({ '0s': 30, '1.5s': 10 }),
      fill: '#e94560',
      opacity: kf({ '0s': 1, '1s': 1, '1.5s': 0 }),
    }),
    
    // Angle 45
    circle({
      x: kf({ '0s': 960, '1.5s': 1526 }, { easing: 'outCubic' }),
      y: kf({ '0s': 540, '1.5s': 1106 }, { easing: 'outCubic' }),
      r: kf({ '0s': 30, '1.5s': 10 }),
      fill: '#4ecdc4',
      opacity: kf({ '0s': 1, '1s': 1, '1.5s': 0 }),
    }),
    
    // Angle 90
    circle({
      x: kf({ '0s': 960, '1.5s': 960 }, { easing: 'outCubic' }),
      y: kf({ '0s': 540, '1.5s': 1340 }, { easing: 'outCubic' }),
      r: kf({ '0s': 30, '1.5s': 10 }),
      fill: '#533483',
      opacity: kf({ '0s': 1, '1s': 1, '1.5s': 0 }),
    }),
    
    // Angle 135
    circle({
      x: kf({ '0s': 960, '1.5s': 394 }, { easing: 'outCubic' }),
      y: kf({ '0s': 540, '1.5s': 1106 }, { easing: 'outCubic' }),
      r: kf({ '0s': 30, '1.5s': 10 }),
      fill: '#f39c12',
      opacity: kf({ '0s': 1, '1s': 1, '1.5s': 0 }),
    }),
    
    // Angle 180
    circle({
      x: kf({ '0s': 960, '1.5s': 160 }, { easing: 'outCubic' }),
      y: kf({ '0s': 540, '1.5s': 540 }, { easing: 'outCubic' }),
      r: kf({ '0s': 30, '1.5s': 10 }),
      fill: '#e94560',
      opacity: kf({ '0s': 1, '1s': 1, '1.5s': 0 }),
    }),
    
    // Angle 225
    circle({
      x: kf({ '0s': 960, '1.5s': 394 }, { easing: 'outCubic' }),
      y: kf({ '0s': 540, '1.5s': -26 }, { easing: 'outCubic' }),
      r: kf({ '0s': 30, '1.5s': 10 }),
      fill: '#4ecdc4',
      opacity: kf({ '0s': 1, '1s': 1, '1.5s': 0 }),
    }),
    
    // Angle 270
    circle({
      x: kf({ '0s': 960, '1.5s': 960 }, { easing: 'outCubic' }),
      y: kf({ '0s': 540, '1.5s': -260 }, { easing: 'outCubic' }),
      r: kf({ '0s': 30, '1.5s': 10 }),
      fill: '#533483',
      opacity: kf({ '0s': 1, '1s': 1, '1.5s': 0 }),
    }),
    
    // Angle 315
    circle({
      x: kf({ '0s': 960, '1.5s': 1526 }, { easing: 'outCubic' }),
      y: kf({ '0s': 540, '1.5s': -26 }, { easing: 'outCubic' }),
      r: kf({ '0s': 30, '1.5s': 10 }),
      fill: '#f39c12',
      opacity: kf({ '0s': 1, '1s': 1, '1.5s': 0 }),
    }),
    
    // Contracting ring
    circle({
      x: 960,
      y: 540,
      r: kf({ '0s': 400, '1s': 100, '2.5s': 0 }, { easing: 'inCubic' }),
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: kf({ '0s': 2, '1s': 8, '2.5s': 20 }),
      opacity: kf({ '0s': 0.8, '2s': 0.8, '2.5s': 0 }),
    }),
    
    // "THE END" text
    text({
      x: 960,
      y: 540,
      value: 'THE END',
      size: kf({ '0s': 0, '0.8s': 80, '2s': 80, '2.5s': 0 }, { easing: 'outBack' }),
      fill: '#ffffff',
      align: 'center',
      opacity: kf({ '0s': 0, '0.5s': 1, '2s': 1, '2.5s': 0 }),
    }),
    
    // Bottom credit line
    text({
      x: 960,
      y: 700,
      value: 'Created with svideo',
      size: kf({ '0s': 0, '1s': 24, '2s': 24, '2.5s': 0 }),
      fill: '#888888',
      align: 'center',
      opacity: kf({ '0s': 0, '1s': 0.6, '2s': 0.6, '2.5s': 0 }),
    }),
  ],
});
