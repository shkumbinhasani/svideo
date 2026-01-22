// Demo of new svideo features: gradients, shadows, blur, spring animations
import {
  comp,
  rect,
  circle,
  text,
  group,
  linearGradient,
  radialGradient,
  stop,
  spring,
  kf,
  t,
} from '../packages/svideo/src';

export default comp({
  size: [1280, 720],
  duration: 4,
  background: '#1a1a2e',
  nodes: [
    // Title with gradient
    text({
      value: 'New Features',
      x: 640,
      y: 80,
      size: 48,
      fill: '#fff',
      align: 'center',
      fontWeight: 700,
      opacity: kf({ '0s': 0, '0.5s': 1 }),
    }),

    // 1. Linear gradient rectangle
    rect({
      x: 100,
      y: 180,
      w: 200,
      h: 200,
      fill: linearGradient(135, [
        stop(0, '#667eea'),
        stop(1, '#764ba2'),
      ]),
      rx: 16,
      opacity: kf({ '0s': 0, '0.3s': 0, '0.8s': 1 }),
    }),
    text({
      value: 'Linear Gradient',
      x: 200,
      y: 420,
      size: 18,
      fill: '#888',
      align: 'center',
      opacity: kf({ '0s': 0, '0.8s': 0, '1.2s': 1 }),
    }),

    // 2. Radial gradient circle
    circle({
      x: 540,
      y: 280,
      r: 100,
      fill: radialGradient([
        stop(0, '#f093fb'),
        stop(0.5, '#f5576c'),
        stop(1, '#4facfe'),
      ]),
      opacity: kf({ '0s': 0, '0.5s': 0, '1s': 1 }),
    }),
    text({
      value: 'Radial Gradient',
      x: 540,
      y: 420,
      size: 18,
      fill: '#888',
      align: 'center',
      opacity: kf({ '0s': 0, '1s': 0, '1.4s': 1 }),
    }),

    // 3. Shadow effect
    rect({
      x: 780,
      y: 180,
      w: 200,
      h: 200,
      fill: '#fff',
      rx: 16,
      shadow: {
        color: 'rgba(102, 126, 234, 0.5)',
        offsetX: 0,
        offsetY: 12,
        blur: 24,
      },
      opacity: kf({ '0s': 0, '0.7s': 0, '1.2s': 1 }),
    }),
    text({
      value: 'Shadow Effect',
      x: 880,
      y: 420,
      size: 18,
      fill: '#888',
      align: 'center',
      opacity: kf({ '0s': 0, '1.2s': 0, '1.6s': 1 }),
    }),

    // 4. Blur effect
    rect({
      x: 1020,
      y: 180,
      w: 200,
      h: 200,
      fill: linearGradient(45, [
        stop(0, '#11998e'),
        stop(1, '#38ef7d'),
      ]),
      rx: 16,
      blur: 4,
      opacity: kf({ '0s': 0, '0.9s': 0, '1.4s': 1 }),
    }),
    text({
      value: 'Blur Effect',
      x: 1120,
      y: 420,
      size: 18,
      fill: '#888',
      align: 'center',
      opacity: kf({ '0s': 0, '1.4s': 0, '1.8s': 1 }),
    }),

    // 5. Spring animation - bouncing ball
    circle({
      x: 640,
      y: spring(600, 550, { stiffness: 300, damping: 10 }, 2),
      r: 40,
      fill: radialGradient([
        stop(0, '#fff'),
        stop(0.3, '#ffd93d'),
        stop(1, '#ff6b6b'),
      ]),
      shadow: {
        color: 'rgba(0, 0, 0, 0.3)',
        offsetY: 20,
        blur: 20,
      },
      opacity: kf({ '0s': 0, '1.5s': 0, '2s': 1 }),
    }),
    text({
      value: 'Spring Animation',
      x: 640,
      y: 650,
      size: 18,
      fill: '#888',
      align: 'center',
      opacity: kf({ '0s': 0, '2s': 0, '2.4s': 1 }),
    }),

    // Final message
    text({
      value: 'svideo - Video as Code',
      x: 640,
      y: 700,
      size: 24,
      fill: '#667eea',
      align: 'center',
      fontWeight: 600,
      opacity: kf({ '0s': 0, '3s': 0, '3.5s': 1 }),
    }),
  ],
});
