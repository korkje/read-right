import { useSyncExternalStore } from "react";
import type { Locale } from "./i18n";

export type SavedText = {
  id: string;
  title: string;
  text: string;
  source?: string;
  credit?: string;
  /** Picked by the app, so it can make room for the next one once it is read. */
  fresh?: boolean;
};
export type Check = {
  at: number;
  locale: Locale;
  wpm: number;
  correct: number;
  /** Total practice time when the check was taken. */
  practicedMs: number;
  /** Which three of the texts were used. */
  set: number;
};

export type Data = {
  /** Practice speed in average-length words per minute. */
  speed: number;
  /** Practice text size in pixels. */
  size: number;
  /** Text size in the reading test, in pixels at the browser's normal text size. */
  checkSize: number;
  texts: SavedText[];
  currentId: string | null;
  /** Word index reached in each text. */
  positions: Record<string, number>;
  /** Ids of the texts read to the end. */
  finished: string[];
  /** Practice milliseconds per local date (YYYY-MM-DD). */
  days: Record<string, number>;
  checks: Check[];
  /** The front page no longer offers to install the app. */
  installHidden: boolean;
};

/** Phones start smaller, so that more than a couple of words fit. */
export const onPhone = typeof screen !== "undefined" && Math.min(screen.width, screen.height) < 600;

export const DEFAULTS: Data = {
  speed: 70,
  size: onPhone ? 40 : 56,
  checkSize: onPhone ? 24 : 28,
  texts: [],
  currentId: null,
  positions: {},
  finished: [],
  days: {},
  checks: [],
  installHidden: false,
};

export const SPEED = { min: 20, max: 300, step: 10 };
export const SIZE = { min: 32, max: 128, step: 8 };
export const CHECK_SIZE = { min: 24, max: 48, step: 4 };
export const DAILY_GOAL_MS = 20 * 60_000;
export const CHECK_INTERVAL_MS = 5 * 60 * 60_000;

// The app's first name. Changing these keys would lose people's progress.
const KEY = "next-word";
export const LOCALE_KEY = "next-word-locale";

let current: Data | null = null;
let unsaved = false;
const listeners = new Set<() => void>();

function read(): Data {
  if (current) return current;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    unsaved = true;
  }
  try {
    current = raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Data>) } : DEFAULTS;
  } catch {
    current = DEFAULTS;
  }
  return current;
}

type Change = (data: Data) => Partial<Data>;

function store(data: Data): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function show(data: Data): void {
  current = data;
  listeners.forEach((listener) => listener());
}

/** Makes a change and saves it. If storage refuses, it lasts as long as the page. */
export function update(change: Change): void {
  const next = { ...read(), ...change(read()) };
  unsaved = !store(next);
  show(next);
}

/** Makes a change only if it can be saved. Returns whether it was. */
export function updateIfSaved(change: Change): boolean {
  const next = { ...read(), ...change(read()) };
  if (!store(next)) return false;
  unsaved = false;
  show(next);
  return true;
}

/** Whether the latest change is missing from storage. */
export function useUnsaved(): boolean {
  return useSyncExternalStore(subscribe, () => {
    read();
    return unsaved;
  });
}

export function clearAll(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked, so nothing was stored either.
  }
  unsaved = false;
  show(DEFAULTS);
}

function subscribe(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    current = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The saved data. Screens only render in the browser, so it is always there. */
export function useData(): Data {
  return useSyncExternalStore(subscribe, read);
}

export function clamp(value: number, { min, max }: { min: number; max: number }): number {
  return Math.min(max, Math.max(min, value));
}

export function dayKey(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function totalPractice(data: Data): number {
  return Object.values(data.days).reduce((sum, ms) => sum + ms, 0);
}

/** Whether there is anything here that someone would miss. */
export function hasUsed(data: Data): boolean {
  return data.checks.length > 0 || data.texts.length > 0 || totalPractice(data) > 0;
}

/** The tests taken in one language. Results are only comparable within it. */
export function checksIn(data: Data, locale: Locale): Check[] {
  return data.checks.filter((check) => check.locale === locale);
}

/**
 * Why to suggest a reading test now, or null: none taken before practice
 * started, none taken although it has, or enough practice since the last one.
 */
export function checkReason(
  data: Data,
  locale: Locale,
): "checkFirst" | "checkMissed" | "checkDue" | null {
  const last = checksIn(data, locale).at(-1);
  const practiced = totalPractice(data);
  if (!last) return practiced > 0 ? "checkMissed" : "checkFirst";
  return practiced - last.practicedMs >= CHECK_INTERVAL_MS ? "checkDue" : null;
}

export function saveLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // The choice then only lasts as long as the address does.
  }
}
