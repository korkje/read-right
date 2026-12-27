import type { Locale } from "./i18n";
import type { SavedText } from "./store";
import { cleanExtract, firstPart } from "./text";

/** A connection that hangs is given up after this long. */
const TIMEOUT_MS = 15_000;

/** About a day's practice at the starting speed. */
const FRESH_WORDS = 1500;

const host = (locale: Locale) => `https://${locale === "nb" ? "no" : locale}.wikipedia.org`;

async function query<T>(locale: Locale, params: Record<string, string>): Promise<T> {
  const search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    origin: "*",
    ...params,
  });
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${host(locale)}/w/api.php?${search}`, { signal: abort.signal });
    if (!response.ok) throw new Error(`Wikipedia answered ${response.status}`);
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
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

const articleId = (locale: Locale, pageid: number) => `wiki-${locale}-${pageid}`;

/** The start of an article on a pleasant subject, one not read before if any is left. */
export async function fetchFresh(locale: Locale, seen: string[]): Promise<SavedText> {
  const { default: topics } = await import("@/content/topics.json");
  const all: WikiHit[] = topics[locale];
  const unseen = all.filter((hit) => !seen.includes(articleId(locale, hit.pageid)));
  const choices = unseen.length > 0 ? unseen : all;
  const hit = choices[Math.floor(Math.random() * choices.length)];
  return { ...(await fetchArticle(locale, hit, FRESH_WORDS)), fresh: true };
}

export async function fetchArticle(
  locale: Locale,
  hit: WikiHit,
  words = Infinity,
): Promise<SavedText> {
  const result = await query<{ query: { pages: { extract?: string }[] } }>(locale, {
    prop: "extracts",
    explaintext: "1",
    pageids: String(hit.pageid),
  });
  const text = cleanExtract(firstPart(result.query.pages[0]?.extract ?? "", words));
  if (!text) throw new Error("The article has no text");
  return {
    id: articleId(locale, hit.pageid),
    title: hit.title,
    text,
    source: `${host(locale)}/?curid=${hit.pageid}`,
  };
}
