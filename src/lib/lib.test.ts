import { describe, expect, it } from "vitest";
import { fill, matchLocale } from "./i18n";
import { DEFAULTS, checkReason } from "./store";
import { cleanExtract, countWords, scrollDistance, wordsPerMinute } from "./text";

describe("matchLocale", () => {
  it("takes the first supported language", () => {
    expect(matchLocale(["fi-FI", "sv-SE", "en"])).toBe("sv");
  });
  it("tells bokmål and nynorsk apart, with bokmål for plain Norwegian", () => {
    for (const tag of ["no", "nb-NO"]) expect(matchLocale([tag])).toBe("nb");
    expect(matchLocale(["nn-NO", "nb-NO"])).toBe("nn");
  });
  it("falls back to English", () => {
    expect(matchLocale(["ja"])).toBe("en");
  });
});

it("fills placeholders", () => {
  expect(fill("{n} of 3 {x}", { n: 0 })).toBe("0 of 3 {x}");
});

it("measures reading speed", () => {
  expect(countWords("Est-elle allée au café ?")).toBe(4);
  expect(wordsPerMinute(50, 30_000)).toBe(100);
});

it("removes headings from Wikipedia text", () => {
  expect(cleanExtract("Intro.\n\n\n== History ==\nMore.\n=== See also ===\n")).toBe("Intro. More.");
});

it("suggests a check before practice, and after five more hours of it", () => {
  const hour = 3_600_000;
  const check = { at: 0, locale: "nb" as const, wpm: 100, correct: 3, practicedMs: 2 * hour, set: 0 as const };
  expect(checkReason(DEFAULTS)).toBe("checkFirst");
  expect(checkReason({ ...DEFAULTS, days: { a: hour } })).toBe("checkMissed");
  expect(checkReason({ ...DEFAULTS, days: { a: 6 * hour }, checks: [check] })).toBe(null);
  expect(checkReason({ ...DEFAULTS, days: { a: 7 * hour }, checks: [check] })).toBe("checkDue");
});

it("scrolls in proportion to speed, text size and time", () => {
  expect(scrollDistance(60, 50, 1000)).toBeCloseTo(150);
  expect(scrollDistance(120, 50, 1000)).toBeCloseTo(300);
  expect(scrollDistance(60, 100, 500)).toBeCloseTo(150);
});
