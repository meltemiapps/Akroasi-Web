# akroasi.online

The website of Akroasi and a full podcast player in the browser: the same app as Akroasi for iPhone, iPad, Mac and Apple TV, with no account, no ads and no tracking. © 2026 Meltemi Apps Ltd. GPL-3.0-or-later with the App Store additional permission (`LICENSE`, `APPSTORE-EXCEPTION.md`).

## Layout

- `src/core` — no DOM: feeds, chapters, transcripts, OPML, directories, library, player, gPodder sync, links, backup, the site's page texts (`core/pages/<lang>.js`). Unit-tested.
- `src/ui` — the player and site pages, plain JavaScript modules. `src/styles/app.css` — Aegean and Light looks.
- `worker/index.js` — the Cloudflare Worker: serves `dist/site`, `/api/feed` (feeds of publishers that don't allow web pages), `/api/search` (Podcast Index with the site's key), `/api/sync` (gPodder servers that don't allow web pages), link previews for `/show/…` and `/episode/…`. `worker/www.js` redirects www.
- `scripts/` — `build.mjs`, `strings.mjs` (interface words from the Apple app's String Catalogs + `web-strings.json`), `gen-icons.mjs`, `screens.mjs`, `compare.mjs`, `live-check.mjs`.
- `tests/unit` (Vitest), `tests/e2e` (Playwright, with a fictional publisher).

## Commands

```
npm install
npm run lint && npm test          # ESLint, unit tests
npm run e2e                       # Playwright on Chromium, WebKit, Firefox (starts the dev servers; set the Mac's volume to 0 first)
npm run dev                       # test build + wrangler dev on :8788 (publisher: node tests/e2e/publisher.mjs)
npm run deploy                    # lint, test, build, wrangler deploy (akroasi.online)
npm run deploy:www                # the www → apex redirect Worker
node scripts/strings.mjs          # regenerate src/core/strings.generated.js (needs ../PodcastApp)
node scripts/live-check.mjs       # check the live site in three browsers, muted
```

The Worker secrets `PODCASTINDEX_API_KEY` and `PODCASTINDEX_API_SECRET` hold the site's Podcast Index access; they are never in the repository or the browser.

Source: https://github.com/meltemiapps/Akroasi-Web (also as a ZIP at https://akroasi.online/source/akroasi-web.zip).

See `PARITY.md` (every iOS feature and its web equivalent), `DECISIONS.md`, `qa/TEST_REPORT.md`, `NEEDS_HUMAN.md`, `HANDOFF.md`.
