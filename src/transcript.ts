import { joinTokens } from "./text.js";
import type { TimedWord, TranscriptOptions } from "./types.js";
import { validateWords } from "./validate.js";

const DEFAULT_PARAGRAPH_GAP = 1.5;

export function formatTranscript(
  words: readonly TimedWord[],
  options: TranscriptOptions = {},
): string {
  validateWords(words);
  if (words.length === 0) return "";

  const paragraphGap = options.paragraphGap ?? DEFAULT_PARAGRAPH_GAP;
  if (!Number.isFinite(paragraphGap) || paragraphGap < 0) {
    throw new RangeError("paragraphGap must be a finite, non-negative number");
  }

  const paragraphs: TimedWord[][] = [];
  let current: TimedWord[] = [];

  for (const word of words) {
    const previous = current.at(-1);
    const speakerChanged = previous !== undefined && previous.speaker !== word.speaker;
    const longPause = previous !== undefined && word.start - previous.end >= paragraphGap;

    if (current.length > 0 && (speakerChanged || longPause)) {
      paragraphs.push(current);
      current = [];
    }
    current.push(word);
  }
  if (current.length > 0) paragraphs.push(current);

  return paragraphs
    .map((paragraph) => {
      const text = joinTokens(paragraph.map((word) => word.text));
      const speaker = paragraph[0]?.speaker;

      if (!options.includeSpeakers || speaker === undefined) return text;
      return `${options.speakerNames?.[speaker] ?? speaker}: ${text}`;
    })
    .join("\n\n");
}
