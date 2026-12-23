/** All preview, export and contrast calculations share the same opaque sRGB bytes. */
export type RGB = readonly [number, number, number];

function fromHsl(h: number, s: number, l: number): RGB {
  const a = s * Math.min(l, 1 - l);
  function channel(n: number) {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  }
  return [channel(0), channel(8), channel(4)];
}

function toHsl([red, green, blue]: RGB) {
  const r = red / 255;
  const g = green / 255;
  const b = blue / 255;
  const high = Math.max(r, g, b);
  const low = Math.min(r, g, b);
  const l = (high + low) / 2;
  const delta = high - low;
  if (delta === 0) return { h: 0, s: 0, l };
  let sector = (r - g) / delta + 4;
  if (high === r) sector = (g - b) / delta;
  else if (high === g) sector = (b - r) / delta + 2;
  return {
    h: (sector * 60 + 360) % 360,
    s: Math.min(1, delta / (1 - Math.abs(2 * l - 1))),
    l,
  };
}

function channelValue(token: string, percentOnly = false) {
  if (!/^\+?(?:\d+|\d*\.\d+)%?$/.test(token)) return null;
  if (token.endsWith('%')) {
    const percent = Number(token.slice(0, -1));
    return percent <= 100 ? percent / 100 : null;
  }
  const number = Number(token);
  return !percentOnly && number <= 255 ? number / 255 : null;
}

export function parseColor(input: string): RGB | null {
  const value = input.trim().toLowerCase();
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(value)?.[1];
  if (hex) {
    const bytes = Number.parseInt(hex.length === 3 ? hex.replace(/./g, '$&$&') : hex, 16);
    return [bytes >> 16, (bytes >> 8) & 255, bytes & 255];
  }

  const match = /^(rgb|hsl)\(([^()]*)\)$/.exec(value);
  if (!match) return null;
  const comma = match[2].includes(',');
  const parts = match[2]
    .trim()
    .split(comma ? ',' : /\s+/)
    .map((part) => part.trim());
  if (parts.length !== 3) return null;
  const [first, second, third] = parts;
  if (match[1] === 'hsl') {
    if (!/^[+-]?(?:\d+|\d*\.\d+)(?:deg)?$/.test(first)) return null;
    const hue = Number.parseFloat(first);
    const s = channelValue(second, true);
    const l = channelValue(third, true);
    if (!Number.isFinite(hue) || s === null || l === null) return null;
    return fromHsl(((hue % 360) + 360) % 360, s, l);
  }
  if (comma && parts.some((token) => token.endsWith('%') !== first.endsWith('%'))) return null;
  const [r, g, b] = parts.map((token) => channelValue(token));
  if (r === null || g === null || b === null) return null;
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function hexColor(rgb: RGB) {
  return `#${rgb
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

function round(n: number) {
  return Number(n.toFixed(2));
}

export function formats(rgb: RGB) {
  const { h, s, l } = toHsl(rgb);
  return {
    hex: hexColor(rgb),
    rgb: `rgb(${rgb.join(' ')})`,
    hsl: `hsl(${round(h)} ${round(s * 100)}% ${round(l * 100)}%)`,
  };
}

function luminance(rgb: RGB) {
  const [r, g, b] = rgb.map((byte) => {
    const v = byte / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(ink: RGB, surface: RGB) {
  const a = luminance(ink);
  const b = luminance(surface);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Try increasing amounts of black or white until the actual bytes meet WCAG AA. */
export function accessibleInk(ink: RGB, surface: RGB): RGB {
  if (contrast(ink, surface) >= 4.5) return ink;
  for (let step = 1; step <= 255; step++) {
    for (const target of [0, 255]) {
      const mix = (v: number) => Math.round(v + ((target - v) * step) / 255);
      const next: RGB = [mix(ink[0]), mix(ink[1]), mix(ink[2])];
      if (contrast(next, surface) >= 4.5) return next;
    }
  }
  throw new Error('Invalid sRGB color');
}

export function colorScale(ink: RGB) {
  const { h, s } = toHsl(ink);
  return [96, 88, 76, 64, 52, 41, 30, 20, 11].map((l) => hexColor(fromHsl(h, s, l / 100)));
}

export function cssVariables(ink: RGB, surface: RGB) {
  return [
    ':root {',
    `  --ink: ${hexColor(ink)};`,
    `  --surface: ${hexColor(surface)};`,
    ...colorScale(ink).map((hex, i) => `  --tone-${(i + 1) * 100}: ${hex};`),
    '}',
  ].join('\n');
}
