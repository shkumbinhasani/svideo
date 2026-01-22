// MerrSim Ad - Scene 6: Signal Payoff (10.3-12.9s = 2.6s duration)
// Full signal bars, map route drawing, speed test numbers
import { comp, rect, text, circle, kf, expr } from '@svideo/core';

// Colors
const BG_DARK = '#0a0a12';
const CARD_BG = '#1a1a24';
const CARD_BORDER = '#2a2a3a';
const ACCENT_CYAN = '#00d4aa';
const TEXT_WHITE = '#ffffff';
const TEXT_GRAY = '#8a8a9a';
const MAP_BG = '#0d1520';
const MAP_LAND = '#1a2a3a';
const MAP_WATER = '#0a1828';

export default comp({
  size: [1080, 1920],
  duration: 2.6,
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
    }),
    
    rect({
      x: 540,
      y: 960,
      w: 380,
      h: 800,
      rx: 42,
      fill: MAP_BG,
      anchor: 'center',
    }),
    
    // === STATUS BAR - FULL SIGNAL ===
    // "5G" indicator
    text({
      x: 640,
      y: 618,
      value: '5G',
      size: 12,
      fill: ACCENT_CYAN,
      fontWeight: 700,
      align: 'right',
      opacity: kf({ '0s': 0, '0.2s': 1 }),
    }),
    
    // Signal bars (staggered animation)
    rect({
      x: 650,
      y: 615,
      w: 4,
      h: 10,
      fill: ACCENT_CYAN,
      scaleY: kf({ '0s': 0, '0.067s': 1 }, { easing: 'outCubic' }), // stagger 2 frames
    }),
    rect({
      x: 658,
      y: 612,
      w: 4,
      h: 14,
      fill: ACCENT_CYAN,
      scaleY: kf({ '0s': 0, '0.133s': 1 }, { easing: 'outCubic' }),
    }),
    rect({
      x: 666,
      y: 609,
      w: 4,
      h: 17,
      fill: ACCENT_CYAN,
      scaleY: kf({ '0s': 0, '0.2s': 1 }, { easing: 'outCubic' }),
    }),
    rect({
      x: 674,
      y: 606,
      w: 4,
      h: 20,
      fill: ACCENT_CYAN,
      scaleY: kf({ '0s': 0, '0.267s': 1 }, { easing: 'outCubic' }),
    }),
    
    // === MAP WITH ROUTE ===
    // Map background
    rect({
      x: 540,
      y: 820,
      w: 360,
      h: 300,
      rx: 16,
      fill: MAP_WATER,
      anchor: 'center',
    }),
    
    // Origin (home) marker
    circle({
      x: 420,
      y: 850,
      r: 10,
      fill: TEXT_WHITE,
      stroke: CARD_BORDER,
      strokeWidth: 2,
    }),
    text({
      x: 420,
      y: 885,
      value: 'Home',
      size: 11,
      fill: TEXT_GRAY,
      align: 'center',
    }),
    
    // Destination (Japan) marker
    circle({
      x: 660,
      y: 780,
      r: 12,
      fill: ACCENT_CYAN,
    }),
    text({
      x: 660,
      y: 815,
      value: 'Tokyo',
      size: 11,
      fill: TEXT_WHITE,
      fontWeight: 500,
      align: 'center',
    }),
    
    // Route line (dotted) - animated reveal
    // Simulating dotted line with multiple small circles
    circle({ x: 440, y: 845, r: 3, fill: ACCENT_CYAN, opacity: kf({ '0s': 0, '0.1s': 0, '0.2s': 0.8 }) }),
    circle({ x: 465, y: 838, r: 3, fill: ACCENT_CYAN, opacity: kf({ '0s': 0, '0.15s': 0, '0.25s': 0.8 }) }),
    circle({ x: 490, y: 830, r: 3, fill: ACCENT_CYAN, opacity: kf({ '0s': 0, '0.2s': 0, '0.3s': 0.8 }) }),
    circle({ x: 515, y: 822, r: 3, fill: ACCENT_CYAN, opacity: kf({ '0s': 0, '0.25s': 0, '0.35s': 0.8 }) }),
    circle({ x: 540, y: 814, r: 3, fill: ACCENT_CYAN, opacity: kf({ '0s': 0, '0.3s': 0, '0.4s': 0.8 }) }),
    circle({ x: 565, y: 806, r: 3, fill: ACCENT_CYAN, opacity: kf({ '0s': 0, '0.35s': 0, '0.45s': 0.8 }) }),
    circle({ x: 590, y: 798, r: 3, fill: ACCENT_CYAN, opacity: kf({ '0s': 0, '0.4s': 0, '0.5s': 0.8 }) }),
    circle({ x: 615, y: 790, r: 3, fill: ACCENT_CYAN, opacity: kf({ '0s': 0, '0.45s': 0, '0.55s': 0.8 }) }),
    circle({ x: 640, y: 783, r: 3, fill: ACCENT_CYAN, opacity: kf({ '0s': 0, '0.5s': 0, '0.6s': 0.8 }) }),
    
    // Route pulse animation (chasing dot)
    circle({
      x: kf({ '0.6s': 440, '1.2s': 660 }, { easing: 'inOutCubic' }),
      y: kf({ '0.6s': 845, '1.2s': 780 }, { easing: 'inOutCubic' }),
      r: 6,
      fill: TEXT_WHITE,
      opacity: kf({ '0s': 0, '0.6s': 0, '0.65s': 1, '1.15s': 1, '1.2s': 0 }),
    }),
    
    // === SPEED TEST / CONNECTION QUALITY ===
    rect({
      x: 540,
      y: 1080,
      w: 340,
      h: 120,
      rx: 16,
      fill: CARD_BG,
      stroke: CARD_BORDER,
      strokeWidth: 1,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.8s': 0, '1.0s': 1 }),
    }),
    
    text({
      x: 400,
      y: 1050,
      value: 'Download',
      size: 13,
      fill: TEXT_GRAY,
      align: 'left',
      opacity: kf({ '0s': 0, '0.9s': 0, '1.1s': 1 }),
    }),
    
    // Speed number with count-up effect
    text({
      x: 400,
      y: 1090,
      value: kf({ '1.0s': '0', '1.1s': '42', '1.2s': '87', '1.3s': '128', '1.4s': '156', '1.5s': '186', '1.667s': '215' }),
      size: 36,
      fill: TEXT_WHITE,
      fontWeight: 700,
      align: 'left',
      opacity: kf({ '0s': 0, '1.0s': 0, '1.1s': 1 }),
    }),
    text({
      x: 510,
      y: 1090,
      value: 'Mbps',
      size: 16,
      fill: TEXT_GRAY,
      align: 'left',
      opacity: kf({ '0s': 0, '1.1s': 0, '1.3s': 1 }),
    }),
    
    // Upload speed
    text({
      x: 600,
      y: 1050,
      value: 'Upload',
      size: 13,
      fill: TEXT_GRAY,
      align: 'left',
      opacity: kf({ '0s': 0, '1.0s': 0, '1.2s': 1 }),
    }),
    text({
      x: 600,
      y: 1090,
      value: kf({ '1.1s': '0', '1.2s': '18', '1.3s': '35', '1.4s': '52', '1.5s': '68', '1.667s': '78' }),
      size: 28,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'left',
      opacity: kf({ '0s': 0, '1.1s': 0, '1.2s': 1 }),
    }),
    text({
      x: 668,
      y: 1090,
      value: 'Mbps',
      size: 14,
      fill: TEXT_GRAY,
      align: 'left',
      opacity: kf({ '0s': 0, '1.2s': 0, '1.4s': 1 }),
    }),
    
    // Ping
    text({
      x: 540,
      y: 1125,
      value: 'Ping: 24ms',
      size: 13,
      fill: ACCENT_CYAN,
      align: 'center',
      opacity: kf({ '0s': 0, '1.5s': 0, '1.7s': 1 }),
    }),
    
    // === CLAIM TEXT ===
    text({
      x: 540,
      y: 1250,
      value: 'No physical SIM.',
      size: 22,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'center',
      opacity: kf({ '0s': 0, '1.8s': 0, '2.0s': 1 }),
    }),
    text({
      x: 540,
      y: 1290,
      value: 'No roaming fees.',
      size: 22,
      fill: ACCENT_CYAN,
      fontWeight: 600,
      align: 'center',
      opacity: kf({ '0s': 0, '2.0s': 0, '2.2s': 1 }),
    }),
    
    // Decorative line
    rect({
      x: 540,
      y: 1340,
      w: kf({ '0s': 0, '2.2s': 0, '2.5s': 200 }, { easing: 'outCubic' }),
      h: 2,
      fill: ACCENT_CYAN,
      anchor: 'center',
      opacity: 0.5,
    }),
  ],
});
