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
