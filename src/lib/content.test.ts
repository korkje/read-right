import { describe, expect, it } from "vitest";
import { dictionaries } from "@/content";
import en from "@/content/en";
import { LOCALES } from "./i18n";
import { countWords } from "./text";

/** Every string in a dictionary, by path. */
function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) => strings(child, `${path}/${key}`));
}

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe.each(LOCALES)("%s", (locale) => {
  const dictionary = dictionaries[locale];

  it("has the same strings and placeholders as English", () => {
    // Each language has its own stories.
    const own = new Map(strings(dictionary).filter(([path]) => !path.startsWith("/stories/")));
    const english = strings(en).filter(([path]) => !path.startsWith("/stories/"));
    expect([...own.keys()].sort()).toEqual(english.map(([path]) => path).sort());
    for (const [path, text] of english) {
      expect(own.get(path)?.trim(), path).toBeTruthy();
      expect(placeholders(own.get(path)!), path).toEqual(placeholders(text));
    }
  });

  it("has at least three stories, with different ids", () => {
    const ids = dictionary.stories.map((story) => story.id);
    expect(ids.length).toBeGreaterThanOrEqual(3);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has twelve check texts of similar length with the same answers as English", () => {
    expect(dictionary.checkTexts).toHaveLength(12);
    expect(dictionary.checkTexts.map((text) => text.answer)).toEqual(
      en.checkTexts.map((text) => text.answer),
    );
    for (const { text } of dictionary.checkTexts) {
      expect(countWords(text), text).toBeGreaterThanOrEqual(35);
      expect(countWords(text), text).toBeLessThanOrEqual(58);
    }
  });
});
