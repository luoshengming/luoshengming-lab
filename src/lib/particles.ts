export const presets = [
  {
    id: 'spiral',
    name: '星涡',
    ink: ['#376bff', '#8e57ff', '#ff73d6', '#47e5ff', '#b39aff', '#e6fbff'],
  },
  {
    id: 'aurora',
    name: '极光',
    ink: ['#105ccf', '#10b8c4', '#9e79ff', '#72ffcf', '#57efef', '#bcfff4'],
  },
  {
    id: 'ember',
    name: '焰羽',
    ink: ['#b4266b', '#ff4424', '#fc6482', '#ff9f39', '#ffe07e', '#fff2bf'],
  },
] as const;

type Point = { x: number; y: number };
type Field = {
  preset: (typeof presets)[number]['id'];
  focus: Point;
  strength: number;
  trail: number;
  speed: number;
};

export const defaults: Field = {
  preset: 'spiral',
  focus: { x: 0.5, y: 0.5 },
  strength: 48,
  trail: 55,
  speed: 100,
};

export function focusAt(x: number, y: number): Point {
  return { x: Math.max(0, Math.min(x, 1)), y: Math.max(0, Math.min(y, 1)) };
}

// The field uses a 1600 × 1000 coordinate system, independent of display density.
export function twist(point: Point, focus: Point, strength: number): Point {
  const x = point.x - focus.x * 1600;
  const y = point.y - focus.y * 1000;
  const a = (strength * 0.04) / (1 + (x * x + y * y) / 45000);
  const s = Math.sin(a);
  const c = Math.cos(a) - 1;
  return { x: point.x + x * c - y * s, y: point.y + x * s + y * c };
}

export function particleAt(field: Field, t: number, seed: number, time: number): Point {
  const band = Math.floor(seed * 4);
  const offset = seed * 4 - band - 0.5;
  const phase = time * 0.24 + offset;
  let x: number;
  let y: number;
  if (field.preset === 'spiral') {
    const r = 60 + 1080 * (1 - t) ** 1.4;
    const a = (band * Math.PI) / 2 + 5.6 * t + phase + offset * Math.sin(10 * t + phase);
    const u = r * Math.cos(a);
    const v = r * 0.58 * Math.sin(a) + 60 * offset;
    x = 800 + u * 0.91 + v * 0.41;
    y = 500 - u * 0.41 + v * 0.91;
  } else if (field.preset === 'aurora') {
    x = t * 2000 - 200;
    const wave = 6 * t + 0.8 * phase;
    y = 500 + 235 * Math.sin(wave) + (105 + 95 * offset) * Math.cos(2 * wave + band) + 140 * offset;
  } else {
    const a = 3.3 * Math.PI * t + phase + band * 0.7;
    const r = (95 + 340 * t) * (0.9 + offset);
    x = 350 + 900 * t + r * Math.sin(a);
    y = 1170 - 1360 * t + 0.6 * r * Math.cos(a);
  }
  return twist({ x, y }, field.focus, field.strength);
}

// Stable samples keep a paused frame editable without replaying a simulation.
function fraction(value: number) {
  return value - Math.floor(value);
}

const particles = Array.from({ length: 3200 }, (_, i) => ({
  seed: ((i % 4) + fraction(Math.sin(i * 17) * 10325.42)) / 4,
  phase: fraction(i * 0.61803399),
  speed: 0.65 + fraction(i * 0.41421356),
}));
// Far layers first, then brighter foreground layers on the same four paths.
const layers = [0, 1, 1, 0, 3, 1, 3, 2, 4, 5, 3, 2];

type Ink = (typeof presets)[number]['ink'];

function drawGlows(ctx: CanvasRenderingContext2D, field: Field, ink: Ink) {
  for (let i = 0; i < 3; i++) {
    const x = [460, 1140, field.focus.x * 1600][i];
    const y = [650, 350, field.focus.y * 1000][i];
    const glow = ctx.createRadialGradient(x, y, 0, x, y, i === 2 ? 320 : 640);
    glow.addColorStop(0, `${ink[i]}45`);
    glow.addColorStop(1, `${ink[i]}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1600, 1000);
  }
}

function drawDust(ctx: CanvasRenderingContext2D, ink: Ink) {
  ctx.fillStyle = ink[5];
  ctx.globalAlpha = 0.58;
  for (const p of particles) {
    const size = p.speed ** 3 * 0.45;
    ctx.fillRect(1600 * p.phase, 1000 * p.seed, size, size);
  }
}

function drawParticleLayer(
  ctx: CanvasRenderingContext2D,
  field: Field,
  time: number,
  layer: number,
  color: number,
  count: number,
  ink: Ink,
) {
  const near = layer >= layers.length / 2;
  const size = near ? 3.5 : 1.8;
  ctx.fillStyle = ink[color];
  ctx.strokeStyle = ink[color];
  ctx.globalAlpha = near ? 0.97 : 0.64;
  ctx.lineWidth = near ? 1.65 : 1;
  const tails = new Path2D();
  for (let i = layer; i < count; i += layers.length) {
    const p = particles[i];
    const t = fraction(p.phase + time * 0.066 * p.speed);
    const length = (0.002 + field.trail * 0.00052) * p.speed;
    const head = particleAt(field, t, p.seed, time);
    ctx.fillRect(head.x - size / 2, head.y - size / 2, size, size);
    if (near) {
      ctx.globalAlpha = 0.12;
      ctx.fillRect(head.x - 4, head.y - 4, 8, 8);
      ctx.globalAlpha = 0.97;
    }
    tails.moveTo(head.x, head.y);
    for (let j = 1; j <= 4; j++) {
      const point = particleAt(field, Math.max(0, t - (j * length) / 4), p.seed, time);
      tails.lineTo(point.x, point.y);
    }
  }
  ctx.globalAlpha = near ? 0.52 : 0.73;
  ctx.stroke(tails);
}

export function drawParticles(ctx: CanvasRenderingContext2D, field: Field, time: number) {
  const { width, height } = ctx.canvas;
  const { ink } = presets.find(({ id }) => id === field.preset) ?? presets[0];
  ctx.setTransform(width / 1600, 0, 0, height / 1000, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#050519';
  ctx.fillRect(0, 0, 1600, 1000);

  ctx.globalCompositeOperation = 'lighter';
  drawGlows(ctx, field, ink);
  drawDust(ctx, ink);

  // Batch by colour and depth. Clip each tail at its birth to avoid a seam on wraparound.
  const count = width < 1200 ? 1500 : 2700;
  for (const [layer, color] of layers.entries()) {
    drawParticleLayer(ctx, field, time, layer, color, count, ink);
  }
}
