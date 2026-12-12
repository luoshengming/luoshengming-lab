export interface RegexInput {
  pattern: string;
  flags: string;
  input: string;
  replacement: string;
}

export const regexLimits = {
  pattern: 512,
  input: 12000,
  replacement: 256,
  matches: 200,
  groups: 32,
  output: 64000,
};

interface RegexMatch {
  start: number;
  end: number;
  groups: { label: string; range: [number, number] | undefined }[];
}

export interface RegexResult {
  literal: string;
  matches: RegexMatch[];
  preview: string | null;
  error: string;
  warning: string;
}

export function regexError(error: string): RegexResult {
  return { literal: '', matches: [], preview: null, error, warning: '' };
}

export function checkRegexInput({ pattern, input, replacement }: RegexInput): string {
  const limit = regexLimits;
  if (!pattern) return '请输入正则表达式，无需两侧的斜杠。';
  if (pattern.length > limit.pattern) return `正则表达式最多 ${limit.pattern} 个字符。`;
  if (input.length > limit.input) return `测试文本最多 ${limit.input} 个字符。`;
  if (replacement.length > limit.replacement) return `替换文本最多 ${limit.replacement} 个字符。`;
  return '';
}

// Only run user expressions in a worker. matchAll handles zero-width matches and
// Unicode advancement. Return offsets rather than copying overlapping captures.
export function analyzeRegex(draft: RegexInput): RegexResult {
  const error = checkRegexInput(draft);
  if (error) return regexError(error);
  const { pattern, flags, input, replacement } = draft;
  const limit = regexLimits;
  try {
    const regex = new RegExp(pattern, flags);
    const scan = new RegExp(
      pattern,
      flags + (regex.global ? '' : 'g') + (regex.hasIndices ? '' : 'd'),
    );
    const matches: RegexMatch[] = [];
    const result: RegexResult = {
      literal: regex.toString(),
      matches,
      preview: null,
      error: '',
      warning: '',
    };
    for (const match of input.matchAll(scan)) {
      if (matches.length === limit.matches) {
        result.warning = `仅显示前 ${limit.matches} 处匹配。请缩短文本或缩小匹配范围后再预览替换。`;
        return result;
      }
      if (match.length - 1 > limit.groups) return regexError(`最多支持 ${limit.groups} 个捕获组。`);
      const ranges = match.indices;
      if (!ranges) return regexError('当前浏览器无法读取捕获组位置。');
      const groups = ranges.slice(1).map((range, index) => ({ label: `$${index + 1}`, range }));
      for (const [name, range] of Object.entries(ranges.groups ?? {})) {
        groups.push({ label: `$<${name}>`, range });
      }
      matches.push({ start: match.index, end: match.index + match[0].length, groups });
      if (!regex.global) break;
    }

    // Prefix and suffix tokens can expand to the entire input. Other references
    // can expand at most to the longest capture, including lookarounds.
    const dollars = replacement.split('$').length - 1;
    const context = replacement.includes("$'") || replacement.includes('$`');
    const expansion = matches.reduce((total, { start, end, groups }) => {
      if (context) return total + input.length;
      const lengths = groups.map(({ range }) => (range ? range[1] - range[0] : 0));
      return total + Math.max(end - start, ...lengths);
    }, 0);
    if (expansion * dollars <= 4_000_000) {
      const preview = input.replace(regex, replacement);
      if (preview.length <= limit.output) result.preview = preview;
    }
    if (result.preview === null) {
      result.warning = '替换结果可能过长。请缩短文本或减少替换中的引用。';
    }
    return result;
  } catch (error) {
    return regexError(
      error instanceof Error ? `请检查表达式 · ${error.message}` : '正则匹配失败。',
    );
  }
}
