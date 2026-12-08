import Ajv, {
  type AnySchema,
  type ErrorObject,
  type ValidateFunction,
} from "ajv";
import {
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

const ajv = new Ajv({ allErrors: true, strict: false });
const validators = new Map<string, ValidateFunction>();

function getValidator(schemaText: string): ValidateFunction {
  const cached = validators.get(schemaText);
  if (cached) {
    return cached;
  }

  const schemaErrors: ParseError[] = [];
  const parsed = parse(schemaText, schemaErrors, parseOptions);
  if (schemaErrors.length > 0) {
    const first = schemaErrors[0];
    throw new Error(
      `Schema 解析失败：${printParseErrorCode(first.error)}（offset ${first.offset}）`,
    );
  }

  const validate = ajv.compile(parsed as AnySchema);
  validators.set(schemaText, validate);
  return validate;
}

function formatAjvError(error: ErrorObject): JsonIssue {
  return {
    path: error.instancePath === "" ? "/" : error.instancePath,
    message: error.message ?? "不满足 schema",
  };
}

function validateJson(
  value: unknown,
  schemaText: string | undefined,
  enabled: boolean,
): JsonValidation {
  if (!enabled || !schemaText?.trim()) {
    return emptyValidation();
  }

  try {
    const validate = getValidator(schemaText);
    const validationResult = validate(value);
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
      schemaError: error instanceof Error ? error.message : "Schema 解析失败",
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

  const parseErrors: ParseError[] = [];
  const value = parse(input, parseErrors, parseOptions);

  if (parseErrors.length > 0) {
    const first = parseErrors[0];
    return {
      text: "",
      error: `JSONC 解析失败：${printParseErrorCode(first.error)}（offset ${first.offset}）`,
      bytes: 0,
      lines: 0,
      validation: emptyValidation(),
    };
  }

  const text =
    options.mode === "minify"
      ? JSON.stringify(value)
      : JSON.stringify(
          value,
          null,
          options.indent === "tab" ? "\t" : Number(options.indent),
        );

  if (text === undefined) {
    return {
      text: "",
      error: "这个值无法序列化为 JSON",
      bytes: 0,
      lines: 0,
      validation: emptyValidation(),
    };
  }

  return {
    text,
    error: "",
    bytes: new TextEncoder().encode(text).length,
    lines: text.split("\n").length,
    validation: validateJson(value, options.schema, options.validate ?? false),
  };
}
