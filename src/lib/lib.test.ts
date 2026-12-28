import { describe, expect, it } from "vitest";
import { axisTicks, fraction } from "./chart";
import { fill, matchLocale } from "./i18n";
import { DEFAULTS, checkReason } from "./store";
import {
  cleanExtract,
  countWords,
  firstPart,
  readingMinutes,
  scrollDistance,
  wordsPerMinute,
} from "./text";

describe("matchLocale", () => {
  it("takes the first supported language", () => {
    expect(matchLocale(["is-IS", "sv-SE", "en"])).toBe("sv");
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
  const check = {
    at: 0,
    locale: "nb" as const,
    wpm: 100,
    correct: 3,
    practicedMs: 2 * hour,
    set: 0,
  };
  expect(checkReason(DEFAULTS, "nb")).toBe("checkFirst");
  expect(checkReason({ ...DEFAULTS, days: { a: hour } }, "nb")).toBe("checkMissed");
  expect(checkReason({ ...DEFAULTS, days: { a: 6 * hour }, checks: [check] }, "nb")).toBe(null);
  expect(checkReason({ ...DEFAULTS, days: { a: 7 * hour }, checks: [check] }, "nb")).toBe(
    "checkDue",
  );
  // Each language has its own tests.
  expect(checkReason({ ...DEFAULTS, days: { a: 2 * hour }, checks: [check] }, "en")).toBe(
    "checkMissed",
  );
});

it("scrolls in proportion to speed, text size and time", () => {
  expect(scrollDistance(60, 50, 1000)).toBeCloseTo(110);
  expect(scrollDistance(120, 50, 1000)).toBeCloseTo(220);
  expect(scrollDistance(60, 100, 500)).toBeCloseTo(110);
});

describe("axisTicks", () => {
  it("gives a few round values with room around the results", () => {
    for (const values of [
      [100, 115],
      [80, 80],
      [12, 14],
      [60, 240],
      [95, 310, 140],
    ]) {
      const ticks = axisTicks(values);
      expect(ticks.length).toBeGreaterThanOrEqual(3);
      expect(ticks.length).toBeLessThanOrEqual(6);
      expect(ticks[0]).toBeLessThan(Math.min(...values));
      expect(ticks.at(-1)).toBeGreaterThan(Math.max(...values));
      expect(ticks.every((tick) => tick >= 0 && tick % 10 === 0)).toBe(true);
    }
  });
});

describe("fraction", () => {
  it("places a value between two others", () => {
    expect(fraction(15, 10, 20)).toBe(0.5);
    expect(fraction(10, 10, 10)).toBe(0.5);
  });
});

describe("readingMinutes", () => {
  it("follows the speed and is never zero", () => {
    expect(readingMinutes("a".repeat(4190), 80)).toBe(10);
    expect(readingMinutes("a".repeat(4190), 160)).toBe(5);
    expect(readingMinutes("Hei", 80)).toBe(1);
  });
});

describe("firstPart", () => {
  it("stops after the paragraph that reaches the limit", () => {
    expect(firstPart("a b c\nd e f\ng h", 4)).toBe("a b c\nd e f");
    expect(firstPart("a b c\nd e f", 3)).toBe("a b c");
    expect(firstPart("a b\nc", 10)).toBe("a b\nc");
  });
});
