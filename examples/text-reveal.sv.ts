// ============================================================================
// Example 3: Text reveal with easing and opacity
// ============================================================================

import {
  comp,
  rect,
  text,
  group,
  kf,
  expr,
  clamp01,
  inOutCubic,
  outBack,
} from '@svideo/core';

// Helper to create staggered text reveals
const revealText = (
  value: string,
  x: number,
  y: number,
  size: number,
  delay: number,
  color: string = '#ffffff'
) => {
  return text({
    value,
    x,
    y,
    size,
    fill: color,
    fontFamily: 'SF Pro Display, system-ui, sans-serif',
    fontWeight: 700,
    align: 'center',
    // Fade in
    opacity: expr`clamp((t - ${delay}) / 0.3, 0, 1)`,
    // Slide up
    y: kf(
      { [`${delay}s`]: y + 50, [`${delay + 0.4}s`]: y },
      { easing: 'outBack' }
    ),
    // Scale bounce
    scale: expr`t < ${delay} ? 0 : lerp(0.8, 1.0, outBack(clamp((t - ${delay}) / 0.4, 0, 1)))`,
    anchor: 'center',
  });
};

export default comp({
  size: [1920, 1080],
  duration: 5,
  background: '#0a0a0a',
  
  nodes: [
    // Gradient background overlay
    rect({
      x: 0,
      y: 0,
      w: 1920,
      h: 1080,
      fill: 'url(#grad)',
      opacity: 0.3,
    }),
    
    // Main headline - staggered reveal
    revealText('Welcome', 960, 350, 120, 0.2),
    revealText('to the', 960, 480, 80, 0.5, '#888888'),
    revealText('Future', 960, 620, 140, 0.8),
    
    // Underline animation
    rect({
      x: kf({ '1.2s': 560, '1.6s': 560 }, { easing: 'inOutCubic' }),
      y: 700,
      w: kf({ '1.2s': 0, '1.6s': 800 }, { easing: 'inOutCubic' }),
      h: 4,
      fill: '#4a9eff',
      opacity: expr`clamp((t - 1.2) / 0.2, 0, 1)`,
    }),
    
    // Subtext
    text({
      value: 'Create stunning animations with code',
      x: 960,
      y: 800,
      size: 36,
      fill: '#666666',
      fontFamily: 'SF Pro Display, system-ui, sans-serif',
      align: 'center',
      opacity: expr`clamp((t - 1.8) / 0.4, 0, 1)`,
    }),
    
    // Animated particles (decorative)
    ...Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      const delay = 2 + i * 0.1;
      const radius = 400;
      const cx = 960;
      const cy = 540;
      
      return rect({
        x: expr`${cx} + ${radius} * cos(${angle} + t * 0.5) - 10`,
        y: expr`${cy} + ${radius} * sin(${angle} + t * 0.5) - 10`,
        w: 20,
        h: 20,
        fill: i % 2 === 0 ? '#4a9eff' : '#ff6b6b',
        rotate: expr`t * 180`,
        opacity: expr`clamp((t - ${delay}) / 0.3, 0, 0.6)`,
        anchor: 'center',
      });
    }),
    
    // Pulsing CTA
    rect({
      x: 760,
      y: kf({ '0s': 980, '2.5s': 900 }, { easing: 'outBack' }),
      w: 400,
      h: 70,
      fill: '#4a9eff',
      rx: 35,
      opacity: expr`clamp((t - 2.2) / 0.3, 0, 1)`,
      scale: expr`1 + 0.03 * sin(6 * pi * t)`,
      anchor: 'center',
    }),
    
    text({
      value: 'Get Started',
      x: 960,
      y: kf({ '0s': 1012, '2.5s': 942 }, { easing: 'outBack' }),
      size: 28,
      fill: '#ffffff',
      fontFamily: 'SF Pro Display, system-ui, sans-serif',
      fontWeight: 600,
      align: 'center',
      baseline: 'middle',
      opacity: expr`clamp((t - 2.3) / 0.3, 0, 1)`,
    }),
  ],
});
