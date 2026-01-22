// MerrSim Ad - Scene 5: Install eSIM (7.2-10.3s = 3.1s duration)
// QR card appears, scan effect, progress ring, "Connected"
import { comp, rect, text, circle, kf, expr } from '@svideo/core';

// Colors
const BG_DARK = '#0a0a12';
const CARD_BG = '#1a1a24';
const CARD_BORDER = '#2a2a3a';
const ACCENT_CYAN = '#00d4aa';
const TEXT_WHITE = '#ffffff';
const TEXT_GRAY = '#8a8a9a';
const QR_BG = '#ffffff';

export default comp({
  size: [1080, 1920],
  duration: 3.1,
  background: BG_DARK,
  
  nodes: [
    // === PHONE FRAME ===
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
      scale: kf({ '0s': 1, '3.1s': 1.03 }, { easing: 'inOutQuint' }), // subtle zoom in
    }),
    
    rect({
      x: 540,
      y: 960,
      w: 380,
      h: 800,
      rx: 42,
      fill: '#0d1520',
      anchor: 'center',
      scale: kf({ '0s': 1, '3.1s': 1.03 }, { easing: 'inOutQuint' }),
    }),
    
    // === HEADER ===
    text({
      x: 540,
      y: 640,
      value: 'Install eSIM',
      size: 24,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'center',
    }),
    
    // === QR CODE CARD (entrance from right) ===
    rect({
      x: kf({ '0s': 620, '0.333s': 540 }, { easing: 'outCubic' }), // X: +80 -> 0
      y: 850,
      w: 280,
      h: 280,
      rx: 20,
      fill: CARD_BG,
      stroke: CARD_BORDER,
      strokeWidth: 1,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.2s': 1 }),
    }),
    
    // QR code white background
    rect({
      x: kf({ '0s': 620, '0.333s': 540 }, { easing: 'outCubic' }),
      y: 850,
      w: 200,
      h: 200,
      rx: 8,
      fill: QR_BG,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.25s': 1 }),
    }),
    
    // QR code pattern (simplified grid)
    // Top-left position marker
    rect({
      x: kf({ '0s': 580, '0.333s': 500 }, { easing: 'outCubic' }),
      y: 810,
      w: 40,
      h: 40,
      fill: '#000000',
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    rect({
      x: kf({ '0s': 580, '0.333s': 500 }, { easing: 'outCubic' }),
      y: 810,
      w: 28,
      h: 28,
      fill: QR_BG,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    rect({
      x: kf({ '0s': 580, '0.333s': 500 }, { easing: 'outCubic' }),
      y: 810,
      w: 16,
      h: 16,
      fill: '#000000',
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    
    // Top-right position marker
    rect({
      x: kf({ '0s': 660, '0.333s': 580 }, { easing: 'outCubic' }),
      y: 810,
      w: 40,
      h: 40,
      fill: '#000000',
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    rect({
      x: kf({ '0s': 660, '0.333s': 580 }, { easing: 'outCubic' }),
      y: 810,
      w: 28,
      h: 28,
      fill: QR_BG,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    rect({
      x: kf({ '0s': 660, '0.333s': 580 }, { easing: 'outCubic' }),
      y: 810,
      w: 16,
      h: 16,
      fill: '#000000',
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    
    // Bottom-left position marker
    rect({
      x: kf({ '0s': 580, '0.333s': 500 }, { easing: 'outCubic' }),
      y: 890,
      w: 40,
      h: 40,
      fill: '#000000',
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    rect({
      x: kf({ '0s': 580, '0.333s': 500 }, { easing: 'outCubic' }),
      y: 890,
      w: 28,
      h: 28,
      fill: QR_BG,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    rect({
      x: kf({ '0s': 580, '0.333s': 500 }, { easing: 'outCubic' }),
      y: 890,
      w: 16,
      h: 16,
      fill: '#000000',
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    
    // Random QR data dots
    rect({ x: 540, y: 830, w: 10, h: 10, fill: '#000000', anchor: 'center', opacity: kf({ '0s': 0, '0.35s': 1 }) }),
    rect({ x: 560, y: 830, w: 10, h: 10, fill: '#000000', anchor: 'center', opacity: kf({ '0s': 0, '0.35s': 1 }) }),
    rect({ x: 540, y: 850, w: 10, h: 10, fill: '#000000', anchor: 'center', opacity: kf({ '0s': 0, '0.35s': 1 }) }),
    rect({ x: 520, y: 870, w: 10, h: 10, fill: '#000000', anchor: 'center', opacity: kf({ '0s': 0, '0.35s': 1 }) }),
    rect({ x: 560, y: 870, w: 10, h: 10, fill: '#000000', anchor: 'center', opacity: kf({ '0s': 0, '0.35s': 1 }) }),
    rect({ x: 580, y: 850, w: 10, h: 10, fill: '#000000', anchor: 'center', opacity: kf({ '0s': 0, '0.35s': 1 }) }),
    
    // === SCAN EFFECT (horizontal line travels down) ===
    rect({
      x: 540,
      y: kf({ '0.5s': 750, '0.9s': 950 }),
      w: 200,
      h: 3,
      fill: ACCENT_CYAN,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.5s': 0, '0.55s': 0.8, '0.85s': 0.8, '0.9s': 0 }),
    }),
    // Scan glow
    rect({
      x: 540,
      y: kf({ '0.5s': 750, '0.9s': 950 }),
      w: 200,
      h: 20,
      fill: ACCENT_CYAN,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.5s': 0, '0.55s': 0.15, '0.85s': 0.15, '0.9s': 0 }),
    }),
    
    // === PROGRESS SECTION ===
    // Progress ring background
    circle({
      x: 540,
      y: 1150,
      r: 50,
      fill: 'none',
      stroke: CARD_BORDER,
      strokeWidth: 6,
      opacity: kf({ '0s': 0, '1.0s': 0, '1.2s': 1 }),
    }),
    
    // Progress ring (animated) - simulated with arc
    circle({
      x: 540,
      y: 1150,
      r: 50,
      fill: 'none',
      stroke: ACCENT_CYAN,
      strokeWidth: 6,
      opacity: kf({ '0s': 0, '1.0s': 0, '1.2s': 1 }),
      // Progress simulation through rotation + partial stroke
      rotate: kf({ '1.2s': -90, '2.0s': 270 }, { easing: 'inOutCubic' }),
    }),
    
    // Status text: "Installing..." -> "Connected"
    text({
      x: 540,
      y: 1155,
      value: 'Installing...',
      size: 14,
      fill: TEXT_GRAY,
      align: 'center',
      opacity: kf({ '0s': 0, '1.1s': 0, '1.3s': 1, '2.0s': 1, '2.133s': 0 }),
    }),
    
    text({
      x: 540,
      y: kf({ '2.0s': 1161, '2.2s': 1155 }, { easing: 'outCubic' }), // 6px lift
      value: 'Connected',
      size: 16,
      fill: ACCENT_CYAN,
      fontWeight: 600,
      align: 'center',
      opacity: kf({ '0s': 0, '2.0s': 0, '2.133s': 1 }), // crossfade
    }),
    
    // Success checkmark in progress ring
    rect({
      x: 525,
      y: 1150,
      w: kf({ '0s': 0, '2.2s': 0, '2.4s': 18 }, { easing: 'outCubic' }),
      h: 4,
      fill: ACCENT_CYAN,
      rotate: 45,
      anchor: 'center',
    }),
    rect({
      x: 548,
      y: 1142,
      w: kf({ '0s': 0, '2.27s': 0, '2.5s': 30 }, { easing: 'outCubic' }),
      h: 4,
      fill: ACCENT_CYAN,
      rotate: -45,
      anchor: 'center',
    }),
    
    // === TRUST INSERT ===
    text({
      x: 540,
      y: 1280,
      value: 'Check device compatibility',
      size: 13,
      fill: TEXT_GRAY,
      align: 'center',
      opacity: kf({ '0s': 0, '2.5s': 0, '2.7s': 0.6 }),
    }),
    rect({
      x: 540,
      y: 1280,
      w: 195,
      h: 1,
      fill: TEXT_GRAY,
      anchor: 'center',
      opacity: kf({ '0s': 0, '2.5s': 0, '2.7s': 0.3 }),
    }),
    
    // === STATUS BAR showing connection starting ===
    // Signal bars starting to appear
    rect({
      x: 650,
      y: 615,
      w: 4,
      h: kf({ '0s': 6, '2.3s': 6, '2.5s': 10 }, { easing: 'outCubic' }),
      fill: kf({ '0s': TEXT_GRAY, '2.3s': TEXT_GRAY, '2.5s': ACCENT_CYAN }),
      opacity: kf({ '0s': 0.4, '2.3s': 0.4, '2.5s': 1 }),
    }),
    rect({
      x: 658,
      y: 612,
      w: 4,
      h: kf({ '0s': 9, '2.4s': 9, '2.6s': 14 }, { easing: 'outCubic' }),
      fill: kf({ '0s': TEXT_GRAY, '2.4s': TEXT_GRAY, '2.6s': ACCENT_CYAN }),
      opacity: kf({ '0s': 0.4, '2.4s': 0.4, '2.6s': 1 }),
    }),
    rect({
      x: 666,
      y: 609,
      w: 4,
      h: kf({ '0s': 12, '2.5s': 12, '2.7s': 17 }, { easing: 'outCubic' }),
      fill: kf({ '0s': TEXT_GRAY, '2.5s': TEXT_GRAY, '2.7s': ACCENT_CYAN }),
      opacity: kf({ '0s': 0.4, '2.5s': 0.4, '2.7s': 1 }),
    }),
    rect({
      x: 674,
      y: 606,
      w: 4,
      h: kf({ '0s': 15, '2.6s': 15, '2.8s': 20 }, { easing: 'outCubic' }),
      fill: kf({ '0s': TEXT_GRAY, '2.6s': TEXT_GRAY, '2.8s': ACCENT_CYAN }),
      opacity: kf({ '0s': 0.3, '2.6s': 0.3, '2.8s': 1 }),
    }),
  ],
});
