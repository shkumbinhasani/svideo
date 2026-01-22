// MerrSim Ad - Scene 7: End Card + CTA (12.9-15s = 2.1s duration)
// Logo, URL, 3 bullets, CTA button with shine
import { comp, rect, text, circle, kf, expr } from '@svideo/core';

// Colors
const BG_DARK = '#0a0a12';
const BG_GRADIENT = '#0a1628';
const ACCENT_CYAN = '#00d4aa';
const TEXT_WHITE = '#ffffff';
const TEXT_GRAY = '#a0a0b0';

export default comp({
  size: [1080, 1920],
  duration: 2.1,
  background: BG_DARK,
  
  nodes: [
    // === BACKGROUND GRADIENT ===
    rect({
      x: 540,
      y: 600,
      w: 1200,
      h: 1000,
      fill: BG_GRADIENT,
      opacity: 0.5,
      anchor: 'center',
    }),
    
    // Subtle accent glow
    circle({
      x: 540,
      y: 800,
      r: 400,
      fill: ACCENT_CYAN,
      opacity: 0.04,
    }),
    
    // === LOGO ===
    // "Merr" part
    text({
      x: 430,
      y: 750,
      value: 'Merr',
      size: kf({ '0s': 60, '0.333s': 65 }, { easing: 'outCubic' }), // scale 96->100
      fill: TEXT_WHITE,
      fontWeight: 800,
      align: 'left',
      opacity: kf({ '0s': 0, '0.2s': 1 }),
    }),
    
    // "Sim" part (cyan)
    text({
      x: 600,
      y: 750,
      value: 'Sim',
      size: kf({ '0s': 60, '0.333s': 65 }, { easing: 'outCubic' }),
      fill: ACCENT_CYAN,
      fontWeight: 800,
      align: 'left',
      opacity: kf({ '0s': 0, '0.25s': 1 }),
    }),
    
    // === URL ===
    text({
      x: 540,
      y: kf({ '0s': 826, '0.333s': 810 }, { easing: 'outCubic' }), // Y: +16 -> 0
      value: 'merrsim.com',
      size: 22,
      fill: TEXT_GRAY,
      fontWeight: 400,
      align: 'center',
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    
    // === 3 BULLETS (staggered) ===
    // Bullet 1
    circle({
      x: 310,
      y: 920,
      r: 4,
      fill: ACCENT_CYAN,
      opacity: kf({ '0s': 0, '0.4s': 0, '0.6s': 1 }), // stagger 4 frames = 0.133s
    }),
    text({
      x: 330,
      y: 925,
      value: '200+ countries',
      size: 18,
      fill: TEXT_WHITE,
      fontWeight: 500,
      align: 'left',
      opacity: kf({ '0s': 0, '0.4s': 0, '0.6s': 1 }),
    }),
    
    // Bullet 2
    circle({
      x: 310,
      y: 970,
      r: 4,
      fill: ACCENT_CYAN,
      opacity: kf({ '0s': 0, '0.533s': 0, '0.733s': 1 }),
    }),
    text({
      x: 330,
      y: 975,
      value: 'Instant activation',
      size: 18,
      fill: TEXT_WHITE,
      fontWeight: 500,
      align: 'left',
      opacity: kf({ '0s': 0, '0.533s': 0, '0.733s': 1 }),
    }),
    
    // Bullet 3
    circle({
      x: 310,
      y: 1020,
      r: 4,
      fill: ACCENT_CYAN,
      opacity: kf({ '0s': 0, '0.667s': 0, '0.867s': 1 }),
    }),
    text({
      x: 330,
      y: 1025,
      value: 'Travel-ready in minutes',
      size: 18,
      fill: TEXT_WHITE,
      fontWeight: 500,
      align: 'left',
      opacity: kf({ '0s': 0, '0.667s': 0, '0.867s': 1 }),
    }),
    
    // === CTA BUTTON ===
    rect({
      x: 540,
      y: 1150,
      w: 360,
      h: 64,
      rx: 32,
      fill: ACCENT_CYAN,
      anchor: 'center',
      opacity: kf({ '0s': 0, '0.8s': 0, '1.0s': 1 }),
    }),
    
    text({
      x: 540,
      y: 1155,
      value: 'Get Your Travel eSIM',
      size: 18,
      fill: BG_DARK,
      fontWeight: 700,
      align: 'center',
      opacity: kf({ '0s': 0, '0.85s': 0, '1.05s': 1 }),
    }),
    
    // === CTA SHINE EFFECT ===
    // Diagonal light sweep across button
    rect({
      x: kf({ '1.4s': 300, '1.933s': 780 }, { easing: 'linear' }), // 16 frames travel
      y: 1150,
      w: 80,
      h: 80,
      fill: TEXT_WHITE,
      rotate: 20,
      anchor: 'center',
      opacity: kf({ '0s': 0, '1.4s': 0, '1.5s': 0.35, '1.8s': 0.35, '1.933s': 0 }),
    }),
    
    // === BOTTOM TAGLINE ===
    text({
      x: 540,
      y: 1280,
      value: 'Stay connected worldwide',
      size: 16,
      fill: TEXT_GRAY,
      align: 'center',
      opacity: kf({ '0s': 0, '1.2s': 0, '1.4s': 0.7 }),
    }),
    
    // === DECORATIVE ELEMENTS ===
    // Floating dots
    circle({
      x: 180,
      y: 680,
      r: 4,
      fill: ACCENT_CYAN,
      opacity: kf({ '0s': 0, '0.5s': 0, '0.7s': 0.3 }),
    }),
    circle({
      x: 900,
      y: 720,
      r: 3,
      fill: ACCENT_CYAN,
      opacity: kf({ '0s': 0, '0.6s': 0, '0.8s': 0.25 }),
    }),
    circle({
      x: 200,
      y: 1100,
      r: 5,
      fill: TEXT_WHITE,
      opacity: kf({ '0s': 0, '0.7s': 0, '0.9s': 0.15 }),
    }),
    circle({
      x: 880,
      y: 1080,
      r: 4,
      fill: TEXT_WHITE,
      opacity: kf({ '0s': 0, '0.8s': 0, '1.0s': 0.12 }),
    }),
    
    // Subtle line accents
    rect({
      x: 540,
      y: 1350,
      w: kf({ '0s': 0, '1.5s': 0, '1.8s': 100 }, { easing: 'outCubic' }),
      h: 1,
      fill: ACCENT_CYAN,
      anchor: 'center',
      opacity: 0.3,
    }),
  ],
});
