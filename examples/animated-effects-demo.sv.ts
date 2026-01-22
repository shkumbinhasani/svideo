// Demo of animated effects: growing blur, pulsing shadows, dynamic gradients
import {
  comp,
  rect,
  circle,
  text,
  linearGradient,
  radialGradient,
  stop,
  kf,
} from '../packages/svideo/src';

export default comp({
  size: [1280, 720],
  duration: 6,
  background: '#0f0f1a',
  nodes: [
    // Title
    text({
      value: 'Animated Effects',
      x: 640,
      y: 60,
      size: 42,
      fill: '#fff',
      align: 'center',
      fontWeight: 700,
      opacity: kf({ '0s': 0, '0.5s': 1 }),
    }),

    // 1. Growing blur effect
    rect({
      x: 100,
      y: 140,
      w: 220,
      h: 220,
      fill: linearGradient(135, [
        stop(0, '#667eea'),
        stop(1, '#764ba2'),
      ]),
      rx: 20,
      // Blur grows from 0 to 20 over time
      blur: kf({ '0s': 0, '3s': 20, '6s': 0 }, 'easeInOut'),
      opacity: kf({ '0s': 0, '0.3s': 1 }),
    }),
    text({
      value: 'Growing Blur',
      x: 210,
      y: 390,
      size: 16,
      fill: '#888',
      align: 'center',
    }),

    // 2. Pulsing shadow
    rect({
      x: 420,
      y: 140,
      w: 220,
      h: 220,
      fill: '#fff',
      rx: 20,
      // Shadow blur pulses
      shadowColor: 'rgba(102, 126, 234, 0.6)',
      shadowOffsetX: 0,
      shadowOffsetY: kf({ '0s': 5, '1.5s': 25, '3s': 5, '4.5s': 25, '6s': 5 }, 'easeInOut'),
      shadowBlur: kf({ '0s': 10, '1.5s': 40, '3s': 10, '4.5s': 40, '6s': 10 }, 'easeInOut'),
      opacity: kf({ '0s': 0, '0.5s': 1 }),
    }),
    text({
      value: 'Pulsing Shadow',
      x: 530,
      y: 390,
      size: 16,
      fill: '#888',
      align: 'center',
    }),

    // 3. Animated radial gradient circle with growing blur
    circle({
      x: 850,
      y: 250,
      r: 110,
      fill: radialGradient([
        stop(0, '#f093fb'),
        stop(0.5, '#f5576c'),
        stop(1, '#4facfe'),
      ]),
      // Blur oscillates
      blur: kf({ '0s': 0, '2s': 15, '4s': 0, '6s': 15 }, 'easeInOut'),
      opacity: kf({ '0s': 0, '0.7s': 1 }),
    }),
    text({
      value: 'Gradient + Blur',
      x: 850,
      y: 390,
      size: 16,
      fill: '#888',
      align: 'center',
    }),

    // 4. Scale animation with shadow
    rect({
      x: 1100,
      y: 250,
      w: 180,
      h: 180,
      fill: linearGradient(45, [
        stop(0, '#11998e'),
        stop(1, '#38ef7d'),
      ]),
      rx: 16,
      anchorX: 'center',
      anchorY: 'center',
      // Scale pulses
      scale: kf({ '0s': 0.8, '1s': 1.1, '2s': 0.9, '3s': 1.05, '4s': 0.95, '5s': 1, '6s': 0.8 }, 'easeInOut'),
      shadowColor: 'rgba(17, 153, 142, 0.4)',
      shadowOffsetY: 15,
      shadowBlur: kf({ '0s': 20, '1s': 35, '2s': 15, '3s': 30, '6s': 20 }, 'easeInOut'),
      opacity: kf({ '0s': 0, '0.9s': 1 }),
    }),
    text({
      value: 'Scale + Shadow',
      x: 1100,
      y: 390,
      size: 16,
      fill: '#888',
      align: 'center',
    }),

    // Bottom row: More complex effects

    // 5. Multiple overlapping blurred shapes
    circle({
      x: 200,
      y: 520,
      r: 60,
      fill: '#ff6b6b',
      blur: kf({ '0s': 2, '3s': 12, '6s': 2 }, 'easeInOut'),
      opacity: 0.7,
    }),
    circle({
      x: 250,
      y: 540,
      r: 60,
      fill: '#4ecdc4',
      blur: kf({ '0s': 12, '3s': 2, '6s': 12 }, 'easeInOut'),
      opacity: 0.7,
    }),
    circle({
      x: 225,
      y: 490,
      r: 60,
      fill: '#ffe66d',
      blur: kf({ '0s': 6, '1.5s': 2, '3s': 12, '4.5s': 2, '6s': 6 }, 'easeInOut'),
      opacity: 0.7,
    }),
    text({
      value: 'Layered Blur',
      x: 225,
      y: 620,
      size: 16,
      fill: '#888',
      align: 'center',
    }),

    // 6. Shadow that moves
    rect({
      x: 480,
      y: 460,
      w: 140,
      h: 140,
      fill: '#fff',
      rx: 12,
      shadowColor: 'rgba(0, 0, 0, 0.4)',
      shadowOffsetX: kf({ '0s': -15, '1.5s': 15, '3s': -15, '4.5s': 15, '6s': -15 }, 'easeInOut'),
      shadowOffsetY: kf({ '0s': 15, '1.5s': -5, '3s': 15, '4.5s': -5, '6s': 15 }, 'easeInOut'),
      shadowBlur: 20,
    }),
    text({
      value: 'Moving Shadow',
      x: 550,
      y: 620,
      size: 16,
      fill: '#888',
      align: 'center',
    }),

    // 7. Rotating element with blur trail effect
    circle({
      x: 750,
      y: 530,
      r: 50,
      fill: radialGradient([
        stop(0, '#fff'),
        stop(0.5, '#ffd93d'),
        stop(1, '#ff6b6b'),
      ]),
      rotate: kf({ '0s': 0, '6s': 360 }),
      // Blur creates motion trail effect
      blur: kf({ '0s': 0, '0.5s': 8, '1s': 0, '1.5s': 8, '2s': 0, '2.5s': 8, '3s': 0, '3.5s': 8, '4s': 0, '4.5s': 8, '5s': 0, '5.5s': 8, '6s': 0 }),
      shadowColor: 'rgba(255, 107, 107, 0.5)',
      shadowOffsetY: 10,
      shadowBlur: 15,
    }),
    text({
      value: 'Blur Pulse',
      x: 750,
      y: 620,
      size: 16,
      fill: '#888',
      align: 'center',
    }),

    // 8. Fade + blur combination
    rect({
      x: 920,
      y: 460,
      w: 160,
      h: 140,
      fill: linearGradient(90, [
        stop(0, '#a8edea'),
        stop(1, '#fed6e3'),
      ]),
      rx: 16,
      // Blur and opacity work together
      blur: kf({ '0s': 0, '3s': 25, '6s': 0 }, 'easeInOut'),
      opacity: kf({ '0s': 1, '3s': 0.4, '6s': 1 }, 'easeInOut'),
    }),
    text({
      value: 'Blur + Fade',
      x: 1000,
      y: 620,
      size: 16,
      fill: '#888',
      align: 'center',
    }),

    // 9. Intense glow effect
    circle({
      x: 1150,
      y: 530,
      r: 45,
      fill: '#667eea',
      blur: kf({ '0s': 15, '1s': 5, '2s': 20, '3s': 5, '4s': 25, '5s': 5, '6s': 15 }, 'easeInOut'),
      opacity: kf({ '0s': 0.8, '1s': 1, '2s': 0.6, '3s': 1, '4s': 0.5, '5s': 1, '6s': 0.8 }, 'easeInOut'),
    }),
    text({
      value: 'Glow Effect',
      x: 1150,
      y: 620,
      size: 16,
      fill: '#888',
      align: 'center',
    }),

    // Tagline
    text({
      value: 'svideo - Animated Effects Demo',
      x: 640,
      y: 690,
      size: 20,
      fill: '#667eea',
      align: 'center',
      fontWeight: 600,
      opacity: kf({ '0s': 0, '1s': 0, '1.5s': 1 }),
    }),
  ],
});
