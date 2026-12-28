// Keeps a copy of the app on the device, so it works without a connection.
// `scripts/offline.mjs` puts the list of files in here after each build.
const { version, files } = __BUILD__;

// Each language has its own address for this script, and saves only its pages.
const LOCALE = new URL(location.href).searchParams.get("locale") ?? "en";
const PREFIX = "read-right-";
const NAME = `${PREFIX}${LOCALE}-${version}`;
const SLOW_MS = 4000;

/**
 * Saves all of this version or nothing. Just after a deploy the server can
 * still send some files from the version before. Those fail the integrity check,
 * the copy already here stays, and the browser tries again on a later visit.
 */
async function save() {
  const cache = await caches.open(NAME);
  const wanted = files.filter(([url]) => {
    const page = url.match(/^\/([a-z]{2})\//);
    return !page || page[1] === LOCALE;
  });
  try {
    await Promise.all(
      wanted.map(async ([url, integrity]) =>
        cache.put(url, await fetch(url, { integrity, cache: "no-cache" })),
      ),
    );
  } catch (error) {
    await caches.delete(NAME);
    throw error;
  }
  await self.skipWaiting();
}

async function removeOthers() {
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => name.startsWith(PREFIX) && name !== NAME)
      .map((name) => caches.delete(name)),
  );
}

/** The newest page when there is a connection, otherwise the saved one. */
async function page(request) {
  const cache = await caches.open(NAME);
  const saved = await cache.match(request, { ignoreSearch: true });
  // The start address only leads to a language, so there is nothing new to wait for.
  if (saved && new URL(request.url).pathname === "/") return saved;
  const latest = fetch(request);
  if (!saved) return latest.catch(() => Response.redirect(`/${LOCALE}/`));
  return Promise.race([
    latest.catch(() => saved),
    new Promise((resolve) => setTimeout(resolve, SLOW_MS, saved)),
  ]);
}

/** File names change with their content, so a saved one is never out of date. */
async function file(request) {
  const cache = await caches.open(NAME);
  return (await cache.match(request)) ?? fetch(request);
}

self.addEventListener("install", (event) => event.waitUntil(save()));
self.addEventListener("activate", (event) => event.waitUntil(removeOthers()));
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(request.mode === "navigate" ? page(request) : file(request));
});
