# HiTranscript Caption Kit

A small TypeScript library and CLI for turning word-level timestamps into readable transcripts, short-form captions, SRT, and WebVTT.

Use it when an ASR provider gives you timed words but leaves caption grouping, punctuation spacing, speaker boundaries, and subtitle exports to your application.

Built by [HiTranscript](https://hitranscript.com/) — transcribe videos and audio with speaker detection, word-level timestamps, and subtitle exports.

> Pre-release: the package is not published to npm yet. Install it from a local checkout for now.

## Features

- Standard captions that prefer sentence boundaries.
- Short phrase-level captions for social video.
- Speaker-aware and pause-aware transcript paragraphs.
- Natural spacing for English and CJK text.
- SRT, WebVTT, plain-text, and JSON output.
- No runtime dependencies.

## Quick start

```bash
npm install
npm run build
node dist/cli.js examples/words.json --format srt
```

Write the result to a file:

```bash
node dist/cli.js examples/words.json --style social --format vtt --output captions.vtt
```

The CLI also accepts JSON from standard input by using `-` as the input path.

## Input format

Pass either an array of timed words or an object with a `words` array:

```json
{
  "words": [
    { "text": "Hello", "start": 0, "end": 0.4, "speaker": "S1" },
    { "text": "world.", "start": 0.5, "end": 1, "speaker": "S1" }
  ]
}
```

Times are expressed in seconds. Words must be in chronological order.

## Library usage

```ts
import {
  createCaptionCues,
  formatTranscript,
  toSrt,
} from "@hitranscript/caption-kit";

const words = [
  { text: "Hello", start: 0, end: 0.4, speaker: "S1" },
  { text: "world.", start: 0.5, end: 1, speaker: "S1" },
];

const cues = createCaptionCues(words, { style: "standard" });
const srt = toSrt(cues);
const transcript = formatTranscript(words, {
  includeSpeakers: true,
  speakerNames: { S1: "Host" },
});
```

`createCaptionCues` accepts optional `maxWords`, `maxChars`, `maxDuration`, and `maxGap` limits. A speaker change always starts a new cue.

## CLI options

```text
--format <json|srt|vtt|txt>  Output format (default: srt)
--style <standard|social>    Caption style (default: standard)
--output, -o <path>          Write to a file instead of stdout
--speakers                   Include speaker labels in TXT output
--help, -h                   Show help
```

## Development

```bash
npm test
npm run typecheck
npm run build
npm run test:cli
```

## License

MIT © HiTranscript contributors
