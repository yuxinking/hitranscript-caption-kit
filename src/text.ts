const CJK_AT_END = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]$/u;
const CJK_AT_START = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const CLOSING_PUNCTUATION = /^[,.;:!?%…。，！？；：、)\]】》」』]/u;
const OPENING_PUNCTUATION = /[(\[【《「『]$/u;

export function joinTokens(tokens: readonly string[]): string {
  let result = "";

  for (const rawToken of tokens) {
    const token = rawToken.trim();
    if (!token) continue;

    const needsSpace =
      result.length > 0 &&
      !CLOSING_PUNCTUATION.test(token) &&
      !OPENING_PUNCTUATION.test(result) &&
      !(CJK_AT_END.test(result) && CJK_AT_START.test(token));

    result += `${needsSpace ? " " : ""}${token}`;
  }

  return result;
}

export function endsSentence(text: string): boolean {
  return /[.!?。！？…]["'”’）】》」』]*$/u.test(text.trim());
}
