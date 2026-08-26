import { endsSentence, joinTokens } from "./text.js";
import type { CaptionCue, CaptionOptions, TimedWord } from "./types.js";
import { validateWords } from "./validate.js";

interface ResolvedCaptionOptions {
  style: "standard" | "social";
  maxWords: number;
  maxChars: number;
  maxDuration: number;
  maxGap: number;
}

function positiveNumber(value: number, label: string): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${label} must be a finite number greater than zero`);
  }
  return value;
}

function positiveInteger(value: number, label: string): number {
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError(`${label} must be a positive integer`);
  }
  return value;
}

function resolveOptions(options: CaptionOptions): ResolvedCaptionOptions {
  const style = options.style ?? "standard";
  if (style !== "standard" && style !== "social") {
    throw new RangeError('style must be either "standard" or "social"');
  }

  return {
    style,
    maxWords: positiveInteger(options.maxWords ?? (style === "social" ? 4 : 12), "maxWords"),
    maxChars: positiveNumber(options.maxChars ?? (style === "social" ? 28 : 84), "maxChars"),
    maxDuration: positiveNumber(
      options.maxDuration ?? (style === "social" ? 2.5 : 7),
      "maxDuration",
    ),
    maxGap: positiveNumber(options.maxGap ?? 1.25, "maxGap"),
  };
}

export function createCaptionCues(
  words: readonly TimedWord[],
  options: CaptionOptions = {},
): CaptionCue[] {
  validateWords(words);
  if (words.length === 0) return [];

  const resolved = resolveOptions(options);
  const cues: CaptionCue[] = [];
  let current: TimedWord[] = [];

  const flush = (): void => {
    const first = current[0];
    const last = current.at(-1);
    if (first === undefined || last === undefined) return;

    const base = {
      start: first.start,
      end: last.end,
      text: joinTokens(current.map((word) => word.text)),
    };
    cues.push(first.speaker === undefined ? base : { ...base, speaker: first.speaker });
    current = [];
  };

  for (const word of words) {
    const first = current[0];
    const previous = current.at(-1);
    const candidateText = joinTokens([...current.map((item) => item.text), word.text]);
    const exceedsLimit =
      first !== undefined &&
      (current.length >= resolved.maxWords ||
        candidateText.length > resolved.maxChars ||
        word.end - first.start > resolved.maxDuration);
    const crossesBoundary =
      previous !== undefined &&
      (word.speaker !== previous.speaker || word.start - previous.end > resolved.maxGap);

    if (current.length > 0 && (exceedsLimit || crossesBoundary)) flush();
    current.push(word);

    if (resolved.style === "standard" && endsSentence(word.text)) flush();
  }

  flush();
  return cues;
}
