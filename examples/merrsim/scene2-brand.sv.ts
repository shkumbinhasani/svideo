// MerrSim Ad - Scene 2: Brand Snap (1.2-2.1s = 0.9s duration)
// Hard cut to clean gradient, MerrSim logo + tagline reveal
import { comp, rect, text, circle, kf, expr } from '@svideo/core';

// Colors
const BG_GRADIENT_TOP = '#0a1628';
const BG_GRADIENT_BOTTOM = '#0f0f1a';
const ACCENT_CYAN = '#00d4aa';
const TEXT_WHITE = '#ffffff';
const TEXT_GRAY = '#a0a0b0';

export default comp({
  size: [1080, 1920],
  duration: 0.9,
  background: BG_GRADIENT_TOP,
  
  nodes: [
    // === BACKGROUND: Clean gradient ===
    rect({
      x: 540,
      y: 1400,
      w: 1200,
      h: 1400,
      fill: BG_GRADIENT_BOTTOM,
      opacity: 0.6,
      anchor: 'center',
    }),
    
    // Subtle accent glow behind logo
    circle({
      x: 540,
      y: 900,
      r: kf({ '0s': 0, '0.4s': 300 }, { easing: 'outCubic' }),
      fill: ACCENT_CYAN,
      opacity: kf({ '0s': 0, '0.2s': 0.08, '0.9s': 0.05 }),
    }),
    
    // === LOGO: MerrSim wordmark ===
    // Logo reveal with mask wipe effect (simulated with opacity/position)
    
    // "Merr" part
    text({
      x: kf({ '0s': 400, '0.4s': 430 }, { easing: 'outCubic' }),
      y: 900,
      value: 'Merr',
      size: 72,
      fill: TEXT_WHITE,
      fontWeight: 800,
      align: 'left',
      opacity: kf({ '0s': 0, '0.1s': 0, '0.25s': 1 }),
    }),
    
    // "Sim" part (cyan accent)
    text({
      x: kf({ '0s': 570, '0.4s': 600 }, { easing: 'outCubic' }),
      y: 900,
      value: 'Sim',
      size: 72,
      fill: ACCENT_CYAN,
      fontWeight: 800,
      align: 'left',
      opacity: kf({ '0s': 0, '0.15s': 0, '0.35s': 1 }),
    }),
    
    // Light sweep effect across logo (additive glow)
    rect({
      x: kf({ '0s': 200, '0.6s': 900 }, { easing: 'linear' }), // travels across
      y: 900,
      w: 120,
      h: 100,
      fill: '#ffffff',
      opacity: kf({ '0s': 0, '0.2s': 0.25, '0.5s': 0.2, '0.6s': 0 }),
      anchor: 'center',
    }),
    
    // === TAGLINE ===
    text({
      x: 540,
      y: kf({ '0s': 1020, '0.333s': 1020, '0.667s': 1000 }, { easing: 'outCubic' }), // Y: +20 -> 0
      value: 'Stay connected worldwide.',
      size: 24,
      fill: TEXT_GRAY,
      fontWeight: 400,
      align: 'center',
      opacity: kf({ '0s': 0, '0.3s': 0, '0.567s': 1 }), // 8 frames fade
    }),
    
    // === DECORATIVE ELEMENTS ===
    // Small accent line under tagline
    rect({
      x: 540,
      y: 1060,
      w: kf({ '0s': 0, '0.5s': 0, '0.8s': 60 }, { easing: 'outCubic' }),
      h: 3,
      fill: ACCENT_CYAN,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.5s': 0, '0.7s': 0.8 }),
    }),
    
    // Floating dots (premium feel)
    circle({
      x: 180,
      y: 700,
      r: 4,
      fill: ACCENT_CYAN,
      opacity: kf({ '0s': 0, '0.4s': 0, '0.6s': 0.4 }),
    }),
    circle({
      x: 900,
      y: 750,
      r: 3,
      fill: ACCENT_CYAN,
      opacity: kf({ '0s': 0, '0.45s': 0, '0.65s': 0.3 }),
    }),
    circle({
      x: 250,
      y: 1150,
      r: 5,
      fill: TEXT_WHITE,
      opacity: kf({ '0s': 0, '0.5s': 0, '0.7s': 0.2 }),
    }),
    circle({
      x: 850,
      y: 1100,
      r: 4,
      fill: TEXT_WHITE,
      opacity: kf({ '0s': 0, '0.55s': 0, '0.75s': 0.15 }),
    }),
  ],
});
