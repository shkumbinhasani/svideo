// MerrSim Ad - Scene 3: Choose Destination UI (2.1-4.8s = 2.7s duration)
// Phone with app UI - search for Japan, map zoom, plan cards appear
import { comp, rect, text, circle, kf, expr } from '@svideo/core';

// Colors
const BG_DARK = '#0a0a12';
const CARD_BG = '#1a1a24';
const CARD_BORDER = '#2a2a3a';
const ACCENT_CYAN = '#00d4aa';
const TEXT_WHITE = '#ffffff';
const TEXT_GRAY = '#8a8a9a';
const TEXT_LIGHT = '#c0c0d0';
const MAP_BG = '#0d1520';
const MAP_LAND = '#1a2a3a';
const MAP_WATER = '#0a1828';

export default comp({
  size: [1080, 1920],
  duration: 2.7,
  background: BG_DARK,
  
  nodes: [
    // === PHONE FRAME ===
    // Phone entrance: Scale 92->100, Rotation -2->0 over 12 frames (0.4s)
    
    // Phone bezel
    rect({
      x: 540,
      y: 960,
      w: 400,
      h: 820,
      rx: 50,
      ry: 50,
      fill: '#1a1a24',
      stroke: '#3a3a4a',
      strokeWidth: 2,
      anchor: 'center',
      scale: kf({ '0s': 0.92, '0.4s': 1 }, { easing: 'outCubic' }),
      rotate: kf({ '0s': -2, '0.4s': 0 }, { easing: 'outCubic' }),
    }),
    
    // Phone screen
    rect({
      x: 540,
      y: 960,
      w: 380,
      h: 800,
      rx: 42,
      ry: 42,
      fill: MAP_BG,
      anchor: 'center',
      scale: kf({ '0s': 0.92, '0.4s': 1 }, { easing: 'outCubic' }),
      rotate: kf({ '0s': -2, '0.4s': 0 }, { easing: 'outCubic' }),
    }),
    
    // === APP HEADER ===
    text({
      x: 540,
      y: 620,
      value: 'Choose Destination',
      size: 22,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'center',
      opacity: kf({ '0s': 0, '0.3s': 0, '0.5s': 1 }),
      scale: kf({ '0s': 0.92, '0.4s': 1 }, { easing: 'outCubic' }),
    }),
    
    // === SEARCH BAR ===
    // Search bar background
    rect({
      x: 540,
      y: 680,
      w: 340,
      h: 48,
      rx: 24,
      fill: CARD_BG,
      stroke: CARD_BORDER,
      strokeWidth: 1,
      anchor: 'center',
      scale: kf({ '0s': 0.98, '0.5s': 0.98, '0.7s': 1 }, { easing: 'outCubic' }),
      opacity: kf({ '0s': 0, '0.4s': 0, '0.6s': 1 }),
    }),
    
    // Search icon
    circle({
      x: 400,
      y: 680,
      r: 8,
      fill: 'none',
      stroke: TEXT_GRAY,
      strokeWidth: 2,
      opacity: kf({ '0s': 0, '0.5s': 0, '0.7s': 1 }),
    }),
    
    // Search placeholder -> "Japan" typing animation
    // "Where are you going?" fades out as "Japan" types in
    text({
      x: 430,
      y: 685,
      value: 'Where are you going?',
      size: 15,
      fill: TEXT_GRAY,
      align: 'left',
      opacity: kf({ '0s': 0, '0.5s': 0, '0.7s': 0.6, '0.9s': 0.6, '1.1s': 0 }),
    }),
    
    // "J" appears
    text({
      x: 430,
      y: 685,
      value: 'J',
      size: 15,
      fill: TEXT_WHITE,
      fontWeight: 500,
      align: 'left',
      opacity: kf({ '0s': 0, '1.0s': 0, '1.1s': 1, '1.2s': 0 }),
    }),
    
    // "Ja" appears
    text({
      x: 430,
      y: 685,
      value: 'Ja',
      size: 15,
      fill: TEXT_WHITE,
      fontWeight: 500,
      align: 'left',
      opacity: kf({ '0s': 0, '1.2s': 0, '1.3s': 1, '1.4s': 0 }),
    }),
    
    // "Jap" appears
    text({
      x: 430,
      y: 685,
      value: 'Jap',
      size: 15,
      fill: TEXT_WHITE,
      fontWeight: 500,
      align: 'left',
      opacity: kf({ '0s': 0, '1.4s': 0, '1.5s': 1, '1.6s': 0 }),
    }),
    
    // "Japa" appears
    text({
      x: 430,
      y: 685,
      value: 'Japa',
      size: 15,
      fill: TEXT_WHITE,
      fontWeight: 500,
      align: 'left',
      opacity: kf({ '0s': 0, '1.6s': 0, '1.7s': 1, '1.8s': 0 }),
    }),
    
    // "Japan" final
    text({
      x: 430,
      y: 685,
      value: 'Japan',
      size: 15,
      fill: TEXT_WHITE,
      fontWeight: 500,
      align: 'left',
      opacity: kf({ '0s': 0, '1.8s': 0, '1.9s': 1 }),
    }),
    
    // Cursor blink
    rect({
      x: kf({ '0s': 430, '1.1s': 437, '1.3s': 444, '1.5s': 455, '1.7s': 467, '1.9s': 478 }),
      y: 678,
      w: 2,
      h: 16,
      fill: ACCENT_CYAN,
      opacity: expr`0.5 + 0.5 * sin(8 * pi * t)`, // blink ~4fps
    }),
    
    // === MAP AREA (zooms in) ===
    // Simplified map background - zooms from 100% to 180% over 2.8s
    rect({
      x: 540,
      y: 920,
      w: 360,
      h: 280,
      rx: 12,
      fill: MAP_WATER,
      anchor: 'center',
      scale: kf({ '0s': 1, '2.7s': 1.6 }, { easing: 'inOutQuint' }),
    }),
    
    // Japan landmass (simplified)
    rect({
      x: kf({ '0s': 560, '2.7s': 540 }, { easing: 'inOutQuint' }),
      y: kf({ '0s': 900, '2.7s': 920 }, { easing: 'inOutQuint' }),
      w: 60,
      h: 120,
      rx: 15,
      fill: MAP_LAND,
      anchor: 'center',
      scale: kf({ '0s': 1, '2.7s': 1.6 }, { easing: 'inOutQuint' }),
      rotate: 15,
    }),
    
    // Location pin on Japan
    circle({
      x: kf({ '0s': 560, '2.7s': 540 }, { easing: 'inOutQuint' }),
      y: kf({ '0s': 880, '2.7s': 900 }, { easing: 'inOutQuint' }),
      r: kf({ '0s': 0, '1.5s': 0, '1.8s': 12 }, { easing: 'outBack' }),
      fill: ACCENT_CYAN,
      opacity: kf({ '0s': 0, '1.5s': 0, '1.7s': 1 }),
    }),
    
    // Pin pulse ring
    circle({
      x: kf({ '0s': 560, '2.7s': 540 }, { easing: 'inOutQuint' }),
      y: kf({ '0s': 880, '2.7s': 900 }, { easing: 'inOutQuint' }),
      r: kf({ '1.8s': 12, '2.4s': 30 }),
      fill: 'none',
      stroke: ACCENT_CYAN,
      strokeWidth: 2,
      opacity: kf({ '0s': 0, '1.8s': 0.6, '2.4s': 0 }),
    }),
    
    // === PLAN CARDS (staggered entrance) ===
    // Card 1: 7-Day Plan
    rect({
      x: 540,
      y: kf({ '0s': 1210, '2.0s': 1210, '2.333s': 1150 }, { easing: 'outCubic' }), // Y: +60 -> 0
      w: 340,
      h: 80,
      rx: 16,
      fill: CARD_BG,
      stroke: ACCENT_CYAN,
      strokeWidth: 1.5,
      anchor: 'center',
      scale: kf({ '0s': 0.96, '2.0s': 0.96, '2.333s': 1 }, { easing: 'outCubic' }),
      opacity: kf({ '0s': 0, '2.0s': 0, '2.2s': 1 }),
    }),
    text({
      x: 400,
      y: kf({ '0s': 1200, '2.0s': 1200, '2.333s': 1140 }, { easing: 'outCubic' }),
      value: '7 Days • 5GB',
      size: 16,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'left',
      opacity: kf({ '0s': 0, '2.0s': 0, '2.25s': 1 }),
    }),
    text({
      x: 400,
      y: kf({ '0s': 1225, '2.0s': 1225, '2.333s': 1165 }, { easing: 'outCubic' }),
      value: 'Perfect for short trips',
      size: 13,
      fill: TEXT_GRAY,
      align: 'left',
      opacity: kf({ '0s': 0, '2.05s': 0, '2.3s': 1 }),
    }),
    text({
      x: 670,
      y: kf({ '0s': 1205, '2.0s': 1205, '2.333s': 1145 }, { easing: 'outCubic' }),
      value: '$9.99',
      size: 18,
      fill: ACCENT_CYAN,
      fontWeight: 700,
      align: 'right',
      opacity: kf({ '0s': 0, '2.05s': 0, '2.3s': 1 }),
    }),
    
    // Card 2: 14-Day Plan (staggered +4 frames = 0.133s)
    rect({
      x: 540,
      y: kf({ '0s': 1310, '2.133s': 1310, '2.467s': 1250 }, { easing: 'outCubic' }),
      w: 340,
      h: 80,
      rx: 16,
      fill: CARD_BG,
      stroke: CARD_BORDER,
      strokeWidth: 1,
      anchor: 'center',
      scale: kf({ '0s': 0.96, '2.133s': 0.96, '2.467s': 1 }, { easing: 'outCubic' }),
      opacity: kf({ '0s': 0, '2.133s': 0, '2.333s': 1 }),
    }),
    text({
      x: 400,
      y: kf({ '0s': 1300, '2.133s': 1300, '2.467s': 1240 }, { easing: 'outCubic' }),
      value: '14 Days • 10GB',
      size: 16,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'left',
      opacity: kf({ '0s': 0, '2.133s': 0, '2.38s': 1 }),
    }),
    text({
      x: 400,
      y: kf({ '0s': 1325, '2.133s': 1325, '2.467s': 1265 }, { easing: 'outCubic' }),
      value: 'Best for longer stays',
      size: 13,
      fill: TEXT_GRAY,
      align: 'left',
      opacity: kf({ '0s': 0, '2.18s': 0, '2.43s': 1 }),
    }),
    text({
      x: 670,
      y: kf({ '0s': 1305, '2.133s': 1305, '2.467s': 1245 }, { easing: 'outCubic' }),
      value: '$17.99',
      size: 18,
      fill: TEXT_LIGHT,
      fontWeight: 700,
      align: 'right',
      opacity: kf({ '0s': 0, '2.18s': 0, '2.43s': 1 }),
    }),
    
    // Card 3: 30-Day Plan (staggered +8 frames = 0.267s)
    rect({
      x: 540,
      y: kf({ '0s': 1410, '2.267s': 1410, '2.6s': 1350 }, { easing: 'outCubic' }),
      w: 340,
      h: 80,
      rx: 16,
      fill: CARD_BG,
      stroke: CARD_BORDER,
      strokeWidth: 1,
      anchor: 'center',
      scale: kf({ '0s': 0.96, '2.267s': 0.96, '2.6s': 1 }, { easing: 'outCubic' }),
      opacity: kf({ '0s': 0, '2.267s': 0, '2.467s': 1 }),
    }),
    text({
      x: 400,
      y: kf({ '0s': 1400, '2.267s': 1400, '2.6s': 1340 }, { easing: 'outCubic' }),
      value: '30 Days • Unlimited',
      size: 16,
      fill: TEXT_WHITE,
      fontWeight: 600,
      align: 'left',
      opacity: kf({ '0s': 0, '2.267s': 0, '2.51s': 1 }),
    }),
    text({
      x: 400,
      y: kf({ '0s': 1425, '2.267s': 1425, '2.6s': 1365 }, { easing: 'outCubic' }),
      value: 'Work & travel freedom',
      size: 13,
      fill: TEXT_GRAY,
      align: 'left',
      opacity: kf({ '0s': 0, '2.31s': 0, '2.56s': 1 }),
    }),
    text({
      x: 670,
      y: kf({ '0s': 1405, '2.267s': 1405, '2.6s': 1345 }, { easing: 'outCubic' }),
      value: '$29.99',
      size: 18,
      fill: TEXT_LIGHT,
      fontWeight: 700,
      align: 'right',
      opacity: kf({ '0s': 0, '2.31s': 0, '2.56s': 1 }),
    }),
  ],
});
