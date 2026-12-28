/** In alphabetical order by name, which is how they are listed. */
export const LOCALES = [
  "da",
  "de",
  "en",
  "es",
  "fr",
  "it",
  "nl",
  "nb",
  "nn",
  "pl",
  "pt",
  "fi",
  "sv",
  "tr",
  "uk",
] as const;
export type Locale = (typeof LOCALES)[number];

/** Each language in its own words, so it can be found from any other one. */
export const LOCALE_NAMES: Record<Locale, string> = {
  da: "Dansk",
  de: "Deutsch",
  en: "English",
  es: "Español",
  fr: "Français",
  it: "Italiano",
  nl: "Nederlands",
  nb: "Norsk bokmål",
  nn: "Norsk nynorsk",
  pl: "Polski",
  pt: "Português (Brasil)",
  fi: "Suomi",
  sv: "Svenska",
  tr: "Türkçe",
  uk: "Українська",
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Picks the first supported language from a browser's preference list. */
export function matchLocale(preferred: readonly string[]): Locale {
  for (const tag of preferred) {
    const base = tag.toLowerCase().split("-")[0];
    if (base === "no") return "nb";
    if (isLocale(base)) return base;
  }
  return "en";
}

/** Replaces `{key}` placeholders. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
