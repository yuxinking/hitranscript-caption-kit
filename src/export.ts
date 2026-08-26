import type { CaptionCue } from "./types.js";
import { validateCues } from "./validate.js";

function formatTimestamp(seconds: number, decimalSeparator: "," | "."): string {
  const milliseconds = Math.round(seconds * 1000);
  const hours = Math.floor(milliseconds / 3_600_000);
  const minutes = Math.floor((milliseconds % 3_600_000) / 60_000);
  const secs = Math.floor((milliseconds % 60_000) / 1000);
  const millis = milliseconds % 1000;

  return [hours, minutes, secs]
    .map((part) => part.toString().padStart(2, "0"))
    .join(":")
    .concat(decimalSeparator, millis.toString().padStart(3, "0"));
}

export function toSrt(cues: readonly CaptionCue[]): string {
  validateCues(cues);
  if (cues.length === 0) return "";

  return `${cues
    .map(
      (cue, index) =>
        `${index + 1}\n${formatTimestamp(cue.start, ",")} --> ${formatTimestamp(cue.end, ",")}\n${cue.text}`,
    )
    .join("\n\n")}\n`;
}

export function toWebVtt(cues: readonly CaptionCue[]): string {
  validateCues(cues);
  if (cues.length === 0) return "WEBVTT\n";

  return `WEBVTT\n\n${cues
    .map(
      (cue) =>
        `${formatTimestamp(cue.start, ".")} --> ${formatTimestamp(cue.end, ".")}\n${cue.text}`,
    )
    .join("\n\n")}\n`;
}

export function toPlainText(cues: readonly CaptionCue[]): string {
  validateCues(cues);
  if (cues.length === 0) return "";
  return `${cues.map((cue) => cue.text).join("\n")}\n`;
}
