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

/** An average word with its space, relative to the text size. Measured in the stories. */
const WORD_WIDTH_EM = 2.2;

/**
 * How far the practice text moves. The speed is in average words per minute:
 * following the real words instead would make the text rush past at long ones.
 */
export function scrollDistance(speed: number, textSize: number, ms: number): number {
  return WORD_WIDTH_EM * textSize * (speed / 60_000) * ms;
}

/** An average letter, space or sign, relative to the text size. Measured in five languages. */
const CHARACTER_WIDTH_EM = 0.42;

/** About how long the practice text takes to pass, never less than a minute. */
export function readingMinutes(text: string, speed: number): number {
  return Math.max(1, Math.round((text.length * CHARACTER_WIDTH_EM) / (WORD_WIDTH_EM * speed)));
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

/** The start of an extract: whole paragraphs, up to the one that reaches `words`. */
export function firstPart(extract: string, words: number): string {
  const lines = extract.split("\n");
  let count = 0;
  const end = lines.findIndex((line) => (count += splitWords(line).length) >= words);
  return end < 0 ? extract : lines.slice(0, end + 1).join("\n");
}
