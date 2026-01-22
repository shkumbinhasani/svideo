// svideo Marketing Video - Showcasing all features
import {
  comp,
  rect,
  circle,
  path,
  text,
  group,
  linearGradient,
  radialGradient,
  stop,
  kf,
  stagger,
} from '../packages/svideo/src';

const W = 1920;
const H = 1080;
const CENTER_X = W / 2;
const CENTER_Y = H / 2;

// Color palette
const colors = {
  bg: '#0a0a0f',
  primary: '#667eea',
  secondary: '#764ba2',
  accent: '#f093fb',
  white: '#ffffff',
  gray: '#888888',
  dark: '#1a1a2e',
};

export default comp({
  size: [W, H],
  duration: 32,
  background: colors.bg,
  nodes: [
    // ========================================================================
    // SCENE 1: INTRO - Logo reveal (0s - 4s)
    // ========================================================================
    
    // Background gradient circles
    circle({
      x: CENTER_X - 300,
      y: CENTER_Y,
      r: kf({ '0s': 0, '1s': 400 }, 'outCubic'),
      fill: radialGradient([
        stop(0, 'rgba(102, 126, 234, 0.3)'),
        stop(1, 'rgba(102, 126, 234, 0)'),
      ]),
      opacity: kf({ '0s': 0, '0.5s': 1, '3.5s': 1, '4s': 0 }),
    }),
    circle({
      x: CENTER_X + 300,
      y: CENTER_Y,
      r: kf({ '0.3s': 0, '1.3s': 350 }, 'outCubic'),
      fill: radialGradient([
        stop(0, 'rgba(118, 75, 162, 0.3)'),
        stop(1, 'rgba(118, 75, 162, 0)'),
      ]),
      opacity: kf({ '0s': 0, '0.8s': 1, '3.5s': 1, '4s': 0 }),
    }),
    
    // Main logo text
    text({
      value: 'svideo',
      x: CENTER_X,
      y: CENTER_Y - 40,
      size: 180,
      fill: colors.white,
      fontWeight: 800,
      align: 'center',
      baseline: 'middle',
      scale: kf({ '0s': 0, '0.8s': 1.05, '1s': 1 }, 'outBack'),
      opacity: kf({ '0s': 0, '0.5s': 1, '3.5s': 1, '4s': 0 }),
    }),
    
    // Tagline
    text({
      value: 'Video as Code',
      x: CENTER_X,
      y: kf({ '1.2s': CENTER_Y + 100, '1.8s': CENTER_Y + 80 }, 'outCubic'),
      size: 48,
      fill: colors.primary,
      fontWeight: 500,
      align: 'center',
      baseline: 'middle',
      opacity: kf({ '0s': 0, '1.2s': 0, '1.8s': 1, '3.5s': 1, '4s': 0 }),
    }),
    
    // Decorative code brackets
    text({
      value: '<',
      x: kf({ '0.6s': CENTER_X - 400, '1s': CENTER_X - 350 }, 'outCubic'),
      y: CENTER_Y - 40,
      size: 200,
      fill: colors.primary,
      fontWeight: 300,
      align: 'center',
      baseline: 'middle',
      opacity: kf({ '0s': 0, '0.6s': 0, '1s': 0.3, '3.5s': 0.3, '4s': 0 }),
    }),
    text({
      value: '/>',
      x: kf({ '0.6s': CENTER_X + 400, '1s': CENTER_X + 350 }, 'outCubic'),
      y: CENTER_Y - 40,
      size: 200,
      fill: colors.secondary,
      fontWeight: 300,
      align: 'center',
      baseline: 'middle',
      opacity: kf({ '0s': 0, '0.6s': 0, '1s': 0.3, '3.5s': 0.3, '4s': 0 }),
    }),

    // ========================================================================
    // SCENE 2: Feature 1 - Shapes & Gradients (4s - 8s)
    // ========================================================================
    
    // Section title
    text({
      value: 'Beautiful Shapes & Gradients',
      x: CENTER_X,
      y: 100,
      size: 56,
      fill: colors.white,
      fontWeight: 700,
      align: 'center',
      opacity: kf({ '3.5s': 0, '4.2s': 1, '7.5s': 1, '8s': 0 }),
    }),
    
    // Gradient rectangles
    rect({
      x: 200,
      y: 250,
      w: 280,
      h: 280,
      fill: linearGradient(135, [
        stop(0, '#667eea'),
        stop(1, '#764ba2'),
      ]),
      rx: 24,
      opacity: kf({ '4s': 0, '4.5s': 1, '7.5s': 1, '8s': 0 }),
      scale: kf({ '4s': 0.8, '4.5s': 1 }, 'outBack'),
      rotate: kf({ '4s': -10, '7s': 10 }, 'inOutCubic'),
    }),
    
    rect({
      x: 540,
      y: 250,
      w: 280,
      h: 280,
      fill: linearGradient(45, [
        stop(0, '#f093fb'),
        stop(0.5, '#f5576c'),
        stop(1, '#4facfe'),
      ]),
      rx: 24,
      opacity: kf({ '4.2s': 0, '4.7s': 1, '7.5s': 1, '8s': 0 }),
      scale: kf({ '4.2s': 0.8, '4.7s': 1 }, 'outBack'),
    }),
    
    // Radial gradient circle
    circle({
      x: 1020,
      y: 390,
      r: 140,
      fill: radialGradient([
        stop(0, '#fff'),
        stop(0.3, '#ffd93d'),
        stop(0.7, '#ff6b6b'),
        stop(1, '#c44569'),
      ]),
      opacity: kf({ '4.4s': 0, '4.9s': 1, '7.5s': 1, '8s': 0 }),
      scale: kf({ '4.4s': 0.8, '4.9s': 1 }, 'outBack'),
    }),
    
    // Rounded rectangle
    rect({
      x: 1230,
      y: 250,
      w: 280,
      h: 280,
      fill: linearGradient(180, [
        stop(0, '#11998e'),
        stop(1, '#38ef7d'),
      ]),
      rx: 60,
      opacity: kf({ '4.6s': 0, '5.1s': 1, '7.5s': 1, '8s': 0 }),
      scale: kf({ '4.6s': 0.8, '5.1s': 1 }, 'outBack'),
    }),
    
    // Code snippet hint
    text({
      value: 'rect({ fill: linearGradient(135, [...]) })',
      x: CENTER_X,
      y: 620,
      size: 28,
      fill: colors.gray,
      align: 'center',
      opacity: kf({ '5s': 0, '5.5s': 0.7, '7.5s': 0.7, '8s': 0 }),
    }),
    
    // Feature labels
    ...['Linear', 'Multi-stop', 'Radial', 'Rounded'].map((label, i) => 
      text({
        value: label,
        x: 340 + i * 340,
        y: 570,
        size: 24,
        fill: colors.white,
        align: 'center',
        opacity: kf({ [`${4.5 + i * 0.2}s`]: 0, [`${5 + i * 0.2}s`]: 1, '7.5s': 1, '8s': 0 }),
      })
    ),

    // ========================================================================
    // SCENE 3: Feature 2 - Keyframe Animation (8s - 12s)
    // ========================================================================
    
    // Section title
    text({
      value: 'Keyframe Animation',
      x: CENTER_X,
      y: 100,
      size: 56,
      fill: colors.white,
      fontWeight: 700,
      align: 'center',
      opacity: kf({ '7.5s': 0, '8.2s': 1, '11.5s': 1, '12s': 0 }),
    }),
    
    // Animated bouncing ball
    // The ball moves right while bouncing up and down
    // Physics: falling = accelerate (inQuad), rising = decelerate (outQuad)
    circle({
      x: kf({ '8.5s': 200, '11s': 1720 }, 'linear'),
      y: kf({ 
        // Bounce 1: fall down, then rise up
        '8.5s': 250,    // start high
        '9s': 500,      // hit bottom (falling with gravity)
        '9.4s': 280,    // rise up (decelerating)
        // Bounce 2
        '9.8s': 500,    // hit bottom
        '10.15s': 320,  // rise (less high each time)
        // Bounce 3
        '10.5s': 500,   // hit bottom
        '10.75s': 380,  // smaller bounce
        // Settle
        '11s': 500,     // rest at bottom
      }),
      r: 50,
      fill: colors.primary,
      opacity: kf({ '7.5s': 0, '8.3s': 1, '11.5s': 1, '12s': 0 }),
      // Squish effect when hitting the ground
      scaleX: kf({
        '8.95s': 1, '9s': 1.3, '9.1s': 1,      // squish on bounce 1
        '9.75s': 1, '9.8s': 1.25, '9.9s': 1,   // squish on bounce 2
        '10.45s': 1, '10.5s': 1.2, '10.6s': 1, // squish on bounce 3
      }),
      scaleY: kf({
        '8.95s': 1, '9s': 0.7, '9.1s': 1,      // squash on bounce 1
        '9.75s': 1, '9.8s': 0.75, '9.9s': 1,   // squash on bounce 2
        '10.45s': 1, '10.5s': 0.8, '10.6s': 1, // squash on bounce 3
      }),
    }),
    
    // Ground line
    rect({
      x: 150,
      y: 548,
      w: 1620,
      h: 4,
      fill: colors.gray,
      rx: 2,
      opacity: kf({ '8s': 0, '8.5s': 0.5, '11.5s': 0.5, '12s': 0 }),
    }),
    
    // Timeline visualization
    rect({
      x: 150,
      y: 700,
      w: 1620,
      h: 8,
      fill: colors.dark,
      rx: 4,
      opacity: kf({ '8s': 0, '8.5s': 1, '11.5s': 1, '12s': 0 }),
    }),
    
    // Playhead - synced with ball movement
    rect({
      x: kf({ '8.5s': 150, '11s': 1770 }, 'linear'),
      y: 690,
      w: 4,
      h: 28,
      fill: colors.accent,
      rx: 2,
      opacity: kf({ '8s': 0, '8.5s': 1, '11.5s': 1, '12s': 0 }),
    }),
    
    // Keyframe dots on timeline - show actual keyframe positions
    // Ball Y keyframes are at: 8.5, 9, 9.4, 9.8, 10.15, 10.5, 10.75, 11 (over 2.5s span)
    ...[8.5, 9, 9.4, 9.8, 10.15, 10.5, 10.75, 11].map((time, i) => {
      const progress = (time - 8.5) / 2.5; // 0 to 1 over the animation
      return circle({
        x: 150 + progress * 1620,
        y: 704,
        r: 8,
        fill: colors.white,
        opacity: kf({ [`${8.3 + i * 0.08}s`]: 0, [`${8.5 + i * 0.08}s`]: 1, '11.5s': 1, '12s': 0 }),
        scale: kf({ [`${8.3 + i * 0.08}s`]: 0, [`${8.5 + i * 0.08}s`]: 1 }, 'outBack'),
      });
    }),
    
    // Code hint
    text({
      value: "y: kf({ '0s': 250, '0.5s': 500, '0.9s': 280, ... })",
      x: CENTER_X,
      y: 800,
      size: 28,
      fill: colors.gray,
      align: 'center',
      opacity: kf({ '9s': 0, '9.5s': 0.7, '11.5s': 0.7, '12s': 0 }),
    }),

    // ========================================================================
    // SCENE 4: Feature 3 - Easings Demo (12s - 16s)
    // ========================================================================
    
    // Section title
    text({
      value: '30+ Easing Functions',
      x: CENTER_X,
      y: 100,
      size: 56,
      fill: colors.white,
      fontWeight: 700,
      align: 'center',
      opacity: kf({ '11.5s': 0, '12.2s': 1, '15.5s': 1, '16s': 0 }),
    }),
    
    // Easing demonstration circles - loop animation to show differences
    ...['linear', 'outCubic', 'outBack', 'outElastic', 'outBounce'].map((easing, i) => [
      // Circle - animate back and forth to show easing
      circle({
        x: kf({ 
          '12.5s': 250, 
          '13.5s': 1670,
          '14.5s': 250,
          '15.5s': 1670,
        }, easing as any),
        y: 250 + i * 140,
        r: 35,
        fill: [colors.primary, colors.secondary, colors.accent, '#ffd93d', '#38ef7d'][i],
        opacity: kf({ '12s': 0, '12.5s': 1, '15.5s': 1, '16s': 0 }),
      }),
      // Label
      text({
        value: easing,
        x: 120,
        y: 250 + i * 140,
        size: 22,
        fill: colors.white,
        align: 'right',
        baseline: 'middle',
        opacity: kf({ '12s': 0, '12.5s': 1, '15.5s': 1, '16s': 0 }),
      }),
      // Track line for visual reference
      rect({
        x: 250,
        y: 247 + i * 140,
        w: 1420,
        h: 6,
        fill: colors.dark,
        rx: 3,
        opacity: kf({ '12s': 0, '12.3s': 0.5, '15.5s': 0.5, '16s': 0 }),
      }),
    ]).flat(),
    
    // Code hint
    text({
      value: "kf({ '0s': 0, '2s': 100 }, 'outElastic')",
      x: CENTER_X,
      y: 920,
      size: 28,
      fill: colors.gray,
      align: 'center',
      opacity: kf({ '13s': 0, '13.5s': 0.7, '15.5s': 0.7, '16s': 0 }),
    }),

    // ========================================================================
    // SCENE 5: Feature 4 - Effects (16s - 20s)
    // ========================================================================
    
    // Section title
    text({
      value: 'Blur & Shadow Effects',
      x: CENTER_X,
      y: 100,
      size: 56,
      fill: colors.white,
      fontWeight: 700,
      align: 'center',
      opacity: kf({ '15.5s': 0, '16.2s': 1, '19.5s': 1, '20s': 0 }),
    }),
    
    // Blur demo
    rect({
      x: 200,
      y: 280,
      w: 300,
      h: 300,
      fill: linearGradient(135, [
        stop(0, '#667eea'),
        stop(1, '#764ba2'),
      ]),
      rx: 24,
      blur: kf({ '16s': 0, '18s': 25, '19.5s': 0 }, 'inOutCubic'),
      opacity: kf({ '15.5s': 0, '16.5s': 1, '19.5s': 1, '20s': 0 }),
    }),
    text({
      value: 'Animated Blur',
      x: 350,
      y: 640,
      size: 24,
      fill: colors.white,
      align: 'center',
      opacity: kf({ '16s': 0, '16.5s': 1, '19.5s': 1, '20s': 0 }),
    }),
    
    // Shadow demo
    rect({
      x: 600,
      y: 280,
      w: 300,
      h: 300,
      fill: '#ffffff',
      rx: 24,
      shadowColor: 'rgba(102, 126, 234, 0.6)',
      shadowOffsetX: kf({ '16s': -20, '18s': 20, '19.5s': -20 }, 'inOutCubic'),
      shadowOffsetY: kf({ '16s': 10, '17s': 30, '18s': 10, '19s': 30, '19.5s': 10 }, 'inOutCubic'),
      shadowBlur: kf({ '16s': 20, '17.5s': 50, '19s': 20 }, 'inOutCubic'),
      opacity: kf({ '15.5s': 0, '16.7s': 1, '19.5s': 1, '20s': 0 }),
    }),
    text({
      value: 'Moving Shadow',
      x: 750,
      y: 640,
      size: 24,
      fill: colors.white,
      align: 'center',
      opacity: kf({ '16.2s': 0, '16.7s': 1, '19.5s': 1, '20s': 0 }),
    }),
    
    // Combined effects
    circle({
      x: 1150,
      y: 430,
      r: 120,
      fill: radialGradient([
        stop(0, '#fff'),
        stop(0.5, '#f093fb'),
        stop(1, '#667eea'),
      ]),
      blur: kf({ '16s': 0, '17s': 10, '18s': 0, '19s': 15, '19.5s': 0 }, 'inOutCubic'),
      shadowColor: 'rgba(240, 147, 251, 0.5)',
      shadowOffsetY: 20,
      shadowBlur: kf({ '16s': 30, '18s': 60, '19.5s': 30 }, 'inOutCubic'),
      opacity: kf({ '15.5s': 0, '16.9s': 1, '19.5s': 1, '20s': 0 }),
      scale: kf({ '16.5s': 0.8, '17s': 1, '18s': 1.1, '19s': 1 }, 'inOutCubic'),
    }),
    text({
      value: 'Combined Effects',
      x: 1150,
      y: 640,
      size: 24,
      fill: colors.white,
      align: 'center',
      opacity: kf({ '16.4s': 0, '16.9s': 1, '19.5s': 1, '20s': 0 }),
    }),
    
    // Glow effect
    circle({
      x: 1550,
      y: 430,
      r: 80,
      fill: colors.primary,
      blur: kf({ '16s': 20, '17s': 5, '18s': 30, '19s': 5, '19.5s': 20 }, 'inOutCubic'),
      opacity: kf({ '15.5s': 0, '17.1s': 0.9, '19.5s': 0.9, '20s': 0 }),
    }),
    text({
      value: 'Glow Effect',
      x: 1550,
      y: 640,
      size: 24,
      fill: colors.white,
      align: 'center',
      opacity: kf({ '16.6s': 0, '17.1s': 1, '19.5s': 1, '20s': 0 }),
    }),

    // ========================================================================
    // SCENE 6: Feature 5 - Stagger Animations (20s - 24s)
    // ========================================================================
    
    // Section title
    text({
      value: 'Stagger Animations',
      x: CENTER_X,
      y: 100,
      size: 56,
      fill: colors.white,
      fontWeight: 700,
      align: 'center',
      opacity: kf({ '19.5s': 0, '20.2s': 1, '23.5s': 1, '24s': 0 }),
    }),
    
    // Staggered cards
    ...Array.from({ length: 6 }, (_, i) =>
      rect({
        x: 180 + i * 260,
        y: stagger(i, { '0s': 400, '0.4s': 280 }, { delay: '0.12s', startDelay: '20.3s', easing: 'outBack' }),
        w: 220,
        h: 320,
        fill: linearGradient(180, [
          stop(0, i % 2 === 0 ? colors.primary : colors.secondary),
          stop(1, i % 2 === 0 ? colors.secondary : colors.accent),
        ]),
        rx: 16,
        opacity: stagger(i, { '0s': 0, '0.3s': 1 }, { delay: '0.12s', startDelay: '20.3s' }),
        scale: stagger(i, { '0s': 0.8, '0.4s': 1 }, { delay: '0.12s', startDelay: '20.3s', easing: 'outBack' }),
      })
    ),
    
    // Card icons (circles inside cards)
    ...Array.from({ length: 6 }, (_, i) =>
      circle({
        x: 290 + i * 260,
        y: 380,
        r: 40,
        fill: 'rgba(255,255,255,0.2)',
        opacity: stagger(i, { '0s': 0, '0.2s': 1 }, { delay: '0.12s', startDelay: '20.7s' }),
        scale: stagger(i, { '0s': 0, '0.3s': 1 }, { delay: '0.12s', startDelay: '20.7s', easing: 'outBack' }),
      })
    ),
    
    // Staggered text labels
    ...['Create', 'Animate', 'Export', 'Share', 'Scale', 'Enjoy'].map((label, i) =>
      text({
        value: label,
        x: 290 + i * 260,
        y: 500,
        size: 24,
        fill: colors.white,
        fontWeight: 600,
        align: 'center',
        opacity: stagger(i, { '0s': 0, '0.2s': 1 }, { delay: '0.12s', startDelay: '21s' }),
      })
    ),
    
    // Code hint
    text({
      value: "stagger(i, { '0s': 0, '0.3s': 1 }, { delay: '0.1s' })",
      x: CENTER_X,
      y: 750,
      size: 28,
      fill: colors.gray,
      align: 'center',
      opacity: kf({ '21.5s': 0, '22s': 0.7, '23.5s': 0.7, '24s': 0 }),
    }),

    // ========================================================================
    // SCENE 7: CTA (24s - 28s)
    // ========================================================================
    
    // Background accent
    circle({
      x: CENTER_X,
      y: CENTER_Y,
      r: kf({ '24s': 0, '25s': 600 }, 'outCubic'),
      fill: radialGradient([
        stop(0, 'rgba(102, 126, 234, 0.2)'),
        stop(1, 'rgba(102, 126, 234, 0)'),
      ]),
      opacity: kf({ '24s': 0, '24.5s': 1, '27.5s': 1, '28s': 0 }),
    }),
    
    // Main CTA text
    text({
      value: 'Create Videos with TypeScript',
      x: CENTER_X,
      y: CENTER_Y - 100,
      size: 72,
      fill: colors.white,
      fontWeight: 800,
      align: 'center',
      baseline: 'middle',
      opacity: kf({ '24s': 0, '24.8s': 1, '27.5s': 1, '28s': 0 }),
      scale: kf({ '24s': 0.9, '24.8s': 1 }, 'outCubic'),
    }),
    
    // Subtext
    text({
      value: 'No timeline. No drag & drop. Just code.',
      x: CENTER_X,
      y: CENTER_Y,
      size: 36,
      fill: colors.gray,
      align: 'center',
      baseline: 'middle',
      opacity: kf({ '24.5s': 0, '25.2s': 1, '27.5s': 1, '28s': 0 }),
    }),
    
    // CTA Button
    rect({
      x: CENTER_X - 160,
      y: CENTER_Y + 80,
      w: 320,
      h: 70,
      fill: linearGradient(90, [
        stop(0, colors.primary),
        stop(1, colors.secondary),
      ]),
      rx: 35,
      opacity: kf({ '25s': 0, '25.5s': 1, '27.5s': 1, '28s': 0 }),
      scale: kf({ '25s': 0.9, '25.5s': 1 }, 'outBack'),
    }),
    text({
      value: 'Get Started',
      x: CENTER_X,
      y: CENTER_Y + 115,
      size: 28,
      fill: colors.white,
      fontWeight: 700,
      align: 'center',
      baseline: 'middle',
      opacity: kf({ '25.2s': 0, '25.7s': 1, '27.5s': 1, '28s': 0 }),
    }),
    
    // Feature bullets
    ...['Type-safe', 'Version Control', 'Programmatic', 'Fast Rendering'].map((feature, i) =>
      group({
        opacity: kf({ [`${25.5 + i * 0.15}s`]: 0, [`${26 + i * 0.15}s`]: 1, '27.5s': 1, '28s': 0 }),
        children: [
          circle({
            x: CENTER_X - 300 + i * 200,
            y: CENTER_Y + 220,
            r: 6,
            fill: colors.accent,
          }),
          text({
            value: feature,
            x: CENTER_X - 300 + i * 200,
            y: CENTER_Y + 260,
            size: 18,
            fill: colors.white,
            align: 'center',
          }),
        ],
      })
    ),

    // ========================================================================
    // SCENE 8: OUTRO (28s - 32s)
    // ========================================================================
    
    // Final logo
    text({
      value: 'svideo',
      x: CENTER_X,
      y: CENTER_Y - 20,
      size: 140,
      fill: colors.white,
      fontWeight: 800,
      align: 'center',
      baseline: 'middle',
      opacity: kf({ '28s': 0, '28.5s': 1, '31.5s': 1, '32s': 0.8 }),
      scale: kf({ '28s': 0.9, '28.5s': 1 }, 'outBack'),
    }),
    
    // URL
    text({
      value: 'github.com/example/svideo',
      x: CENTER_X,
      y: CENTER_Y + 80,
      size: 32,
      fill: colors.primary,
      align: 'center',
      baseline: 'middle',
      opacity: kf({ '28.5s': 0, '29s': 1, '31.5s': 1, '32s': 0.8 }),
    }),
    
    // Decorative elements
    ...Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const radius = 350;
      return circle({
        x: CENTER_X + Math.cos(angle) * radius,
        y: CENTER_Y + Math.sin(angle) * radius,
        r: 8,
        fill: i % 3 === 0 ? colors.primary : i % 3 === 1 ? colors.secondary : colors.accent,
        opacity: kf({ [`${28.5 + i * 0.05}s`]: 0, [`${29 + i * 0.05}s`]: 0.6, '31.5s': 0.6, '32s': 0 }),
        scale: kf({ [`${28.5 + i * 0.05}s`]: 0, [`${29 + i * 0.05}s`]: 1 }, 'outBack'),
      });
    }),
  ],
});
