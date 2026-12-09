import { describe, expect, it } from "vitest";
import { analyzeJson } from "./json-tool";

const schema = JSON.stringify({
  type: "object",
  required: ["name", "stack"],
  properties: {
    name: { type: "string" },
    stack: { type: "array", items: { type: "string" } },
    static: { type: "boolean" },
  },
  additionalProperties: false,
});

describe("analyzeJson", () => {
  it.each([
    ["9007199254740993", '{"maximum":9007199254740992}'],
    ["0.10000000000000001", '{"maximum":0.1}'],
    ["0.1", '{"minimum":0.10000000000000001}'],
    ["1e-400", '{"minimum":0}'],
  ])(
    "reports an inconclusive schema result for %s against %s",
    (input, schema) => {
      const result = analyzeJson(input, {
        mode: "minify",
        indent: "2",
        validate: true,
        schema,
      });
      expect(result.text).toBe(input);
      expect(result.validation.valid).toBe(false);
      expect(result.validation.schemaError).toContain("精度");
    },
  );

  it("compares decimal multiples as written", () => {
    const options = {
      mode: "format",
      indent: "2",
      validate: true,
      schema: '{"multipleOf":0.1}',
    } as const;
    expect(analyzeJson("0.3", options).validation.valid).toBe(true);
    expect(analyzeJson("0.30000000000001", options).validation.valid).toBe(
      false,
    );
  });

  it("reports deeply nested input instead of throwing", () => {
    const input = `${"[".repeat(20000)}1${"]".repeat(20000)}`;
    const result = analyzeJson(input, { mode: "format", indent: "2" });
    expect(result.text).toBe("");
    expect(result.error).toContain("嵌套");
  });

  it("treats __proto__ keys as ordinary data during validation", () => {
    const required = analyzeJson('{"__proto__":{"polluted":"yes"}}', {
      mode: "minify",
      indent: "2",
      validate: true,
      schema: JSON.stringify({
        type: "object",
        required: ["polluted"],
        properties: { polluted: { type: "string" } },
      }),
    });
    expect(required.validation.valid).toBe(false);

    const property = analyzeJson('{"__proto__":{"a":"x"}}', {
      mode: "minify",
      indent: "2",
      validate: true,
      schema: JSON.stringify({
        type: "object",
        properties: { a: { type: "number" } },
      }),
    });
    expect(property.validation.valid).toBe(true);
  });

  it("treats __proto__ keys as ordinary schema data", () => {
    const result = analyzeJson("{}", {
      mode: "minify",
      indent: "2",
      validate: true,
      schema: '{"__proto__":{"required":["x"]}}',
    });
    expect(result.validation.valid).toBe(true);
  });
  it.each(["format", "minify"] as const)(
    "preserves numeric literals and property order in %s mode",
    (mode) => {
      const input =
        '{"2":9007199254740993,"1":1e400,"value":-0,"same":1,"same":2,}';
      const result = analyzeJson(input, { mode, indent: "2" });
      expect(result.text.replace(/\s/g, "")).toBe(input.replace(",}", "}"));
    },
  );

  it("gives a line and column for malformed input", () => {
    const result = analyzeJson('{\r\n  "key": }', {
      mode: "format",
      indent: "2",
    });
    expect(result.error).toContain("第 2 行");
    expect(result.error).toContain("第 10 列");
  });

  it("accepts edits to a schema with the same identifier", () => {
    const validate = (type: string) =>
      analyzeJson('"hello"', {
        mode: "format",
        indent: "2",
        validate: true,
        schema: JSON.stringify({ $id: "urn:test:editor-schema", type }),
      }).validation;
    expect(validate("number").valid).toBe(false);
    expect(validate("string").valid).toBe(true);
  });
  it("formats JSONC with comments and trailing commas", () => {
    const result = analyzeJson(
      '{ // comment\n"name":"lab","stack":["svelte",],}',
      { mode: "format", indent: "2" },
    );

    expect(result.error).toBe("");
    expect(result.text).toContain('"name": "lab"');
    expect(result.text).not.toContain("comment");
    expect(result.lines).toBeGreaterThan(1);
  });

  it("minifies valid JSON", () => {
    const result = analyzeJson('{ "name": "lab" }', {
      mode: "minify",
      indent: "2",
    });

    expect(result.text).toBe('{"name":"lab"}');
    expect(result.bytes).toBeGreaterThan(0);
  });

  it("validates against a JSON Schema", () => {
    const result = analyzeJson(
      '{ "name": "lab", "stack": ["svelte"], "static": true }',
      { mode: "format", indent: "2", schema, validate: true },
    );

    expect(result.validation.checked).toBe(true);
    expect(result.validation.valid).toBe(true);
    expect(result.validation.errors).toEqual([]);
  });

  it("reports schema validation errors", () => {
    const result = analyzeJson('{ "name": "lab" }', {
      mode: "format",
      indent: "2",
      schema,
      validate: true,
    });

    expect(result.validation.checked).toBe(true);
    expect(result.validation.valid).toBe(false);
    expect(result.validation.errors.length).toBeGreaterThan(0);
  });

  it("reports JSONC parse errors", () => {
    const result = analyzeJson('{ "name": }', {
      mode: "format",
      indent: "2",
    });

    expect(result.error).toContain("JSONC 解析失败");
    expect(result.text).toBe("");
  });
});
