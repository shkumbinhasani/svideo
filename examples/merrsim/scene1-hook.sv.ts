// MerrSim Ad - Scene 1: Hook "No Signal" (0-1.2s)
// Blurred airport background, phone UI showing "No Service" + roaming toast
import { comp, rect, text, circle, path, group, kf, expr } from '@svideo/core';

// Colors
const BG_DARK = '#0a0a12';
const BG_GRADIENT_TOP = '#1a1a2e';
const BG_GRADIENT_BOTTOM = '#0f0f1a';
const CARD_BG = '#1c1c28';
const CARD_BORDER = '#2a2a3a';
const TEXT_WHITE = '#ffffff';
const TEXT_GRAY = '#8a8a9a';
const ACCENT_CYAN = '#00d4aa';
const ERROR_RED = '#ff4757';
const WARNING_ORANGE = '#ffa502';

export default comp({
  size: [1080, 1920],
  duration: 1.2,
  background: BG_DARK,
  
  nodes: [
    // === BACKGROUND: Soft gradient with subtle push-in ===
    rect({
      x: 540,
      y: 960,
      w: kf({ '0s': 1080, '1.2s': 1123 }, { easing: 'inOutQuint' }), // 100% -> 104%
      h: kf({ '0s': 1920, '1.2s': 1997 }, { easing: 'inOutQuint' }),
      fill: BG_GRADIENT_TOP,
      anchor: 'center',
    }),
    
    // Gradient overlay (darker at bottom)
    rect({
      x: 540,
      y: 1440,
      w: 1200,
      h: 1200,
      fill: BG_GRADIENT_BOTTOM,
      opacity: 0.7,
      anchor: 'center',
    }),
    
    // Simulated blurred city lights (abstract circles)
    circle({
      x: 200,
      y: 400,
      r: 120,
      fill: '#2a3a5a',
      opacity: 0.3,
    }),
    circle({
      x: 850,
      y: 300,
      r: 80,
      fill: '#3a4a6a',
      opacity: 0.25,
    }),
    circle({
      x: 950,
      y: 600,
      r: 150,
      fill: '#1a2a4a',
      opacity: 0.2,
    }),
    circle({
      x: 150,
      y: 800,
      r: 100,
      fill: '#2a3a5a',
      opacity: 0.2,
    }),
    
    // === PHONE FRAME (centered, subtle) ===
    // Phone bezel
    rect({
      x: 540,
      y: 960,
      w: 380,
      h: 780,
      rx: 45,
      ry: 45,
      fill: '#1a1a24',
      stroke: '#2a2a3a',
      strokeWidth: 2,
      anchor: 'center',
    }),
    
    // Phone screen
    rect({
      x: 540,
      y: 960,
      w: 360,
      h: 760,
      rx: 38,
      ry: 38,
      fill: '#0d0d14',
      anchor: 'center',
    }),
    
    // === STATUS BAR ===
    // Time
    text({
      x: 400,
      y: 620,
      value: '9:41',
      size: 17,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'left',
    }),
    
    // "No Service" text with glitch effect
    text({
      x: 540,
      y: 620,
      value: 'No Service',
      size: 14,
      fill: ERROR_RED,
      fontWeight: 400,
      align: 'center',
      // Glitch jitter for first 6 frames (0.2s), then settle
      opacity: kf({ '0s': 0.7, '0.1s': 1, '0.13s': 0.5, '0.16s': 1, '0.2s': 1 }),
    }),
    
    // Battery icon (simplified)
    rect({
      x: 680,
      y: 615,
      w: 25,
      h: 12,
      rx: 3,
      fill: 'none',
      stroke: TEXT_WHITE,
      strokeWidth: 1.5,
    }),
    rect({
      x: 706,
      y: 618,
      w: 3,
      h: 6,
      fill: TEXT_WHITE,
      opacity: 0.5,
    }),
    // Battery level (low)
    rect({
      x: 683,
      y: 617,
      w: 8,
      h: 8,
      fill: ERROR_RED,
    }),
    
    // === MAIN CONTENT: Scary roaming message ===
    // Warning icon
    circle({
      x: 540,
      y: 850,
      r: kf({ '0s': 0, '0.3s': 45 }, { easing: 'outCubic' }),
      fill: 'none',
      stroke: WARNING_ORANGE,
      strokeWidth: 3,
      opacity: kf({ '0s': 0, '0.2s': 1 }),
    }),
    
    // Exclamation mark
    text({
      x: 540,
      y: 860,
      value: '!',
      size: kf({ '0s': 0, '0.35s': 48 }, { easing: 'outBack' }),
      fill: WARNING_ORANGE,
      fontWeight: 800,
      align: 'center',
      opacity: kf({ '0s': 0, '0.25s': 1 }),
    }),
    
    // Main warning text
    text({
      x: 540,
      y: 950,
      value: 'Cellular Data Off',
      size: kf({ '0s': 0, '0.4s': 28 }, { easing: 'outCubic' }),
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    
    text({
      x: 540,
      y: 990,
      value: 'You can turn on cellular data or',
      size: 15,
      fill: TEXT_GRAY,
      align: 'center',
      opacity: kf({ '0s': 0, '0.4s': 0, '0.6s': 1 }),
    }),
    text({
      x: 540,
      y: 1015,
      value: 'use Wi-Fi to access data.',
      size: 15,
      fill: TEXT_GRAY,
      align: 'center',
      opacity: kf({ '0s': 0, '0.45s': 0, '0.65s': 1 }),
    }),
    
    // === ROAMING TOAST (slides up from bottom) ===
    // Toast background
    rect({
      x: 540,
      y: kf({ '0s': 1460, '0.5s': 1460, '0.833s': 1320 }, { easing: 'outCubic' }), // +140 -> 0 over ~10 frames
      w: 340,
      h: 90,
      rx: 16,
      fill: '#2a1a1a',
      stroke: ERROR_RED,
      strokeWidth: 1,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.567s': 0, '0.767s': 1 }), // delayed 2 frames, fade over 6 frames
    }),
    
    // Toast icon (warning)
    circle({
      x: 400,
      y: kf({ '0s': 1460, '0.5s': 1460, '0.833s': 1320 }, { easing: 'outCubic' }),
      r: 16,
      fill: ERROR_RED,
      opacity: kf({ '0s': 0, '0.567s': 0, '0.767s': 1 }),
    }),
    text({
      x: 400,
      y: kf({ '0s': 1465, '0.5s': 1465, '0.833s': 1325 }, { easing: 'outCubic' }),
      value: '!',
      size: 18,
      fill: TEXT_WHITE,
      fontWeight: 800,
      align: 'center',
      opacity: kf({ '0s': 0, '0.567s': 0, '0.767s': 1 }),
    }),
    
    // Toast text
    text({
      x: 440,
      y: kf({ '0s': 1450, '0.5s': 1450, '0.833s': 1310 }, { easing: 'outCubic' }),
      value: 'Roaming Charges Active',
      size: 16,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'left',
      opacity: kf({ '0s': 0, '0.567s': 0, '0.767s': 1 }),
    }),
    text({
      x: 440,
      y: kf({ '0s': 1475, '0.5s': 1475, '0.833s': 1335 }, { easing: 'outCubic' }),
      value: '$12.99/MB data rate applies',
      size: 13,
      fill: ERROR_RED,
      align: 'left',
      opacity: kf({ '0s': 0, '0.6s': 0, '0.8s': 1 }),
    }),
    
    // === EXPOSURE FLICKER (stress effect) ===
    rect({
      x: 540,
      y: 960,
      w: 1100,
      h: 2000,
      fill: '#ffffff',
      anchor: 'center',
      opacity: kf({ 
        '0s': 0, 
        '0.1s': 0.08,  // flash
        '0.133s': 0,   // off
        '0.2s': 0.05,  // smaller flash
        '0.233s': 0,
        '1.2s': 0 
      }),
    }),
  ],
});
