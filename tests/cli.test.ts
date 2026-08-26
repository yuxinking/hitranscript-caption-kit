import { describe, expect, it } from "vitest";

import { parseArgs } from "../src/cli.js";

describe("parseArgs", () => {
  it("uses safe defaults for a single input path", () => {
    expect(parseArgs(["words.json"])).toEqual({
      input: "words.json",
      format: "srt",
      style: "standard",
      includeSpeakers: false,
    });
  });

  it("parses output, format, style, and speaker options", () => {
    expect(
      parseArgs([
        "words.json",
        "--format",
        "vtt",
        "--style",
        "social",
        "--speakers",
        "-o",
        "captions.vtt",
      ]),
    ).toEqual({
      input: "words.json",
      output: "captions.vtt",
      format: "vtt",
      style: "social",
      includeSpeakers: true,
    });
  });

  it("rejects unsupported formats", () => {
    expect(() => parseArgs(["words.json", "--format", "ass"])).toThrow(
      /unsupported format/i,
    );
  });
});
