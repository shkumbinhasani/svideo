// Scene 1: Intro - Title reveal
import { comp, rect, text, circle, kf } from '@svideo/core';

export default comp({
  size: [1920, 1080],
  duration: 2,
  background: '#1a1a2e',
  
  nodes: [
    // Background circle expanding
    circle({
      x: 960,
      y: 540,
      r: kf({ '0s': 0, '1s': 600 }, { easing: 'outCubic' }),
      fill: '#16213e',
      opacity: 0.5,
    }),
    
    // Title text
    text({
      x: 960,
      y: 540,
      value: 'SCENE ONE',
      size: kf({ '0s': 0, '0.5s': 120, '2s': 120 }, { easing: 'outBack' }),
      fill: '#ffffff',
      align: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1, '1.7s': 1, '2s': 0 }),
    }),
    
    // Decorative line
    rect({
      x: kf({ '0s': -400, '0.5s': 480 }, { easing: 'outCubic' }),
      y: 620,
      w: kf({ '0s': 0, '0.5s': 960 }, { easing: 'outCubic' }),
      h: 4,
      fill: '#e94560',
      anchor: 'center',
    }),
  ],
});
