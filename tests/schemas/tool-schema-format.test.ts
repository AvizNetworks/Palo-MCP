import { describe, expect, it } from "vitest";
import { z } from "zod";
import { configXpath, xmlCommand, xmlElement } from "../../src/schemas/panos.js";

describe("prefix-checked inputs", () => {
  it.each([
    ["configXpath", configXpath, "^\\/config.*"],
    ["xmlElement", xmlElement, "^<.*"],
    ["xmlCommand", xmlCommand, "^<.*"],
  ])("%s sends a pattern and no non-standard format to the LLM", (_name, schema, pattern) => {
    const json = z.toJSONSchema(schema);
    expect(json.pattern).toBe(pattern);
    expect(json).not.toHaveProperty("format");
  });
});
