import { describe, expect, it } from 'vitest';
import { analyzeRegex, type RegexInput, regexLimits } from './regex.ts';

const draft: RegexInput = {
  pattern: '(?<key>[a-z]+)(?:=(\\d+))?',
  flags: 'gi',
  input: '🍋 Size=12 color',
  replacement: '$<key>[$2]',
};

describe('local JavaScript regex evaluation', () => {
  it('reports UTF-16 offsets for matches and both kinds of captures, including unmatched groups', () => {
    const result = analyzeRegex(draft);
    expect(result.matches).toHaveLength(2);
    expect(result.matches[0]).toMatchObject({ start: 3, end: 10 });
    expect(result.matches[0].groups).toContainEqual({ label: '$<key>', range: [3, 7] });
    expect(result.matches[0].groups).toContainEqual({ label: '$2', range: [8, 10] });
    expect(result.matches[1].groups).toContainEqual({ label: '$2', range: undefined });
    expect(result.preview).toBe('🍋 Size[12] color[]');
  });

  it('uses one match without g and preserves native replacement tokens', () => {
    const replacement = "$$ $& $1 $` $'";
    const result = analyzeRegex({ ...draft, flags: 'i', replacement });
    expect(result.matches).toHaveLength(1);
    expect(result.preview).toEqual(
      draft.input.replace(new RegExp(draft.pattern, 'i'), replacement),
    );
  });

  it('advances zero-width matches by code point with u and matches an empty input', () => {
    const input = { ...draft, input: '🪐a', pattern: '(?=.)', flags: 'gu', replacement: '|' };
    const result = analyzeRegex(input);
    expect(result.matches.map(({ start, end }) => [start, end])).toEqual([
      [0, 0],
      [2, 2],
    ]);
    expect(result.preview).toBe('|🪐|a');
    expect(analyzeRegex({ ...input, input: '', pattern: '^$' }).preview).toBe('|');
  });

  it('preserves original text on no match and supports deletion', () => {
    expect(analyzeRegex({ ...draft, pattern: 'q' }).preview).toBe(draft.input);
    expect(analyzeRegex({ ...draft, replacement: '' }).preview).toBe('🍋  ');
  });

  it('copies a valid JavaScript literal with slashes escaped and no internal flags', () => {
    expect(analyzeRegex({ ...draft, pattern: 'a/b', flags: 'ig' }).literal).toBe('/a\\/b/gi');
  });

  it.each([{ pattern: '(' }, { flags: 'gg' }, { pattern: '' }])('recovers from %o', (invalid) => {
    const result = analyzeRegex({ ...draft, ...invalid });
    expect(result.error).toBeTruthy();
    expect(result.preview).toBeNull();
    expect(result.matches).toEqual([]);
    expect(analyzeRegex(draft).error).toBe('');
  });

  it.each(['input', 'pattern', 'replacement'] as const)(
    'rejects oversized %s before matching',
    (key) => {
      expect(analyzeRegex({ ...draft, [key]: 'a'.repeat(regexLimits[key] + 1) }).error).toContain(
        String(regexLimits[key]),
      );
    },
  );

  it('caps groups and never substitutes a partial set of matches', () => {
    const large = { ...draft, pattern: '.', input: 'a'.repeat(regexLimits.matches) };
    expect(analyzeRegex(large).matches).toHaveLength(regexLimits.matches);
    const result = analyzeRegex({ ...large, input: `${large.input}a` });
    expect(result.matches).toHaveLength(regexLimits.matches);
    expect(result.warning).toContain(String(regexLimits.matches));
    expect(result.preview).toBeNull();
    expect(
      analyzeRegex({ ...large, pattern: '()'.repeat(regexLimits.groups + 1) }).error,
    ).toBeTruthy();
  });

  it('keeps usable highlights when replacement references would amplify the input', () => {
    const result = analyzeRegex({
      ...draft,
      input: 'a'.repeat(regexLimits.input),
      pattern: 'a+',
      replacement: '$&'.repeat(100),
    });
    expect(result.matches).toHaveLength(1);
    expect(result.preview).toBeNull();
    expect(result.warning).toContain('替换');
  });

  it('keeps short capture substitutions available on a full-length document', () => {
    const input = 'AB'
      .padEnd(regexLimits.input / regexLimits.matches, ' ')
      .repeat(regexLimits.matches);
    const result = analyzeRegex({ ...draft, input, pattern: '(A)(B)', replacement: '$2$1' });
    expect(result.preview).toBe(input.replaceAll('AB', 'BA'));
  });

  it('supports sticky matching without skipping gaps, even without g', () => {
    const request = { ...draft, pattern: '.', flags: 'y', input: 'xy\nz', replacement: '*' };
    expect(analyzeRegex(request).preview).toBe('*y\nz');
    expect(analyzeRegex({ ...request, flags: 'gy' }).preview).toBe('**\nz');
    expect(analyzeRegex({ ...request, flags: 'gys' }).preview).toBe('****');
  });

  it('uses actual offsets inside a lookbehind and treats group names as plain data', () => {
    const result = analyzeRegex({
      ...draft,
      pattern: '(?<=(?<__proto__>🍋)) ',
      flags: 'gu',
      replacement: '$<__proto__>',
    });
    expect(result.matches[0].groups).toContainEqual({ label: '$<__proto__>', range: [0, 2] });
    expect(result.preview).toBe('🍋🍋Size=12 color');
  });
});
