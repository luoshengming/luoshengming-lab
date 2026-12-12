import { describe, expect, it } from 'vitest';
import { byteSample, transformText } from './codec.ts';

describe('converting text without losing data', () => {
  it.each(['base64', 'base64url', 'url', 'hex', 'json'] as const)(
    'round-trips UTF-8, a BOM, whitespace, reserved characters and line breaks with %s',
    (format) => {
      const value = '\uFEFF  你好，Luo Lab 🌠 50% +/?="\n\t';
      expect(transformText(transformText(value, format, 'encode'), format, 'decode')).toBe(value);
    },
  );
  it('uses URL component semantics and preserves unescaped plus', () => {
    expect(transformText('x+y z', 'url', 'encode')).toBe('x%2By%20z');
    expect(transformText('x+y%20z', 'url', 'decode')).toBe('x+y z');
  });
  it('supports unpadded base64url, spaced hex and long inputs', () => {
    expect(transformText('🌠', 'base64url', 'encode')).toBe('8J-MoA');
    expect(transformText('e4 bD a0 e5 a5 BD', 'hex', 'decode')).toBe('你好');
    const input = '测'.repeat(50000);
    expect(transformText(transformText(input, 'base64', 'encode'), 'base64', 'decode')).toBe(input);
  });
  it.each([
    ['base64', '//8='],
    ['base64', 'AB=='],
    ['base64url', 'a***'],
    ['url', '%E4'],
    ['hex', '0f0'],
    ['hex', 'fe'],
    ['json', '123'],
  ] as const)('rejects malformed %s: %s', (format, value) => {
    expect(() => transformText(value, format, 'decode')).toThrow();
  });
  it('samples Unicode code points without splitting surrogate pairs', () => {
    expect(byteSample('A🌠B', 2)).toEqual([
      { char: 'A', bytes: '41' },
      { char: '🌠', bytes: 'F0 9F 8C A0' },
    ]);
  });
});
