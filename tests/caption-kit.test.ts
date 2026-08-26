import { describe, expect, it } from "vitest";

import {
  createCaptionCues,
  formatTranscript,
  toPlainText,
  toSrt,
  toWebVtt,
  validateWords,
  type TimedWord,
} from "../src/index.js";

describe("validateWords", () => {
  it("rejects timestamps that move backwards", () => {
    const words: TimedWord[] = [
      { text: "first", start: 1, end: 2 },
      { text: "second", start: 0.5, end: 1 },
    ];

    expect(() => validateWords(words)).toThrow(/chronological order/i);
  });

  it("rejects a word whose end precedes its start", () => {
    expect(() => validateWords([{ text: "broken", start: 2, end: 1 }])).toThrow(
      /end must be greater/i,
    );
  });
});

describe("formatTranscript", () => {
  it("creates speaker-aware paragraphs with natural English and CJK spacing", () => {
    const words: TimedWord[] = [
      { text: "Hello", start: 0, end: 0.4, speaker: "S1" },
      { text: "world", start: 0.5, end: 0.9, speaker: "S1" },
      { text: ".", start: 0.9, end: 1, speaker: "S1" },
      { text: "你", start: 1.5, end: 1.8, speaker: "S2" },
      { text: "好", start: 1.8, end: 2.1, speaker: "S2" },
      { text: "！", start: 2.1, end: 2.2, speaker: "S2" },
    ];

    expect(
      formatTranscript(words, {
        includeSpeakers: true,
        speakerNames: { S1: "Alice", S2: "Bob" },
      }),
    ).toBe("Alice: Hello world.\n\nBob: 你好！");
  });

  it("starts a new paragraph after a long pause", () => {
    const words: TimedWord[] = [
      { text: "One", start: 0, end: 0.4 },
      { text: "thought.", start: 0.5, end: 1 },
      { text: "Another", start: 3, end: 3.4 },
      { text: "thought.", start: 3.5, end: 4 },
    ];

    expect(formatTranscript(words, { paragraphGap: 1.5 })).toBe(
      "One thought.\n\nAnother thought.",
    );
  });
});

describe("createCaptionCues", () => {
  const words: TimedWord[] = [
    { text: "A", start: 0, end: 0.3, speaker: "S1" },
    { text: "clear", start: 0.3, end: 0.7, speaker: "S1" },
    { text: "first", start: 0.7, end: 1, speaker: "S1" },
    { text: "sentence.", start: 1, end: 1.5, speaker: "S1" },
    { text: "Then", start: 2, end: 2.3, speaker: "S1" },
    { text: "a", start: 2.3, end: 2.5, speaker: "S1" },
    { text: "second", start: 2.5, end: 2.9, speaker: "S1" },
    { text: "one.", start: 2.9, end: 3.4, speaker: "S1" },
  ];

  it("uses sentence boundaries in standard mode", () => {
    expect(createCaptionCues(words, { style: "standard" })).toEqual([
      { start: 0, end: 1.5, text: "A clear first sentence.", speaker: "S1" },
      { start: 2, end: 3.4, text: "Then a second one.", speaker: "S1" },
    ]);
  });

  it("creates short phrase-level cues in social mode", () => {
    expect(
      createCaptionCues(words, { style: "social", maxWords: 3 }).map(
        ({ start, end, text }) => ({ start, end, text }),
      ),
    ).toEqual([
      { start: 0, end: 1, text: "A clear first" },
      { start: 1, end: 2.5, text: "sentence. Then a" },
      { start: 2.5, end: 3.4, text: "second one." },
    ]);
  });

  it("never carries a speaker change into the same cue", () => {
    const speakerWords: TimedWord[] = [
      { text: "Hi", start: 0, end: 0.3, speaker: "S1" },
      { text: "there.", start: 0.3, end: 0.7, speaker: "S1" },
      { text: "Hello!", start: 0.8, end: 1.2, speaker: "S2" },
    ];

    expect(createCaptionCues(speakerWords, { style: "standard" })).toHaveLength(2);
  });

  it("rejects a fractional maxWords limit", () => {
    expect(() =>
      createCaptionCues(words, { style: "social", maxWords: 2.5 }),
    ).toThrow(/maxWords must be a positive integer/i);
  });
});

describe("caption exports", () => {
  const cues = [
    { start: 1.25, end: 3.5, text: "Hello world." },
    { start: 65.001, end: 67.02, text: "Second cue." },
  ];

  it("exports valid SRT timestamps", () => {
    expect(toSrt(cues)).toBe(
      "1\n00:00:01,250 --> 00:00:03,500\nHello world.\n\n" +
        "2\n00:01:05,001 --> 00:01:07,020\nSecond cue.\n",
    );
  });

  it("exports valid WebVTT timestamps", () => {
    expect(toWebVtt(cues)).toBe(
      "WEBVTT\n\n00:00:01.250 --> 00:00:03.500\nHello world.\n\n" +
        "00:01:05.001 --> 00:01:07.020\nSecond cue.\n",
    );
  });

  it("exports plain text without timestamps", () => {
    expect(toPlainText(cues)).toBe("Hello world.\nSecond cue.\n");
  });
});
