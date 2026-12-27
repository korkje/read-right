import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const hash = (content) => createHash("sha256").update(content).digest("base64");

/** Writes the service worker, with a list of every built file and its hash. */
export function offline() {
  return {
    name: "offline",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const root = fileURLToPath(dir);
        const entries = await readdir(root, { recursive: true, withFileTypes: true });
        const files = await Promise.all(
          entries
            .filter((entry) => entry.isFile() && entry.name !== "sw.js")
            .map(async (entry) => {
              const file = path.join(entry.parentPath, entry.name);
              const url = "/" + path.relative(root, file).split(path.sep).join("/");
              return [url.replace(/index\.html$/, ""), `sha256-${hash(await readFile(file))}`];
            }),
        );
        files.sort(([a], [b]) => (a < b ? -1 : 1));
        const template = await readFile(new URL("../src/sw.js", import.meta.url), "utf8");
        const version = hash(template + JSON.stringify(files)).slice(0, 12);
        const build = JSON.stringify({ version, files });
        await writeFile(
          path.join(root, "sw.js"),
          template.replace("__BUILD__", () => build),
        );
      },
    },
  };
}
