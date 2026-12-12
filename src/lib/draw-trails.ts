import { palettes, type TrailSettings } from './trails.ts';

// Work in the same landscape coordinates at every export resolution. Portrait
// compositions rotate the long axis instead of cropping away the folds.
export function drawTrails(context: CanvasRenderingContext2D, settings: TrailSettings) {
  const { width, height } = context.canvas;
  const { colors, background } = palettes[settings.palette];
  const phase = (settings.phase * Math.PI) / 180;
  const rise = settings.amplitude / 100;
  const spread = settings.spread / 100;
  context.save();
  if (height > width) {
    context.translate(0, height);
    context.rotate(-Math.PI / 2);
    context.scale(height / 1600, width / 900);
  } else {
    context.scale(width / 1600, height / 900);
  }
  context.fillStyle = background;
  context.fillRect(0, 0, 1600, 900);
  context.globalCompositeOperation = 'lighter';
  function light(x: number, y: number, radius: number, color: string, alpha: number) {
    const wash = context.createRadialGradient(x, y, 0, x, y, radius);
    wash.addColorStop(0, color);
    wash.addColorStop(1, 'transparent');
    context.fillStyle = wash;
    context.globalAlpha = alpha;
    context.fillRect(0, 0, 1600, 900);
  }
  light(500, 560 + 160 * Math.sin(phase), 700, colors[0], 0.48);
  light(1260, 380 + 175 * Math.cos(phase), 650, colors[3], 0.37);
  light(1560, 60, 500, colors[4], 0.18);

  // Keep each speck in place while the phase and the export resolution change.
  context.fillStyle = colors[2];
  for (let i = 1; i < 800; i++) {
    const x = ((((Math.sin(71 * i) * 4271) % 1) + 1) % 1) * 1600;
    const y = ((((Math.sin(53 * i) * 1363) % 1) + 1) % 1) * 900;
    context.globalAlpha = 0.07 + (i % 11) * 0.026;
    context.beginPath();
    context.arc(x, y, i % 37 === 0 ? 1.6 : 0.65, 0, 2 * Math.PI);
    context.fill();
  }

  // Adjacent cubic curves converge at different distances along each band.
  // Additive blending concentrates the light at these crossings.
  function ribbon(layer: number, stops: readonly string[]) {
    const gradient = context.createLinearGradient(0, 0, 1600, 0);
    for (const [index, color] of stops.entries())
      gradient.addColorStop(index / (stops.length - 1), color);
    context.strokeStyle = gradient;
    const angle = phase + layer * 2.1;
    const sweep = rise * Math.cos(angle);
    const drift = rise * Math.sin(angle);
    const center = 450 + 120 * layer;
    const start = center + drift * 420;
    const end = center - sweep * 530;
    const x = 835 + 230 * drift;
    const y = center - 245 * sweep;
    light(x, y, 285, stops[3], 0.16);
    for (let i = 0; i <= 168; i++) {
      const t = i / 168;
      const arc = Math.sin(t * Math.PI);
      const offset = (t - 0.5) * spread;
      const twist = arc * spread;
      const midX = x + offset * 230;
      const midY = y + offset * (205 - 340 * drift) + twist * 95;
      const slope = rise * (830 * Math.cos(angle + 0.5) + offset * 570);
      context.beginPath();
      context.moveTo(-80, start + offset * 740);
      context.bezierCurveTo(
        310,
        start + offset * 540 - 440 * drift,
        midX - 350,
        midY + slope,
        midX,
        midY,
      );
      context.bezierCurveTo(
        midX + 350,
        midY - slope,
        1310,
        end + offset * 770 + twist * 350,
        1680,
        end - offset * 370,
      );
      context.lineWidth = i % 9 === 0 ? 1.4 : 3.5;
      context.globalAlpha =
        Math.sqrt(spread / 0.7) *
        (layer === 0 ? 1 : 0.7) *
        (i % 9 === 0 ? 0.42 : 0.088 + 0.1 * arc ** 6);
      context.stroke();
    }
  }
  ribbon(-1, [colors[0], colors[1], colors[0], colors[3], colors[4]]);
  ribbon(1, [colors[3], colors[0], colors[1], colors[2], colors[1]]);
  ribbon(0, [colors[0], colors[3], colors[4], colors[5], colors[4]]);
  context.restore();
}
