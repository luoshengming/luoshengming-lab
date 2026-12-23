import Ajv, { type AnySchema, type ErrorObject, type ValidateFunction } from 'ajv';
import { Decimal } from 'decimal.js';
import { type ParseError, parse } from 'jsonc-parser';
import {
  type AnalyzeJsonOptions,
  compactJson,
  emptyValidation,
  formatJson,
  type JsonAnalysis,
  type JsonIssue,
  type JsonValidation,
  parseMessage,
  parseOptions,
  sourceTokens,
} from './json-format.ts';

let lastValidator: { text: string; validate: ValidateFunction } | undefined;

function checkNumberPrecision(input: string, source: string) {
  for (const token of sourceTokens(input)) {
    if (!/^[-\d]/.test(token)) continue;
    const n = Number(token);
    if (
      !Number.isFinite(n) ||
      (Number.isInteger(n) && !Number.isSafeInteger(n)) ||
      !new Decimal(token).equals(String(n))
    ) {
      throw new Error(`${source}中有超出校验精度的数值。已保留原文，无法给出可靠的校验结果。`);
    }
  }
}

function getValidator(schemaText: string): ValidateFunction {
  if (lastValidator?.text === schemaText) return lastValidator.validate;
  const schemaErrors: ParseError[] = [];
  parse(schemaText, schemaErrors, parseOptions);
  if (schemaErrors.length > 0) {
    const first = schemaErrors[0];
    throw new Error(`Schema 解析失败，${parseMessage(schemaText, first)}`);
  }

  checkNumberPrecision(schemaText, 'Schema');
  // Strict parsing keeps keys such as __proto__ as ordinary own properties.
  const parsed = JSON.parse(compactJson(schemaText)) as AnySchema;
  if ((parsed as { $async?: boolean })?.$async)
    throw new Error('请使用同步 JSON Schema 进行本地校验。');
  const ajv = new Ajv({ allErrors: true, strict: false });
  ajv.removeKeyword('multipleOf').addKeyword({
    keyword: 'multipleOf',
    type: 'number',
    schemaType: 'number',
    metaSchema: { type: 'number', exclusiveMinimum: 0 },
    validate: (divisor: number, value: number) => new Decimal(value).mod(divisor).isZero(),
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
    multipleOf: '数值必须是指定数的整数倍',
    maximum: `数值不能大于 ${error.params.limit}`,
    minimum: `数值不能小于 ${error.params.limit}`,
  };
  return {
    path: error.instancePath === '' ? '/' : error.instancePath,
    message: messages[error.keyword] ?? error.message ?? '不符合 Schema 规则',
  };
}

function schemaErrorMessage(error: unknown): string {
  if (error instanceof RangeError) return 'JSON 嵌套过深，无法校验。';
  if (error instanceof Error) return error.message;
  return 'Schema 解析失败';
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
    checkNumberPrecision(source, '输入');
    // Validate strict JSON: it treats __proto__ as an ordinary key and matches
    // the compact text exactly, while jsonc-parser's visitor builds prototypes.
    const data: unknown = JSON.parse(source);
    const validate = getValidator(schemaText);
    const validationResult = validate(data);
    const valid = typeof validationResult === 'boolean' ? validationResult : false;

    return {
      checked: true,
      valid,
      errors: valid ? [] : (validate.errors ?? []).slice(0, 10).map(formatAjvError),
      schemaError: '',
    };
  } catch (error) {
    return {
      checked: true,
      valid: false,
      errors: [],
      schemaError: schemaErrorMessage(error),
    };
  }
}

export function analyzeJson(input: string, options: AnalyzeJsonOptions): JsonAnalysis {
  return formatJson(input, options, (compact) =>
    validateJson(compact, options.schema, options.validate ?? false),
  );
}
