export const palettes = {
  iris: {
    name: '鸢尾',
    background: '#090720',
    colors: ['#3927c4', '#3887ff', '#52edff', '#8f60ff', '#ff54c8', '#ffb390'],
  },
  tide: {
    name: '潮汐',
    background: '#011625',
    colors: ['#033dc4', '#098fff', '#74faff', '#0087b3', '#12deba', '#bafad0'],
  },
  ember: {
    name: '落霞',
    background: '#1d0617',
    colors: ['#68109f', '#d23aaa', '#ff776a', '#dc254a', '#ff9e35', '#fff0a2'],
  },
  mint: {
    name: '青森',
    background: '#001613',
    colors: ['#005589', '#00a19a', '#93ffff', '#0bc183', '#c5ef52', '#f6ffc3'],
  },
  frost: {
    name: '月白',
    background: '#0a101f',
    colors: ['#536582', '#7b96d1', '#efffff', '#96a8bd', '#bbc9ee', '#fff5e7'],
  },
} as const;

export const formats = {
  desktop: { name: '桌面', width: 3840, height: 2160 },
  phone: { name: '手机', width: 1440, height: 3200 },
  square: { name: '方形', width: 2400, height: 2400 },
} as const;

export interface TrailSettings {
  palette: keyof typeof palettes;
  format: keyof typeof formats;
  phase: number;
  amplitude: number;
  spread: number;
}

export const defaults: TrailSettings = {
  palette: 'iris',
  format: 'desktop',
  phase: 300,
  amplitude: 76,
  spread: 70,
};

export const ranges = [
  { key: 'phase', label: '光轨相位', min: 0, max: 360, unit: '°' },
  { key: 'amplitude', label: '起伏幅度', min: 0, max: 100, unit: '%' },
  { key: 'spread', label: '光带宽度', min: 10, max: 100, unit: '%' },
] as const;

export function remix(current: TrailSettings): TrailSettings {
  return {
    ...current,
    phase: (current.phase + 60 + Math.floor(Math.random() * 241)) % 360,
    amplitude: 40 + Math.floor(Math.random() * 61),
    spread: 30 + Math.floor(Math.random() * 71),
  };
}

// Only rendering parameters travel with a shared link.
export function recipeHash(settings: TrailSettings) {
  const params = new URLSearchParams({
    v: '1',
    palette: settings.palette,
    format: settings.format,
  });
  for (const { key } of ranges) params.set(key, String(settings[key]));
  return `#${params.toString()}`;
}

export function readRecipe(hash: string): TrailSettings {
  const result = { ...defaults };
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  if (params.get('v') !== '1') return result;
  const palette = params.get('palette');
  const format = params.get('format');
  if (palette && Object.hasOwn(palettes, palette))
    result.palette = palette as TrailSettings['palette'];
  if (format && Object.hasOwn(formats, format)) result.format = format as TrailSettings['format'];
  for (const { key, min, max } of ranges) {
    const value = params.get(key);
    if (!value || !/^\d{1,3}$/.test(value)) continue;
    const n = Number(value);
    if (n >= min && n <= max) result[key] = n;
  }
  return result;
}
