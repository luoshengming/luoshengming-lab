export const codecs = [
  { id: 'base64', name: 'Base64', hint: 'UTF-8 文本与标准 Base64，可识别省略的末尾填充。' },
  { id: 'base64url', name: 'Base64URL', hint: '使用 URL 安全字符，编码结果省略末尾填充。' },
  { id: 'url', name: 'URL 组件', hint: '适用于单个参数。空格编码为 %20，加号按原字符处理。' },
  { id: 'hex', name: '十六进制', hint: '每对十六进制数字表示一个字节，解码时允许空白分隔。' },
  { id: 'json', name: 'JSON 转义', hint: '只处理字符串。解码时保留两端双引号。' },
] as const;
export type Codec = (typeof codecs)[number]['id'];
export type Direction = 'encode' | 'decode';

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const hexBytes = Array.from({ length: 256 }, (_, i) =>
  i.toString(16).toUpperCase().padStart(2, '0'),
);

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, (b) => hexBytes[b]).join(' ');
}

export function byteSample(text: string, limit: number) {
  const result = [];
  for (const char of text) {
    if (result.length >= limit) break;
    result.push({ char, bytes: toHex(encoder.encode(char)) });
  }
  return result;
}

function fromBase64(input: string, url: boolean) {
  const compact = input.replace(/\s/g, '');
  const pattern = url ? /^[\w-]*={0,2}$/ : /^[A-Za-z0-9+/]*={0,2}$/;
  if (!pattern.test(compact)) throw new Error('编码中有不属于当前格式的字符。');
  const canonical = url ? compact.replaceAll('-', '+').replaceAll('_', '/') : compact;
  let decoded: string;
  try {
    decoded = atob(canonical);
  } catch {
    throw new Error('请检查 Base64 的长度和末尾填充。');
  }
  const check = btoa(decoded);
  if (check !== canonical && check.replaceAll('=', '') !== canonical)
    throw new Error('末尾字节不完整，请检查输入。');
  return Uint8Array.from(decoded, (c) => c.codePointAt(0) ?? 0);
}

function toBase64(bytes: Uint8Array) {
  const pieces: string[] = [];
  for (let i = 0; i < bytes.length; i += 8192)
    pieces.push(String.fromCodePoint(...bytes.subarray(i, i + 8192)));
  return btoa(pieces.join(''));
}

function transformJson(text: string, direction: Direction): string {
  if (direction === 'encode') return JSON.stringify(text);
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value === 'string') return value;
  } catch {
    /* Describe the expected type for malformed JSON too. */
  }
  throw new Error('请输入一段带双引号的 JSON 字符串。');
}

function transformUrl(text: string, direction: Direction): string {
  try {
    return direction === 'encode' ? encodeURIComponent(text) : decodeURIComponent(text);
  } catch {
    throw new Error('请检查百分号转义和 UTF-8 字符是否完整。');
  }
}

function encodeText(text: string, format: Codec): string {
  if (!text.isWellFormed()) throw new Error('输入中存在不完整的 Unicode 字符。');
  const bytes = encoder.encode(text);
  if (format === 'hex') return toHex(bytes);
  const base64 = toBase64(bytes);
  if (format === 'base64') return base64;
  return base64.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function decodeText(text: string, format: Codec): string {
  let bytes: Uint8Array;
  if (format === 'hex') {
    const raw = text.replace(/\s/g, '');
    if (raw.length % 2 || /[^\da-fA-F]/.test(raw))
      throw new Error('请输入完整的十六进制字节，每个字节为两位。');
    bytes = Uint8Array.from(raw.match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));
  } else {
    bytes = fromBase64(text, format === 'base64url');
  }
  try {
    return decoder.decode(bytes);
  } catch {
    throw new Error('这些字节无法解码为 UTF-8 文本。');
  }
}

export function transformText(text: string, format: Codec, direction: Direction) {
  if (format === 'json') return transformJson(text, direction);
  if (format === 'url') return transformUrl(text, direction);
  return direction === 'encode' ? encodeText(text, format) : decodeText(text, format);
}
