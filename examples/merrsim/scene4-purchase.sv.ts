// MerrSim Ad - Scene 4: Purchase + Instant Activation (4.8-7.2s = 2.4s duration)
// Tap "Buy", payment sheet, checkmark confirmation
import { comp, rect, text, circle, path, kf, expr } from '@svideo/core';

// Colors
const BG_DARK = '#0a0a12';
const CARD_BG = '#1a1a24';
const CARD_BORDER = '#2a2a3a';
const ACCENT_CYAN = '#00d4aa';
const TEXT_WHITE = '#ffffff';
const TEXT_GRAY = '#8a8a9a';
const SUCCESS_GREEN = '#00d4aa';

export default comp({
  size: [1080, 1920],
  duration: 2.4,
  background: BG_DARK,
  
  nodes: [
    // === PHONE FRAME (static) ===
    rect({
      x: 540,
      y: 960,
      w: 400,
      h: 820,
      rx: 50,
      fill: '#1a1a24',
      stroke: '#3a3a4a',
      strokeWidth: 2,
      anchor: 'center',
    }),
    
    rect({
      x: 540,
      y: 960,
      w: 380,
      h: 800,
      rx: 42,
      fill: '#0d1520',
      anchor: 'center',
    }),
    
    // === SELECTED PLAN CARD (at top) ===
    rect({
      x: 540,
      y: 680,
      w: 340,
      h: 100,
      rx: 16,
      fill: CARD_BG,
      stroke: ACCENT_CYAN,
      strokeWidth: 2,
      anchor: 'center',
    }),
    text({
      x: 400,
      y: 660,
      value: 'Japan • 7 Days • 5GB',
      size: 17,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'left',
    }),
    text({
      x: 400,
      y: 690,
      value: 'Instant eSIM delivery',
      size: 14,
      fill: TEXT_GRAY,
      align: 'left',
    }),
    text({
      x: 670,
      y: 675,
      value: '$9.99',
      size: 22,
      fill: ACCENT_CYAN,
      fontWeight: 700,
      align: 'right',
    }),
    
    // === BUY BUTTON ===
    rect({
      x: 540,
      y: 800,
      w: 340,
      h: 56,
      rx: 28,
      fill: ACCENT_CYAN,
      anchor: 'center',
      opacity: kf({ '0s': 1, '0.2s': 1, '0.4s': 0.7, '0.6s': 0 }), // fades out after tap
    }),
    text({
      x: 540,
      y: 805,
      value: 'Buy Now',
      size: 18,
      fill: '#0a0a12',
      fontWeight: 700,
      align: 'center',
      opacity: kf({ '0s': 1, '0.2s': 1, '0.4s': 0.7, '0.6s': 0 }),
    }),
    
    // === TAP RIPPLE EFFECT ===
    circle({
      x: 540,
      y: 800,
      r: kf({ '0s': 0, '0.1s': 0, '0.433s': 100 }, { easing: 'outCubic' }), // 0->180 over 10 frames
      fill: TEXT_WHITE,
      opacity: kf({ '0s': 0, '0.1s': 0.4, '0.433s': 0 }),
    }),
    
    // === PAYMENT SHEET (slides up) ===
    // Sheet background
    rect({
      x: 540,
      y: kf({ '0s': 1780, '0.3s': 1780, '0.767s': 1260 }, { easing: 'outCubic' }), // Y: +520 -> 0 over 14 frames
      w: 400,
      h: 600,
      rx: 30,
      fill: CARD_BG,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 0, '0.5s': 1 }),
    }),
    
    // Sheet handle
    rect({
      x: 540,
      y: kf({ '0s': 1500, '0.3s': 1500, '0.767s': 980 }, { easing: 'outCubic' }),
      w: 40,
      h: 5,
      rx: 2.5,
      fill: '#4a4a5a',
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.4s': 0, '0.6s': 1 }),
    }),
    
    // Payment title
    text({
      x: 540,
      y: kf({ '0s': 1560, '0.3s': 1560, '0.767s': 1040 }, { easing: 'outCubic' }),
      value: 'Confirm Payment',
      size: 22,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'center',
      opacity: kf({ '0s': 0, '0.45s': 0, '0.65s': 1 }),
    }),
    
    // Apple Pay button
    rect({
      x: 540,
      y: kf({ '0s': 1660, '0.3s': 1660, '0.767s': 1140 }, { easing: 'outCubic' }),
      w: 320,
      h: 54,
      rx: 12,
      fill: TEXT_WHITE,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.5s': 0, '0.7s': 1, '1.0s': 1, '1.2s': 0 }),
    }),
    text({
      x: 540,
      y: kf({ '0s': 1665, '0.3s': 1665, '0.767s': 1145 }, { easing: 'outCubic' }),
      value: ' Pay',
      size: 20,
      fill: '#000000',
      fontWeight: 600,
      align: 'center',
      opacity: kf({ '0s': 0, '0.55s': 0, '0.75s': 1, '1.0s': 1, '1.2s': 0 }),
    }),
    
    // Processing indicator (replaces Pay button)
    circle({
      x: 540,
      y: kf({ '0s': 1660, '0.3s': 1660, '0.767s': 1140 }, { easing: 'outCubic' }),
      r: 18,
      fill: 'none',
      stroke: ACCENT_CYAN,
      strokeWidth: 3,
      opacity: kf({ '0s': 0, '1.1s': 0, '1.2s': 1, '1.5s': 1, '1.6s': 0 }),
      rotate: expr`t * 360 * 2`, // spinning
    }),
    
    // === SUCCESS STATE ===
    // Green success circle background
    circle({
      x: 540,
      y: 1100,
      r: kf({ '0s': 0, '1.5s': 0, '1.833s': 70, '2.1s': 65 }, { easing: 'outBack' }), // overshoot: 0->112%->100%
      fill: SUCCESS_GREEN,
      opacity: kf({ '0s': 0, '1.5s': 0, '1.65s': 1 }),
    }),
    
    // Checkmark (simplified as V shape using path-like technique)
    // Left stroke of check
    rect({
      x: 510,
      y: 1100,
      w: kf({ '0s': 0, '1.7s': 0, '1.9s': 25 }, { easing: 'outCubic' }),
      h: 5,
      fill: BG_DARK,
      rotate: 45,
      anchor: 'center',
    }),
    // Right stroke of check (longer)
    rect({
      x: 545,
      y: 1090,
      w: kf({ '0s': 0, '1.77s': 0, '2.0s': 45 }, { easing: 'outCubic' }),
      h: 5,
      fill: BG_DARK,
      rotate: -45,
      anchor: 'center',
    }),
    
    // "Activated" text
    text({
      x: 540,
      y: 1200,
      value: 'Activated!',
      size: kf({ '0s': 0, '1.8s': 0, '2.1s': 28 }, { easing: 'outBack' }),
      fill: TEXT_WHITE,
      fontWeight: 700,
      align: 'center',
      opacity: kf({ '0s': 0, '1.85s': 0, '2.05s': 1 }),
    }),
    
    // "Ready to install" subtext
    text({
      x: 540,
      y: 1240,
      value: 'Ready to install on your device',
      size: 15,
      fill: TEXT_GRAY,
      align: 'center',
      opacity: kf({ '0s': 0, '1.95s': 0, '2.15s': 1 }),
    }),
    
    // === CLAIM TEXT ===
    text({
      x: 540,
      y: 1400,
      value: 'Instant activation.',
      size: 20,
      fill: ACCENT_CYAN,
      fontWeight: 600,
      align: 'center',
      opacity: kf({ '0s': 0, '2.1s': 0, '2.3s': 1 }),
    }),
  ],
});
