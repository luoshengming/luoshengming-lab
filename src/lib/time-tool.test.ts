import { describe, expect, it } from 'vitest';
import { parseInstant, secondsText, zoneReading } from './time-tool.ts';

describe('instant conversion', () => {
  it('keeps zero, negative and fractional seconds exact', () => {
    expect(parseInstant('0', 'auto')).toBe(0);
    expect(parseInstant('-0.001', 'seconds')).toBe(-1);
    expect(secondsText(-1)).toBe('-0.001');
    expect(secondsText(1234)).toBe('1.234');
    expect(parseInstant('1', 'milliseconds')).toBe(1);
  });
  it('resolves both common timestamp lengths and UTC offsets', () => {
    expect(parseInstant('1704067200', 'auto')).toBe(1704067200000);
    expect(parseInstant('1704067200000', 'auto')).toBe(1704067200000);
    expect(parseInstant('2024-01-01T08:00:00.123+08:00', 'auto')).toBe(1704067200123);
    expect(parseInstant('0001-01-01T00:00:00Z', 'auto')).toBe(-62135596800000);
    expect(parseInstant('2024-02-29 08:00:00+08:00', 'auto')).toBe(Date.UTC(2024, 1, 29));
  });
  it.each([
    '',
    'NaN',
    '2026-02-29T00:00:00Z',
    '2026-12-01 10:00',
    '-',
    '1.2345',
    '1e5',
    '2026-01-01T25:00:00Z',
    '2020-01-01T00:00:00+24:00',
    '8640000000000001',
  ])('rejects invalid or ambiguous date %s', (value) => {
    expect(() => parseInstant(value, 'auto')).toThrow();
  });
  it('converts across daylight-saving gaps, calendar boundaries and non-hour offsets', () => {
    const before = Date.UTC(2024, 2, 10, 6, 59, 59);
    expect(zoneReading(before, 'America/New_York').time).toBe('01:59:59');
    expect(zoneReading(before + 1000, 'America/New_York').time).toBe('03:00:00');
    expect(zoneReading(0, 'Asia/Kathmandu').time).toBe('05:30:00');
    expect(zoneReading(Date.UTC(2025, 11, 31, 16), 'Asia/Shanghai')).toMatchObject({
      date: '2026-01-01',
      time: '00:00:00',
    });
  });
});
