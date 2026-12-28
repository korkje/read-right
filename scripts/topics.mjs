// Finds the Wikipedia articles behind "Something new" and writes them to
// src/content/topics.json. Run it after changing the list: node scripts/topics.mjs
import { writeFile } from "node:fs/promises";

// Pleasant, familiar subjects, by their title in the English Wikipedia.
const TOPICS = `
Hedgehog|Red squirrel|Moose|Reindeer|Red fox|Brown bear|Eurasian beaver|Eurasian otter|Hare|European badger
Cat|Horse|Sheep|Goat|Cattle|Chicken|Rabbit|Donkey|Elephant|Giraffe|Penguin|Dolphin|Blue whale|Harbor seal|Octopus
Atlantic puffin|Common blackbird|Eurasian magpie|Great tit|Barn swallow|Common cuckoo|Mute swan|Owl|Golden eagle|Common crane|Woodpecker|House sparrow
Honey bee|Bumblebee|Butterfly|Ladybird|Ant|Salmon|Atlantic cod|Herring|Frog
Birch|Oak|Pine|Spruce|Rowan|Rose|Tulip|Sunflower|Lavender|Dandelion|Moss|Mushroom
Apple|Strawberry|Bilberry|Lingonberry|Cloudberry|Raspberry|Potato|Carrot|Tomato|Onion|Rhubarb|Banana|Orange (fruit)|Lemon|Pear|Cherry
Coffee|Tea|Bread|Cheese|Butter|Honey|Waffle|Pancake|Ice cream|Pizza|Chocolate|Cinnamon|Vanilla|Salt|Sugar|Jam|Soup
Rainbow|Snow|Cloud|Moon|Sun|Aurora|Lightning|Tide|Glacier|Fjord|Waterfall|Volcano|Island|Forest|Milky Way|Spring (season)|Autumn
Knitting|Weaving|Embroidery|Wool|Silk|Pottery|Quilt|Button|Umbrella|Glasses|Mirror|Candle|Clock|Paper|Pencil|Book|Library
Bicycle|Tram|Hot air balloon|Sailing ship|Lighthouse|Bridge|Windmill|Lego|Teddy bear|Kite|Postage stamp|Postcard
Chess|Crossword|Playing card|Jigsaw puzzle|Skiing|Ice skating|Hiking|Fishing|Gardening|Sauna|Camping
Piano|Violin|Guitar|Accordion|Choir|Waltz|Ballet|Circus|Photography
Christmas tree|Midsummer|Easter egg|Santa Claus|Birthday
Paris|Rome|Venice|Lofoten|Iceland|Svalbard|Eiffel Tower|Astrid Lindgren|Pippi Longstocking|Moomins|Mona Lisa
`
  .split(/[|\n]/)
  .filter(Boolean);

const LOCALES = [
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
];
/** Bytes of wikitext. Shorter articles are over too soon. */
const MIN_LENGTH = 6000;

const batches = (items) =>
  Array.from({ length: Math.ceil(items.length / 50) }, (_, i) => items.slice(i * 50, i * 50 + 50));

async function ask(host, params) {
  const search = new URLSearchParams({ format: "json", formatversion: "2", ...params });
  for (;;) {
    await new Promise((done) => setTimeout(done, 500));
    const response = await fetch(`https://${host}/w/api.php?${search}`, {
      headers: { "User-Agent": "topic-list/1.0" },
    });
    if (response.ok) return response.json();
    if (response.status !== 429) throw new Error(`${host}: ${response.status}`);
    // Wikipedia turns away anyone who asks too often, and says when to come back.
    const seconds = Number(response.headers.get("retry-after")) || 10;
    console.log(`${host}: waiting ${seconds} s`);
    await new Promise((done) => setTimeout(done, seconds * 1000));
  }
}

const entities = [];
for (const titles of batches(TOPICS)) {
  const { query } = await ask("en.wikipedia.org", {
    action: "query",
    redirects: "1",
    prop: "pageprops",
    ppprop: "wikibase_item",
    titles: titles.join("|"),
  });
  const found = await ask("www.wikidata.org", {
    action: "wbgetentities",
    props: "sitelinks|claims",
    ids: query.pages.flatMap((page) => page.pageprops?.wikibase_item ?? []).join("|"),
  });
  entities.push(...Object.values(found.entities));
}

/** Some Wikipedias file animals and plants under their Latin names, and are as dry to read. */
function isLatin(title, entity) {
  const names = (entity.claims?.P225 ?? []).map((claim) => claim.mainsnak.datavalue?.value);
  return names.some((name) => name?.split(" ")[0] === title.split(" ")[0]);
}

const result = {};
for (const locale of LOCALES) {
  const wiki = locale === "nb" ? "no" : locale;
  const titles = entities.flatMap((entity) => {
    const title = entity.sitelinks?.[`${wiki}wiki`]?.title;
    return title && !isLatin(title, entity) ? title : [];
  });
  result[locale] = [];
  for (const batch of batches(titles)) {
    const { query } = await ask(`${wiki}.wikipedia.org`, {
      action: "query",
      prop: "info",
      titles: batch.join("|"),
    });
    for (const { pageid, title, length } of query.pages) {
      if (length >= MIN_LENGTH) result[locale].push({ pageid, title });
    }
  }
  result[locale].sort((a, b) => a.pageid - b.pageid);
  console.log(locale, result[locale].length, "of", TOPICS.length);
}
await writeFile(
  new URL("../src/content/topics.json", import.meta.url),
  `${JSON.stringify(result, null, 1)}\n`,
);
