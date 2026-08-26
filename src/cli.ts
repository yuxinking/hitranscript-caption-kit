#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import { createCaptionCues } from "./captions.js";
import { toSrt, toWebVtt } from "./export.js";
import { formatTranscript } from "./transcript.js";
import type { CaptionStyle, TimedWord } from "./types.js";

type OutputFormat = "json" | "srt" | "txt" | "vtt";

interface CliOptions {
  input: string;
  output?: string;
  format: OutputFormat;
  style: CaptionStyle;
  includeSpeakers: boolean;
}

const HELP = `Usage: hitranscript-caption <input.json|-> [options]

Options:
  --format <json|srt|vtt|txt>  Output format (default: srt)
  --style <standard|social>    Caption style (default: standard)
  --output, -o <path>          Write to a file instead of stdout
  --speakers                   Include speaker labels in TXT output
  --help, -h                   Show this help

Input may be a JSON array of timed words or an object with a "words" array.`;

function valueAfter(args: readonly string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("-")) {
    throw new Error(`${flag} requires a value`);
  }
  return value;
}

export function parseArgs(args: readonly string[]): CliOptions | { help: true } {
  if (args.includes("--help") || args.includes("-h")) return { help: true };

  let input: string | undefined;
  let output: string | undefined;
  let format: OutputFormat = "srt";
  let style: CaptionStyle = "standard";
  let includeSpeakers = false;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === undefined) continue;

    if (arg === "--format") {
      const value = valueAfter(args, index, arg);
      if (!(["json", "srt", "txt", "vtt"] as const).includes(value as OutputFormat)) {
        throw new Error(`Unsupported format: ${value}`);
      }
      format = value as OutputFormat;
      index += 1;
    } else if (arg === "--style") {
      const value = valueAfter(args, index, arg);
      if (value !== "standard" && value !== "social") {
        throw new Error(`Unsupported style: ${value}`);
      }
      style = value;
      index += 1;
    } else if (arg === "--output" || arg === "-o") {
      output = valueAfter(args, index, arg);
      index += 1;
    } else if (arg === "--speakers") {
      includeSpeakers = true;
    } else if (arg.startsWith("-") && arg !== "-") {
      throw new Error(`Unknown option: ${arg}`);
    } else if (input === undefined) {
      input = arg;
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  if (input === undefined) throw new Error("An input JSON path or - is required");

  return output === undefined
    ? { input, format, style, includeSpeakers }
    : { input, output, format, style, includeSpeakers };
}

function parseWords(json: string): TimedWord[] {
  const parsed: unknown = JSON.parse(json);
  if (Array.isArray(parsed)) return parsed as TimedWord[];
  if (typeof parsed === "object" && parsed !== null && Array.isArray((parsed as { words?: unknown }).words)) {
    return (parsed as { words: TimedWord[] }).words;
  }
  throw new TypeError('Input JSON must be an array or an object with a "words" array');
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}

export async function runCli(args: readonly string[]): Promise<void> {
  const options = parseArgs(args);
  if ("help" in options) {
    process.stdout.write(`${HELP}\n`);
    return;
  }

  const json = options.input === "-" ? await readStdin() : await readFile(options.input, "utf8");
  const words = parseWords(json);
  const cues = createCaptionCues(words, { style: options.style });

  const content =
    options.format === "srt"
      ? toSrt(cues)
      : options.format === "vtt"
        ? toWebVtt(cues)
        : options.format === "txt"
          ? `${formatTranscript(words, { includeSpeakers: options.includeSpeakers })}\n`
          : `${JSON.stringify(cues, null, 2)}\n`;

  if (options.output === undefined) process.stdout.write(content);
  else await writeFile(options.output, content, "utf8");
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli(process.argv.slice(2)).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`hitranscript-caption: ${message}\n`);
    process.exitCode = 1;
  });
}
