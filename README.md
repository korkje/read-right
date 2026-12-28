# Read-Right

Reading practice for people who are missing part of their field of vision
(hemianopic alexia). A line of text moves from right to left, and a separate
check measures reading speed on ordinary, still text.

Live at [read-right.ola.dev](https://read-right.ola.dev). This is an independent
project, named after the program from University College London (UCL) that
inspired it. It shares no code or texts with it, and UCL has not made or
approved it.

## Commands

- `npm run dev`: development server
- `npm test`, `npm run typecheck`, `npm run lint`
- `npm run preview`: build, then serve it the way Cloudflare will
- `npm run deploy`: build and deploy to Cloudflare by hand

A push to `main` runs the checks and then deploys.

## Running your own copy

1. In `wrangler.jsonc`, replace the domain in `routes` with your own. For a free
   `workers.dev` address, remove `routes` and set `workers_dev` to `true`.
2. To deploy from GitHub, add the secrets `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID`, and set the variable `DEPLOY_ENABLED` to `true`.

## How it is built

- Astro builds one static page per language and screen. Each page is a single
  React island (`src/components/App.tsx`) using Radix UI Themes and
  `next-themes`. Cloudflare serves the files; there is no server code.
- **No accounts or database.** Everything is in the browser's `localStorage`
  (`src/lib/store.ts`). It is health data, and nothing needs it elsewhere.
  The settings can save a copy to a file and open one (`src/lib/backup.ts`).
- **Installing and offline use:** `src/sw.js` keeps a copy of the app in the
  visitor's language. `scripts/offline.mjs` lists the built files and their
  hashes in it, so a copy is always one whole version. Pages come from the
  network when there is one. On an iPhone the installed app has its own storage
  and starts without what was done in Safari, which such a copy can bring along.
- **Languages** are one file each in `src/content`. To add one: write the file,
  then add it to `src/content/index.ts` and `src/lib/i18n.ts`. The tests check
  that nothing is missing. Right-to-left scripts are not supported: the
  scroller and the player's layout assume left to right.
- **Layout:** no header, one centred column, and big buttons with words on them.
  The practice screen is exactly as tall as the visible screen.

The stories in `src/content/stories` are retold in modern language for this
project, with a few gruesome details left out. They come from folk tales and
authors in the public domain: Asbjørnsen and Moe (Bokmål and Nynorsk), Joseph
Jacobs and Robert Southey (English), Swedish folk tales and Zacharias Topelius,
H.C. Andersen (Danish), the Brothers Grimm (German), Dutch legends, Charles
Perrault (French), Fernán Caballero, Lope de Rueda and Samaniego (Spanish),
Giuseppe Pitrè, Vittorio Imbriani and Carlo Collodi (Italian), Sílvio Romero and
Couto de Magalhães (Brazilian Portuguese), Polish legends, Finnish and Ukrainian
folk tales, and Nasreddin Hodja and Ignác Kúnos (Turkish).

“Something new” picks from the pleasant, everyday subjects in
`scripts/topics.mjs`, which finds the articles and writes `src/content/topics.json`.

The translations, stories and check texts were written by an AI and need review by native
speakers. The check texts are not standardised, so compare a person only with
themselves, in the same language.

## What it takes from the research

From Woodhead, Ong and Leff, [Web-based therapy for hemianopic alexia is
syndrome-specific](https://discovery.ucl.ac.uk/id/eprint/1514493/):

- text scrolling right to left, for loss on either side
- user-controlled speed and content, about 20 minutes a day
- a check of three still texts of about 49 words, each followed by a yes/no
  question, repeated after every 5 hours of practice. There are twelve texts, so
  the same three come back at every fifth check

Left out: the visual field test, which needs clinical validation. Unlike the
study, the first check is three texts, not six.

It is not a medical device. Offering it to the public as a treatment could make it one under the EU
MDR, so look into that first.

## Licence

[MIT](LICENSE)
