import type { CaptionCue, TimedWord } from "./types.js";

function assertFiniteNonNegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new TypeError(`${label} must be a finite, non-negative number`);
  }
}

export function validateWords(words: readonly TimedWord[]): void {
  let previousStart = -1;

  for (const [index, word] of words.entries()) {
    if (typeof word.text !== "string" || word.text.trim().length === 0) {
      throw new TypeError(`words[${index}].text must not be empty`);
    }

    assertFiniteNonNegative(word.start, `words[${index}].start`);
    assertFiniteNonNegative(word.end, `words[${index}].end`);

    if (word.end < word.start) {
      throw new RangeError(`words[${index}].end must be greater than or equal to start`);
    }

    if (word.start < previousStart) {
      throw new RangeError("words must be in chronological order");
    }

    previousStart = word.start;
  }
}

export function validateCues(cues: readonly CaptionCue[]): void {
  let previousStart = -1;

  for (const [index, cue] of cues.entries()) {
    assertFiniteNonNegative(cue.start, `cues[${index}].start`);
    assertFiniteNonNegative(cue.end, `cues[${index}].end`);

    if (cue.end < cue.start) {
      throw new RangeError(`cues[${index}].end must be greater than or equal to start`);
    }
    if (cue.start < previousStart) {
      throw new RangeError("cues must be in chronological order");
    }
    if (cue.text.trim().length === 0) {
      throw new TypeError(`cues[${index}].text must not be empty`);
    }

    previousStart = cue.start;
  }
}
