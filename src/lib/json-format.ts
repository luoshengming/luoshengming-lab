import {
  createScanner,
  format,
  type ParseError,
  type ParseOptions,
  parse,
  printParseErrorCode,
} from 'jsonc-parser';

export type JsonMode = 'format' | 'minify';

export interface JsonIssue {
  path: string;
  message: string;
}

export interface JsonValidation {
  checked: boolean;
  valid: boolean;
  errors: JsonIssue[];
  schemaError: string;
}

export interface JsonAnalysis {
  text: string;
  error: string;
  bytes: number;
  lines: number;
  validation: JsonValidation;
}

export interface AnalyzeJsonOptions {
  mode: JsonMode;
  indent: string;
  schema?: string;
  validate?: boolean;
}

export const parseOptions: ParseOptions = {
  allowTrailingComma: true,
  disallowComments: false,
};

export const emptyValidation = (): JsonValidation => ({
  checked: false,
  valid: true,
  errors: [],
  schemaError: '',
});

const parseMessages: Record<string, string> = {
  PropertyNameExpected: '属性名需要使用双引号',
  ValueExpected: '这里缺少一个值',
  ColonExpected: '属性名后缺少冒号',
  CommaExpected: '相邻的值之间缺少逗号',
  CloseBraceExpected: '缺少右花括号 }',
  CloseBracketExpected: '缺少右方括号 ]',
  EndOfFileExpected: '末尾有多余的内容',
  UnexpectedEndOfString: '字符串缺少结束引号',
  UnexpectedEndOfComment: '注释尚未结束',
  InvalidEscapeCharacter: '无效的转义字符',
  InvalidNumberFormat: '数字格式有误',
};

export function parseMessage(text: string, error: ParseError) {
  const lines = text.slice(0, error.offset).split(/\r\n|\r|\n/);
  const column = (lines.at(-1)?.length ?? 0) + 1;
  const detail = parseMessages[printParseErrorCode(error.error)] ?? '请检查此处的字符';
  return `第 ${lines.length} 行，第 ${column} 列，${detail}`;
}

export function* sourceTokens(input: string) {
  const scanner = createScanner(input, true);
  while (scanner.getPosition() < input.length) {
    scanner.scan();
    if (scanner.getTokenLength() === 0) break;
    const offset = scanner.getTokenOffset();
    yield input.slice(offset, offset + scanner.getTokenLength());
  }
}

// Keep the source literals: serializing JS numbers can round large IDs.
export function compactJson(input: string) {
  const tokens: string[] = [];
  for (const token of sourceTokens(input)) {
    if ((token === '}' || token === ']') && tokens.at(-1) === ',') tokens.pop();
    tokens.push(token);
  }
  return tokens.join('');
}

function indentJson(compact: string, indent: string) {
  const edits = format(compact, undefined, {
    insertSpaces: indent !== 'tab',
    tabSize: indent === '4' ? 4 : 2,
    eol: '\n',
  });
  // Apply the formatter's ordered edits in one pass when pasting large documents.
  const pieces: string[] = [];
  let cursor = 0;
  for (const { offset, length, content } of edits) {
    pieces.push(compact.slice(cursor, offset), content);
    cursor = offset + length;
  }
  pieces.push(compact.slice(cursor));
  return pieces.join('');
}

export function formatJson(
  input: string,
  options: Pick<AnalyzeJsonOptions, 'mode' | 'indent'>,
  validate?: (source: string) => JsonValidation,
): JsonAnalysis {
  if (!input.trim()) {
    return {
      text: '',
      error: '',
      bytes: 0,
      lines: 0,
      validation: emptyValidation(),
    };
  }

  try {
    const parseErrors: ParseError[] = [];
    parse(input, parseErrors, parseOptions);

    if (parseErrors.length > 0) {
      const first = parseErrors[0];
      return {
        text: '',
        error: `JSONC 解析失败，${parseMessage(input, first)}`,
        bytes: 0,
        lines: 0,
        validation: emptyValidation(),
      };
    }

    const compact = compactJson(input);
    const text = options.mode === 'minify' ? compact : indentJson(compact, options.indent);

    return {
      text,
      error: '',
      bytes: new TextEncoder().encode(text).length,
      lines: text.split('\n').length,
      validation: validate?.(compact) ?? emptyValidation(),
    };
  } catch (error) {
    return {
      text: '',
      error:
        error instanceof RangeError
          ? 'JSON 嵌套过深，无法处理。请减少层级后重试。'
          : 'JSON 处理失败，请检查输入。',
      bytes: 0,
      lines: 0,
      validation: emptyValidation(),
    };
  }
}
