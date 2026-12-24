# Handoff — akroasi.online

**Live:** https://akroasi.online (www.akroasi.online redirects there). Cloudflare Workers `akroasi-online` and `akroasi-online-www`; observability off, metrics off, no logs.

**What it is:** Akroasi's website and the full player in any modern browser, in English, Greek, Mexican Spanish, Spanish, Italian and French, with the Apple app's wording. No analytics, cookies, trackers, ads, third-party scripts, fonts or CDNs; everything the visitor has stays in their browser.

**State:** all on `main`; remote `origin` = https://github.com/meltemiapps/Akroasi-Web (public, committed as "Meltemi Apps"). Lint clean; 104 unit tests and 120 end-to-end runs pass (6 offline runs skipped on WebKit/Firefox, see the report); Lighthouse 97–100 on every public page. Details in `qa/TEST_REPORT.md`; parity in `PARITY.md`; choices in `DECISIONS.md`.

**meltemiapps.co.uk:** the Akroasi page and the home-page card now say "Listen in your browser at akroasi.online" (commit pushed to `main`, deployed).

**Not possible on the web** (explained in PARITY.md and on the site): iCloud sync, downloads, captions made on the device, widgets, Siri/Shortcuts, CarPlay, Apple Watch. gPodder sync and backup files cover moving between devices.

**For a person:** see `NEEDS_HUMAN.md` — optional GitHub remote; change the App Store Marketing URL to https://akroasi.online with the next app version; optional universal links; how to rotate the Podcast Index key.

**To change and redeploy:** edit, `npm run lint && npm test && npm run e2e`, commit, `npm run deploy`.

**Notes for the translations:** the site pages and 66 web-only strings were translated for this site using the app's catalogs and legal texts as the glossary. Choices worth a native speaker's look: Support page titles (Ayuda / Soporte / Assistenza, because the app's "Support" means supporting creators), Greek "Akroasi" treated as neuter, and the badge alt texts.

## Changes of 24 December 2026

- **CarPlay:** the /apps row says "Coming with the next iPhone update" in all six languages, with no App Store badge; the Apps page description, the "only the apps can do" lists on /apps and /about, and the Settings note say the same. When iPhone 1.1.1 is live, restore the badge and those sentences (NEEDS_HUMAN 1).
- **Support page title** means help: Soporte (es, es-MX), Assistenza (it). The header link now uses the page's title; the player's creator-support wording is untouched.
- **Language "Same as the browser"** takes the first of the browser's languages Akroasi speaks (e.g. de-DE, el-GR → Greek), English only if none. The site pages follow it on load; `?lang=` and a saved choice come first.
- **Source on GitHub:** https://github.com/meltemiapps/Akroasi-Web, linked from /source (all languages) and the footer. Commits are under "Meltemi Apps" with GitHub's no-reply address, like the Apple app's repository.
- Verified live: the six site pages open in Greek for a browser set to German then Greek; CarPlay row has no badge; Spanish/Italian Support titles and header link; both GitHub links; no console errors.
- **Public history:** `main` is one fresh commit of the current tree (no work brief, keys, `.env`, `.wrangler` or local paths; all in `.gitignore`). The earlier history is kept only as the local branch `pre-public`, which is never pushed.
