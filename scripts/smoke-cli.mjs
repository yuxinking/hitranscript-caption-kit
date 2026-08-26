import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const result = spawnSync(
  process.execPath,
  ["dist/cli.js", "examples/words.json", "--format", "srt"],
  { cwd: process.cwd(), encoding: "utf8" },
);

assert.equal(result.status, 0, result.stderr);
assert.match(result.stdout, /^1\n00:00:00,000 --> 00:00:02,400/m);
assert.match(result.stdout, /Build captions from word-level timestamps\./);
assert.match(result.stdout, /Export SRT or WebVTT\./);
