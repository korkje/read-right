import type { Locale } from "./i18n";
import type { SavedText } from "./store";
import { cleanExtract } from "./text";

const host = (locale: Locale) => `https://${locale === "nb" ? "no" : locale}.wikipedia.org`;

async function query<T>(locale: Locale, params: Record<string, string>): Promise<T> {
  const search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    origin: "*",
    ...params,
  });
  const response = await fetch(`${host(locale)}/w/api.php?${search}`);
  if (!response.ok) throw new Error(`Wikipedia answered ${response.status}`);
  return (await response.json()) as T;
}

export type WikiHit = { pageid: number; title: string };

export async function searchWikipedia(locale: Locale, term: string): Promise<WikiHit[]> {
  const result = await query<{ query?: { search: WikiHit[] } }>(locale, {
    list: "search",
    srsearch: term,
    srlimit: "6",
  });
  return result.query?.search ?? [];
}

export async function fetchArticle(locale: Locale, hit: WikiHit): Promise<SavedText> {
  const result = await query<{ query: { pages: { extract?: string }[] } }>(locale, {
    prop: "extracts",
    explaintext: "1",
    pageids: String(hit.pageid),
  });
  const text = cleanExtract(result.query.pages[0]?.extract ?? "");
  if (!text) throw new Error("The article has no text");
  return {
    id: `wiki-${locale}-${hit.pageid}`,
    title: hit.title,
    text,
    source: `${host(locale)}/?curid=${hit.pageid}`,
  };
}
