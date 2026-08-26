export interface TimedWord {
  text: string;
  start: number;
  end: number;
  speaker?: string;
}

export interface CaptionCue {
  start: number;
  end: number;
  text: string;
  speaker?: string;
}

export type CaptionStyle = "standard" | "social";

export interface CaptionOptions {
  style?: CaptionStyle;
  maxWords?: number;
  maxChars?: number;
  maxDuration?: number;
  maxGap?: number;
}

export interface TranscriptOptions {
  includeSpeakers?: boolean;
  paragraphGap?: number;
  speakerNames?: Readonly<Record<string, string>>;
}
