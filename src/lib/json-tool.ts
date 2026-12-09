import Ajv, {
  type AnySchema,
  type ErrorObject,
  type ValidateFunction,
} from "ajv";
import { Decimal } from "decimal.js";
import {
  createScanner,
  format,
  type ParseError,
  type ParseOptions,
  parse,
  printParseErrorCode,
} from "jsonc-parser";

export type JsonMode = "format" | "minify";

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

const parseOptions: ParseOptions = {
  allowTrailingComma: true,
  disallowComments: false,
};

const emptyValidation = (): JsonValidation => ({
  checked: false,
  valid: true,
  errors: [],
  schemaError: "",
});

let lastValidator: { text: string; validate: ValidateFunction } | undefined;

const parseMessages: Record<string, string> = {
  PropertyNameExpected: "属性名需要使用双引号",
  ValueExpected: "这里缺少一个值",
  ColonExpected: "属性名后缺少冒号",
  CommaExpected: "相邻的值之间缺少逗号",
  CloseBraceExpected: "缺少右花括号 }",
  CloseBracketExpected: "缺少右方括号 ]",
  EndOfFileExpected: "末尾有多余的内容",
  UnexpectedEndOfString: "字符串缺少结束引号",
  UnexpectedEndOfComment: "注释尚未结束",
  InvalidEscapeCharacter: "无效的转义字符",
  InvalidNumberFormat: "数字格式有误",
};

function parseMessage(text: string, error: ParseError) {
  const lines = text.slice(0, error.offset).split(/\r\n|\r|\n/);
  const column = (lines.at(-1)?.length ?? 0) + 1;
  const detail =
    parseMessages[printParseErrorCode(error.error)] ?? "请检查此处的字符";
  return `第 ${lines.length} 行，第 ${column} 列，${detail}`;
}

function* sourceTokens(input: string) {
  const scanner = createScanner(input, true);
  while (scanner.getPosition() < input.length) {
    scanner.scan();
    if (scanner.getTokenLength() === 0) break;
    const offset = scanner.getTokenOffset();
    yield input.slice(offset, offset + scanner.getTokenLength());
  }
}

// Keep the source literals: serializing JS numbers can round large IDs.
function compactJson(input: string) {
  const tokens: string[] = [];
  for (const token of sourceTokens(input)) {
    if ((token === "}" || token === "]") && tokens.at(-1) === ",") tokens.pop();
    tokens.push(token);
  }
  return tokens.join("");
}

function checkNumberPrecision(input: string, source: string) {
  for (const token of sourceTokens(input)) {
    if (!/^[-\d]/.test(token)) continue;
    const n = Number(token);
    if (
      !Number.isFinite(n) ||
      (Number.isInteger(n) && !Number.isSafeInteger(n)) ||
      !new Decimal(token).equals(String(n))
    ) {
      throw new Error(
        `${source}中有超出校验精度的数值。已保留原文，无法给出可靠的校验结果。`,
      );
    }
  }
}

function indentJson(compact: string, indent: string) {
  const edits = format(compact, undefined, {
    insertSpaces: indent !== "tab",
    tabSize: indent === "4" ? 4 : 2,
    eol: "\n",
  });
  // Apply the formatter's ordered edits in one pass when pasting large documents.
  const pieces: string[] = [];
  let cursor = 0;
  for (const { offset, length, content } of edits) {
    pieces.push(compact.slice(cursor, offset), content);
    cursor = offset + length;
  }
  pieces.push(compact.slice(cursor));
  return pieces.join("");
}

function getValidator(schemaText: string): ValidateFunction {
  if (lastValidator?.text === schemaText) return lastValidator.validate;
  const schemaErrors: ParseError[] = [];
  parse(schemaText, schemaErrors, parseOptions);
  if (schemaErrors.length > 0) {
    const first = schemaErrors[0];
    throw new Error(`Schema 解析失败，${parseMessage(schemaText, first)}`);
  }

  checkNumberPrecision(schemaText, "Schema");
  // Strict parsing keeps keys such as __proto__ as ordinary own properties.
  const parsed = JSON.parse(compactJson(schemaText)) as AnySchema;
  if ((parsed as { $async?: boolean })?.$async)
    throw new Error("请使用同步 JSON Schema 进行本地校验。");
  const ajv = new Ajv({ allErrors: true, strict: false });
  ajv.removeKeyword("multipleOf").addKeyword({
    keyword: "multipleOf",
    type: "number",
    schemaType: "number",
    metaSchema: { type: "number", exclusiveMinimum: 0 },
    validate: (divisor: number, value: number) =>
      new Decimal(value).mod(divisor).isZero(),
  });
  const validate = ajv.compile(parsed as AnySchema);
  lastValidator = { text: schemaText, validate };
  return validate;
}

function formatAjvError(error: ErrorObject): JsonIssue {
  const messages: Record<string, string> = {
    required: `缺少必填字段 ${error.params.missingProperty}`,
    type: `需要 ${error.params.type} 类型的值`,
    additionalProperties: `未允许的字段 ${error.params.additionalProperty}`,
    multipleOf: "数值必须是指定数的整数倍",
    maximum: `数值不能大于 ${error.params.limit}`,
    minimum: `数值不能小于 ${error.params.limit}`,
  };
  return {
    path: error.instancePath === "" ? "/" : error.instancePath,
    message: messages[error.keyword] ?? error.message ?? "不符合 Schema 规则",
  };
}

function validateJson(
  source: string,
  schemaText: string | undefined,
  enabled: boolean,
): JsonValidation {
  if (!enabled || !schemaText?.trim()) {
    return emptyValidation();
  }

  try {
    checkNumberPrecision(source, "输入");
    // Validate strict JSON: it treats __proto__ as an ordinary key and matches
    // the compact text exactly, while jsonc-parser's visitor builds prototypes.
    const data: unknown = JSON.parse(source);
    const validate = getValidator(schemaText);
    const validationResult = validate(data);
    const valid =
      typeof validationResult === "boolean" ? validationResult : false;

    return {
      checked: true,
      valid,
      errors: valid
        ? []
        : (validate.errors ?? []).slice(0, 10).map(formatAjvError),
      schemaError: "",
    };
  } catch (error) {
    return {
      checked: true,
      valid: false,
      errors: [],
      schemaError:
        error instanceof RangeError
          ? "JSON 嵌套过深，无法校验。"
          : error instanceof Error
            ? error.message
            : "Schema 解析失败",
    };
  }
}

export function analyzeJson(
  input: string,
  options: AnalyzeJsonOptions,
): JsonAnalysis {
  if (!input.trim()) {
    return {
      text: "",
      error: "",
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
        text: "",
        error: `JSONC 解析失败，${parseMessage(input, first)}`,
        bytes: 0,
        lines: 0,
        validation: emptyValidation(),
      };
    }

    const compact = compactJson(input);
    const text =
      options.mode === "minify" ? compact : indentJson(compact, options.indent);

    return {
      text,
      error: "",
      bytes: new TextEncoder().encode(text).length,
      lines: text.split("\n").length,
      validation: validateJson(
        compact,
        options.schema,
        options.validate ?? false,
      ),
    };
  } catch (error) {
    return {
      text: "",
      error:
        error instanceof RangeError
          ? "JSON 嵌套过深，无法处理。请减少层级后重试。"
          : "JSON 处理失败，请检查输入。",
      bytes: 0,
      lines: 0,
      validation: emptyValidation(),
    };
  }
}
