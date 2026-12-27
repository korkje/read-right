import { expect, test } from "vitest";
import { backupName, fromBackup, toBackup } from "./backup";
import { type Data, DEFAULTS } from "./store";

const data: Data = {
  ...DEFAULTS,
  speed: 90,
  texts: [{ id: "own-1", title: "A", text: "b c", source: "https://nb.wikipedia.org/wiki/A" }],
  currentId: "own-1",
  positions: { "own-1": 1 },
  finished: ["own-1"],
  days: { "2026-12-27": 5000 },
  checks: [{ at: 1, locale: "nb", wpm: 80, correct: 3, practicedMs: 0, set: 1 }],
  installHidden: true,
};
const file = (change: object) =>
  JSON.stringify({ app: "read-right", version: 1, data: { ...data, ...change } });

test("a copy comes back the same, without what belongs to the device", () => {
  expect(toBackup(data)).not.toContain("installHidden");
  expect(fromBackup(toBackup(data))).toEqual({ ...data, installHidden: undefined });
});

test("an older copy gets the defaults for what it lacks", () => {
  const copy = fromBackup('{"app":"read-right","version":1,"data":{"speed":50}}');
  expect(copy).toMatchObject({ speed: 50, checks: [], size: DEFAULTS.size });
});

test("numbers outside the range are brought into it", () => {
  expect(fromBackup(file({ speed: 9999, size: 1 }))).toMatchObject({ speed: 300, size: 32 });
});

test.each([
  ["not JSON", "hello"],
  ["empty", ""],
  ["null", "null"],
  ["another app", '{"app":"other","data":{}}'],
  ["wrong list", file({ texts: {} })],
  ["text without words", file({ texts: [{ id: "a", title: "b" }] })],
  ["unsafe link", file({ texts: [{ id: "a", title: "b", text: "c", source: "javascript:1" }] })],
  ["unknown language", file({ checks: [{ ...data.checks[0], locale: "xx" }] })],
  ["negative time", file({ days: { "2026-12-27": -1 } })],
  ["text as speed", file({ speed: "fast" })],
])("refuses %s", (_, content) => {
  expect(fromBackup(content)).toBeNull();
});

test("the file name has the date", () => {
  expect(backupName(new Date(2026, 0, 5))).toBe("read-right-2026-01-05.json");
});
