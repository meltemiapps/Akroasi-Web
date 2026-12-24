# Test report — akroasi.online

Date: 22 December 2026. Final code: the last commit on `main`. The Mac's volume was set to 0 before every run; browsers ran with sound muted (Chromium `--mute-audio`, Firefox `media.volume_scale 0`); the test audio is a tone or silence.

## Summary

| Check | Result |
|---|---|
| ESLint (`npm run lint`) | clean |
| Unit tests, Vitest (`npm test`) | **104 passed** in 4 files (24 Dec: + browser language order) |
| End-to-end, Playwright (`npm run e2e`) | **120 passed, 6 skipped**, 0 failed — 14 tests (24 Dec: + Support title in Spanish, site pages in the browser's language) × Chromium, WebKit, Firefox × phone (390×844), tablet (820×1180), desktop (1366×900) |
| Lighthouse (production build) | 97–100 in all four categories on every public page; see below |
| Live site (`node scripts/live-check.mjs`) | all steps pass in Chrome, WebKit and Firefox; a real Greek podcast played (muted); no console errors — `qa/live-check.txt` |

## Unit tests (tests/unit)

- `core.test.js`, `library.test.js` (80 tests) — ported with the core from Akroasi-TV, whose tests mirror the Apple app's PodcastKit tests: feed parsing (RSS, Atom, Podcasting 2.0 tags, value splits), durations and dates, chapters, transcripts (VTT, SRT, JSON, HTML, search), HTML notes, OPML, SHA-1, directory decoding/merging/ranking, HTTP and charsets (ISO-8859-7), storage and migration, gPodder, library (subscribe/merge, positions, Up Next, clips, soundbites, stations, boosts, categories), player (play/resume/seek/chapters/sleep timer/intro-outro skip).
- `web.test.js` (11) — feed links (podcast://, feed://, itpc://, pcast://, bare), share ids in any alphabet, https upgrade, Lightning links, the direct-then-Worker fetcher (validators, remembered hosts, Apple chart always relayed), home region from time zone/language, backup round trip and merge (no passwords), every string in all five translations with matching placeholders, every site page in every language with company number and contacts.
- `worker.test.js` (11) — which addresses the Worker fetches (private ranges, ports, credentials, own domains refused), same-site only, feed-text only (no HTML/SVG), Greek encodings, relay bytes and validators, redirect re-checking, Podcast Index signing without exposing the secret, episode summaries, page routing and 404, /license → /licence.

## End-to-end tests (tests/e2e/player.spec.js)

Against `wrangler dev` (the real Worker) with a fictional publisher on 127.0.0.1:8790 (`tests/e2e/publisher.mjs`; every show and person invented) and the directories answered from the same fictional catalogue. After every test: no console errors, and no request to any host but the site, the publisher and the three directory hosts.

1. First visit: welcome card, search prompt, popular shows, newest episode playing after one tap; welcome stays dismissed.
2. Search, preview (nothing saved), follow in one tap, Value filter, "Episodes with" a person.
3. Add by link, including a publisher that refuses web pages (through the Worker).
4. Play, pause, reload: position kept.
5. Now Playing: chapter tap and CH badge, transcript tap-to-seek, speed menu, sleep timer, Space and arrow keys, close.
6. Favourites, a station (create, Play All), a clip from Now Playing, Clips list.
7. Share link /episode/…?t=30 opens and plays from 0:30 (one tap on Safari, whose autoplay rule needs it).
8. Backup export, import into a fresh browser, shows back.
9. Settings: Light look, Greek interface, privacy request list.
10. Every page renders with the footer; /license → /licence; 404 page; tab bar on phones.
11. Offline: the library opens with no network (Chromium only — skipped on WebKit and Firefox, where Playwright can't go offline with a service worker answering: the 6 skips).
12. Share links carry link previews made by the Worker (show and episode titles).

## Lighthouse

Production build (`dist/site`) served by `wrangler dev`, Lighthouse 13.9.1, default mobile emulation and the desktop preset. Reports: `qa/lighthouse/*.json`.

| Form | Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|
| desktop | / | 100 | 100 | 100 | 100 |
| desktop | /about | 100 | 100 | 100 | 100 |
| desktop | /apps | 100 | 100 | 100 | 100 |
| desktop | /library | 100 | 100 | 100 | 69 |
| desktop | /privacy | 100 | 100 | 100 | 100 |
| desktop | /search | 100 | 100 | 100 | 69 |
| desktop | /support | 100 | 100 | 100 | 100 |
| desktop | /terms | 100 | 100 | 100 | 100 |
| mobile | / | 100 | 100 | 100 | 100 |
| mobile | /about | 97 | 100 | 100 | 100 |
| mobile | /apps | 100 | 100 | 100 | 100 |
| mobile | /library | 100 | 100 | 100 | 69 |
| mobile | /privacy | 100 | 100 | 100 | 100 |
| mobile | /search | 100 | 100 | 100 | 69 |
| mobile | /support | 100 | 100 | 100 | 100 |
| mobile | /terms | 100 | 100 | 100 | 100 |

/search and /library are personal app screens marked `noindex` (and /search is disallowed in robots.txt) on purpose, so Lighthouse's "page is blocked from indexing" check takes their SEO score to 69. Every public page scores 100 for SEO.

## Screens compared with the Apple app

`node scripts/screens.mjs` takes the same 19 iPhone screens as the Apple app's own set (`PodcastApp/build/screens/iphone-l10n-en-*.png`) with the fictional library; `node scripts/compare.mjs` puts them side by side in `qa/compare/` (not committed). No simulator was booted: the Apple repo's existing screenshots were used. Fixed after comparing: Now Playing header overflowing on phones, missing skip buttons (a class clash), transport not in a glass capsule, play button now white like iOS, selected pill white like iOS, chapter skip buttons hidden on phones like iOS, Settings rows grouped in one card with hairlines and sentence-case headers, smaller row play buttons, regular-weight switch labels.
Remaining differences, on purpose: the website header (Player, About, Apps, Support) above the player; a visible "Search transcript" label (accessibility); no Downloads tab or settings (not possible on the web); an extra Up Next panel in Now Playing; Settings is a page rather than a sheet.
