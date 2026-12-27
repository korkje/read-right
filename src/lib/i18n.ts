export const LOCALES = ["en", "nb", "nn", "sv", "da", "de", "nl", "fr", "es"] as const;
export type Locale = (typeof LOCALES)[number];

/** Each language in its own words, so it can be found from any other one. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  nb: "Norsk bokmål",
  nn: "Norsk nynorsk",
  sv: "Svenska",
  da: "Dansk",
  de: "Deutsch",
  nl: "Nederlands",
  fr: "Français",
  es: "Español",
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
