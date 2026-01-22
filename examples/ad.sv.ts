// ============================================================================
// Example 2: Logo motion with keyframes and sin wobble
// This example matches the "golden user story" from the spec
// ============================================================================

import {
  comp,
  rect,
  svg,
  text,
  kf,
  expr,
  lerp,
  clamp01,
  outBack,
  PI,
} from '@svideo/core';

export default comp({
  size: [1080, 1920],
  duration: 6,
  background: '#000',
  
  nodes: [
    // Background
    rect({
      x: 0,
      y: 0,
      w: 1080,
      h: 1920,
      fill: '#000',
    }),
    
    // Animated logo
    svg({
      src: 'assets/logo.svg',
      x: kf(
        { '0s': 540, '1s': 540, '2s': 860, '3s': 540 },
        { easing: 'inOutCubic' }
      ),
      y: kf(
        { '0s': 960, '3s': 520 },
        { easing: 'inOutCubic' }
      ),
      rotate: expr`6 * sin(2 * pi * 1.2 * t)`,
      scale: expr`lerp(0.7, 1.0, outBack(clamp(t / 0.9, 0, 1)))`,
      opacity: expr`clamp(t / 0.2, 0, 1)`,
      anchor: 'center',
    }),
    
    // Title text
    text({
      value: 'Skip CAD.',
      x: 540,
      y: 1320,
      size: 92,
      fill: '#ffffff',
      fontFamily: 'SF Pro Display, system-ui, sans-serif',
      fontWeight: 700,
      align: 'center',
      opacity: expr`clamp((t - 0.4) / 0.25, 0, 1)`,
    }),
    
    // Subtitle
    text({
      value: 'Design faster with AI',
      x: 540,
      y: 1440,
      size: 48,
      fill: '#888888',
      fontFamily: 'SF Pro Display, system-ui, sans-serif',
      align: 'center',
      opacity: expr`clamp((t - 0.8) / 0.3, 0, 1)`,
    }),
    
    // CTA button background
    rect({
      x: 340,
      y: kf({ '0s': 1700, '1.5s': 1580 }, { easing: 'outBack' }),
      w: 400,
      h: 80,
      fill: '#4a9eff',
      rx: 40,
      opacity: expr`clamp((t - 1.2) / 0.3, 0, 1)`,
    }),
    
    // CTA text
    text({
      value: 'Try it free',
      x: 540,
      y: kf({ '0s': 1740, '1.5s': 1632 }, { easing: 'outBack' }),
      size: 32,
      fill: '#ffffff',
      fontFamily: 'SF Pro Display, system-ui, sans-serif',
      fontWeight: 600,
      align: 'center',
      baseline: 'middle',
      opacity: expr`clamp((t - 1.3) / 0.3, 0, 1)`,
    }),
  ],
});
