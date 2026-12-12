import { describe, expect, it } from 'vitest';
import { defaults, focusAt, particleAt, presets, twist } from './particles.ts';

describe('particle fields', () => {
  it('constrains captured pointer and repeated keyboard input to the frame', () => {
    expect(focusAt(-0.5, 1.1)).toEqual({ x: 0, y: 1 });
    expect(focusAt(0.72, 0.38)).toEqual({ x: 0.72, y: 0.38 });
  });

  it('rotates around the chosen focus without collapsing the particle radius', () => {
    const focus = { x: 0.25, y: 0.4 };
    const middle = { x: 400, y: 400 };
    const point = { x: 500, y: 400 };
    expect(twist(middle, focus, 100)).toEqual(middle);
    expect(twist(point, focus, 0)).toEqual(point);
    const result = twist(point, focus, 100);
    expect(result.y).not.toBe(point.y);
    expect(Math.hypot(result.x - middle.x, result.y - middle.y)).toBeCloseTo(100);
  });

  it.each(presets)('$name has continuous paths and a reproducible first frame', ({ id }) => {
    const settings = { ...defaults, preset: id };
    const point = particleAt(settings, 0.35, 0.6, 0);
    expect(particleAt(settings, 0.35, 0.6, 0)).toEqual(point);
    expect(particleAt(settings, 0.35, 0.6, 0.5)).not.toEqual(point);
    const next = particleAt(settings, 0.3501, 0.6, 0);
    expect(Math.hypot(next.x - point.x, next.y - point.y)).toBeLessThan(2);
    for (let i = 0; i <= 100; i++) {
      const { x, y } = particleAt(settings, i / 100, i / 100, 123.4);
      expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
    }
  });
});
