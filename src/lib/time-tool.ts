export type TimeUnit = 'auto' | 'seconds' | 'milliseconds';

export function secondsText(ms: number) {
  const sign = ms < 0 ? '-' : '';
  const magnitude = Math.abs(ms);
  let fraction = String(magnitude % 1000).padStart(3, '0');
  while (fraction.endsWith('0')) fraction = fraction.slice(0, -1);
  return sign + Math.trunc(magnitude / 1000) + (fraction ? `.${fraction}` : '');
}

const datePattern =
  /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-]\d{2}:\d{2})$/i;

function parseCalendar(value: string) {
  const parts = datePattern.exec(value);
  if (!parts) throw new Error('日期请写明时区，例如 2026-12-12T09:30:00+08:00。');
  const [, year, month, day, hour, minute, second = '00', fraction = '', zone] = parts;
  const date = `${year}-${month}-${day}`;
  if (
    Number(hour) > 23 ||
    Number(minute) > 59 ||
    Number(second) > 59 ||
    (zone.length > 1 && (Number(zone.slice(1, 3)) > 23 || Number(zone.slice(-2)) > 59))
  ) {
    throw new Error('请检查时分秒和时区偏移。');
  }
  const midnight = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(midnight.getTime()) || !midnight.toISOString().startsWith(date)) {
    throw new Error('该日期不存在，请检查月份和天数。');
  }
  return Date.parse(
    `${date}T${hour}:${minute}:${second}.${fraction.padEnd(3, '0')}${zone.toUpperCase()}`,
  );
}

export function parseInstant(input: string, unit: TimeUnit): number {
  const value = input.trim();
  if (!value) throw new Error('请输入时间戳或日期。');
  const match = /^([+-]?)(\d+)(?:\.(\d{1,3}))?$/.exec(value);
  if (!match) {
    if (unit === 'auto' && /^\d{4}-/.test(value)) return parseCalendar(value);
    throw new Error('请输入整数毫秒或最多三位小数的秒数。');
  }
  const [, sign, whole, fraction] = match;
  const milliseconds =
    unit === 'milliseconds' || (unit === 'auto' && !fraction && whole.length >= 12);
  if (milliseconds && fraction) throw new Error('毫秒值必须是整数。');
  const amount = milliseconds
    ? Number(whole)
    : Number(whole) * 1000 + Number((fraction ?? '').padEnd(3, '0'));
  if (!Number.isSafeInteger(amount) || amount > 8640000000000000)
    throw new Error('超出可表示的时间范围。');
  return sign === '-' && amount !== 0 ? -amount : amount;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

export function zoneReading(ms: number, zone: string) {
  let fmt = formatters.get(zone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
      timeZoneName: 'longOffset',
      era: 'short',
    });
    formatters.set(zone, fmt);
  }
  const p = Object.fromEntries(fmt.formatToParts(ms).map(({ type, value }) => [type, value]));
  const era = p.era === 'BC' ? '公元前 ' : '';
  return {
    date: `${era}${p.year.padStart(4, '0')}-${p.month}-${p.day}`,
    time: `${p.hour}:${p.minute}:${p.second}`,
    offset: p.timeZoneName.replace('GMT', 'UTC'),
    minutes: Number(p.hour) * 60 + Number(p.minute),
  };
}
