export function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

export function countWords(text: string): number {
  // Tokens with no letter or digit (French " ?", lone dashes) are not words.
  return splitWords(text).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

export function wordsPerMinute(words: number, ms: number): number {
  return ms > 0 ? words / (ms / 60_000) : 0;
}

/** Turns Wikipedia's plain-text extract into running prose. */
export function cleanExtract(extract: string): string {
  return extract
    .split("\n")
    .filter((line) => !/^\s*=+.*=+\s*$/.test(line))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
