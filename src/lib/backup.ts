import { LOCALES } from "./i18n";
import {
  CHECK_SIZE,
  type Check,
  clamp,
  type Data,
  dayKey,
  DEFAULTS,
  type SavedText,
  SIZE,
  SPEED,
} from "./store";

const APP = "read-right";

/** What a copy holds. The rest is about the device, not the person. */
type Copy = Omit<Data, "installHidden">;

export function toBackup(data: Data): string {
  // JSON leaves out what is undefined.
  const copy = { ...data, installHidden: undefined };
  return JSON.stringify({ app: APP, version: 1, data: copy });
}

export function backupName(date = new Date()): string {
  return `${APP}-${dayKey(date)}.json`;
}

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isAmount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;
const isString = (value: unknown): value is string => typeof value === "string";
const isOptional = (value: unknown) => value === undefined || isString(value);

const isText = (value: unknown): value is SavedText =>
  isObject(value) &&
  [value.id, value.title, value.text].every(isString) &&
  [value.source, value.credit].every(isOptional) &&
  (value.source === undefined || /^https:\/\//.test(value.source as string)) &&
  (value.fresh === undefined || typeof value.fresh === "boolean");

const isCheck = (value: unknown): value is Check =>
  isObject(value) &&
  (LOCALES as readonly unknown[]).includes(value.locale) &&
  [value.at, value.wpm, value.correct, value.practicedMs, value.set].every(isAmount);

const isAmounts = (value: unknown): value is Record<string, number> =>
  isObject(value) && Object.values(value).every(isAmount);

const isList = <T>(value: unknown, isItem: (item: unknown) => item is T): value is T[] =>
  Array.isArray(value) && value.every(isItem);

/** Reads a copy, or returns null if the file is something else or damaged. */
export function fromBackup(file: string): Copy | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(file);
  } catch {
    return null;
  }
  if (!isObject(parsed) || parsed.app !== APP || !isObject(parsed.data)) return null;
  // An older copy can lack what was added since.
  const data: Fields = { ...DEFAULTS, ...parsed.data };
  const { speed, size, checkSize, texts, currentId, positions, finished, days, checks } = data;
  if (
    !isAmount(speed) ||
    !isAmount(size) ||
    !isAmount(checkSize) ||
    !isList(texts, isText) ||
    !(currentId === null || isString(currentId)) ||
    !isAmounts(positions) ||
    !isList(finished, isString) ||
    !isAmounts(days) ||
    !isList(checks, isCheck)
  ) {
    return null;
  }
  return {
    speed: clamp(speed, SPEED),
    size: clamp(size, SIZE),
    checkSize: clamp(checkSize, CHECK_SIZE),
    texts,
    currentId,
    positions,
    finished,
    days,
    checks,
  };
}
