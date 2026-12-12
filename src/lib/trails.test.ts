import { describe, expect, it } from 'vitest';
import { defaults, formats, palettes, readRecipe, recipeHash, remix } from './trails.ts';

describe('light trail recipes', () => {
  it('preserves valid sizes, palettes, zero values and upper bounds', () => {
    for (const palette of Object.keys(palettes)) {
      for (const format of Object.keys(formats)) {
        const settings = readRecipe(
          `#v=1&format=${format}&palette=${palette}&phase=360&amplitude=0&spread=10`,
        );
        expect(settings).toEqual({ palette, format, phase: 360, amplitude: 0, spread: 10 });
        expect(readRecipe(recipeHash(settings))).toEqual(settings);
      }
    }
  });
  it('rejects untrusted or obsolete parameters instead of passing them to the renderer', () => {
    expect(
      readRecipe('#v=1&palette=constructor&format=__proto__&phase=361&amplitude=-1&spread=0'),
    ).toEqual(defaults);
    expect(readRecipe('#v=1&phase=NaN&amplitude=&spread=100.9')).toEqual(defaults);
    expect(readRecipe('#v=2&phase=180')).toEqual(defaults);
  });
  it('changes the composition without changing the chosen palette or output', () => {
    const next = remix(defaults);
    expect(next.phase).not.toBe(defaults.phase);
    expect(next.palette).toBe(defaults.palette);
    expect(next.format).toBe(defaults.format);
    expect(readRecipe(recipeHash(next))).toEqual(next);
  });
});
