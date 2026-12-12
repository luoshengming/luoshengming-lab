import { describe, expect, it } from 'vitest';
import {
  accessibleInk,
  colorScale,
  contrast,
  cssVariables,
  formats,
  parseColor,
  type RGB,
} from './color.ts';

const white: RGB = [255, 255, 255];
const black: RGB = [0, 0, 0];

describe('opaque sRGB input', () => {
  it.each([
    ['  #aB8  ', [170, 187, 136]],
    ['abc123', [171, 193, 35]],
    ['RGB(255, 127.5, 0)', [255, 128, 0]],
    ['rgb(100% 50% 0%)', [255, 128, 0]],
    ['hsl(240, 100%, 50%)', [0, 0, 255]],
    ['hsl(-60deg 100% 50%)', [255, 0, 255]],
    ['hsl(480 100% 50%)', [0, 255, 0]],
    ['hsl(35 0% 50%)', [128, 128, 128]],
  ])('converts %s to byte channels', (source, expected) => {
    expect(parseColor(source)).toEqual(expected);
  });

  it.each([
    '',
    '#ab',
    '#abcd',
    '#11223388',
    'transparent',
    'rgb(256,0,0)',
    'rgb(1,,3)',
    'rgb(12 3, 45)',
    'rgb(100%, 4, 7)',
    'rgb(0 0 0 / 50%)',
    'rgb(0 0 Infinity)',
    'hsl(0 100% 101%)',
    'hsl(0 25 30)',
    'hsl(0 -1% 0%)',
    'rgb(1 2 3); color:red',
  ])('rejects %s without clipping or silently losing opacity', (source) => {
    expect(parseColor(source)).toBeNull();
  });

  it('round-trips every displayed format, including subtle tints and neutral colors', () => {
    expect(formats([255, 0, 0])).toEqual({
      hex: '#FF0000',
      rgb: 'rgb(255 0 0)',
      hsl: 'hsl(0 100% 50%)',
    });
    for (const r of [0, 1, 75, 254, 255]) {
      for (const g of [0, 1, 93, 254, 255]) {
        for (const b of [0, 1, 222, 254, 255]) {
          for (const value of Object.values(formats([r, g, b]))) {
            expect(parseColor(value)).toEqual([r, g, b]);
          }
        }
      }
    }
  });
});

describe('contrast and palette export', () => {
  it('uses relative luminance and never rounds a failed check up to a pass', () => {
    expect(contrast(black, white)).toBe(21);
    expect(contrast(black, black)).toBe(1);
    expect(contrast([255, 0, 0], white)).toBeCloseTo(3.99848, 5);
    const ink: RGB = [103, 123, 117];
    expect(contrast(ink, white)).toBeCloseTo(4.4999029, 6);
    expect(contrast(white, ink)).toBe(contrast(ink, white));
    expect(accessibleInk(ink, white)).not.toEqual(ink);
  });

  it('finds a readable foreground for dark, middle and light surfaces', () => {
    for (const surface of [black, [110, 122, 99] as const, white]) {
      const next = accessibleInk(surface, surface);
      expect(contrast(next, surface)).toBeGreaterThanOrEqual(4.5);
      expect(accessibleInk(next, surface)).toEqual(next);
    }
  });

  it('generates nine distinct steps even for pure black or white and exports the actual pair', () => {
    for (const ink of [black, white, [32, 51, 201] as const]) {
      const scale = colorScale(ink);
      expect(new Set(scale).size).toBe(9);
      const css = cssVariables(ink, white);
      expect(css).toContain(`--ink: ${formats(ink).hex};`);
      expect(css).toContain('--surface: #FFFFFF;');
      for (const [i, hex] of scale.entries()) {
        expect(parseColor(hex)).not.toBeNull();
        expect(css).toContain(`--tone-${(i + 1) * 100}: ${hex};`);
      }
    }
  });
});
