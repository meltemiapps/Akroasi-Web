# Parity with Akroasi for iPhone, iPad and Mac (release/1.1)

Every screen, control, setting and state of the Apple app, and what the web player does with it.
Status: **done** (same feature, same wording), **adapted** (the web does it another way: reason given), **not possible** (reason given).
Wording comes from the Apple String Catalogs (`scripts/strings.mjs` copies it); words that exist only on the web are in `scripts/web-strings.json`.

## Frame and navigation

| iOS | Web | Status |
|---|---|---|
| Tab bar: Listen Now, Library, Stations, Search (iPhone) | Floating glass tab bar on phones (< 900 px): Listen Now, Library, Stations, and Search in its own round button | done |
| iPad/Mac sidebar: Listen Now, Search, Library (Podcasts, Episodes, Clips, Downloads), Stations, shows by category | Glass sidebar on tablets and computers (≥ 900 px) with the same sections and your shows grouped by category; Settings at the foot | adapted: no Downloads (see below) |
| Settings in a sheet from the toolbar | /settings page; gear in the page's glass pill on phones, sidebar link on larger screens | adapted: a page has an address that can be bookmarked |
| Toolbar Add button (Add by RSS link) | "+" in each page's glass pill opens /settings/add | done |
| Mini player above the tab bar | Floating glass capsule: artwork, title (or current chapter), skip back, play/pause, skip forward, speed, progress line | done |
| Liquid Glass on bars and controls only | `.glass` (blur + translucency + highlight) only on header, sidebar, tab bar, mini player, transport, pills, menus and sheets; lists are translucent cards | done |
| Looks: Aegean (default) and Light | Same palettes (`src/styles/app.css`), switch in Settings › Appearance › Look | done |
| Increase Contrast | `prefers-contrast: more` and a High contrast switch in Appearance (the web can't read the system switch on every browser) | adapted |
| Reduce Motion / Reduce Transparency | `prefers-reduced-motion`, `prefers-reduced-transparency` | done |
| Dynamic Type | All sizes in rem: follows the browser's text size and zoom | adapted |
| VoiceOver labels | Every icon button has an accessible name; pills are tabs; menus are menus with arrow keys; sheets are modal dialogs | done |
| Mac keyboard shortcuts: Space, ←/→ skip, ⌘←/⌘→ chapters, ⌘F transcript search | Space, ←/→, Ctrl/⌘+←/→, Ctrl/⌘+F (transcript search when Now Playing is open, else Search) | done |
| ⌘⇧R speed, ⌘⇧P Now Playing, ⌘R refresh | Not bound: browsers own ⌘R and ⌘⇧R/⌘⇧P (reload, private window) | not possible: browser shortcuts can't be taken over |
| Lock screen and Control Center | Media Session API: title, show, artwork, chapter, play/pause, skip, seek, position | done |
| Handoff, Spotlight, Siri, Shortcuts (AkroasiIntents) | — | not possible: no web API |
| Widgets | — | not possible: no web API |
| CarPlay | — | not possible: no web API |
| Apple Watch remote | — | not possible: no web API |
| Universal links | Share links akroasi.online/show/… and /episode/… open in the browser with link previews; the App Store app can adopt them later (NEEDS_HUMAN) | adapted |

## Listen Now

| iOS | Web | Status |
|---|---|---|
| Header note "On this device only · no trackers" | same | done |
| Search prompt card: "Find your first podcast", "Search by show name, host or guest. No account needed.", "Search for a podcast" | same, shown until you follow a show | done |
| Up Next shelf with count | same | done |
| Continue Listening | same | done |
| New from your shows | same | done |
| Favourites | Favourites shelf | done |
| Popular podcasts for your region | Apple chart for the region from your time zone or language (never location) | done |
| — | Popular in Greece shelf when your region isn't Greece, so Greek shows are always a tap away | adapted: the prompt asks for Greek shows |
| First episode playable in two taps | One tap: the play button on a popular show's artwork plays its newest episode | done |
| Pull to refresh | Refresh button in the page's glass pill; automatic refresh 1.5 s after opening and every 30 minutes | adapted |
| — | First-visit welcome card (what Akroasi is, About, Apps, App Store), dismissible | adapted: the site is also the website |

## Search

| iOS | Web | Status |
|---|---|---|
| One search over Podcast Index and Apple's directory, merged and ranked | same (same ranking code as the TV app, ported from PodcastKit) | done |
| Value enabled filter | same chip | done |
| Episodes with a person (Podcast Index byperson) | same, "Episodes with %@" | done |
| Tap a result: preview without following | same; "Preview: nothing is saved until you follow." | done |
| Follow in one tap | Follow chip on every result and on the show page | done |
| Play newest episode from a result | play button on result artwork | done |
| Add with a link (RSS, Atom, podcast://, feed://, itpc://, OPML) | /settings/add, also linked under "More ways to add" | done |
| Import from another app (OPML) | /settings/import (OPML or a web backup) | done |
| States: offline, no results, directory switched off | same | done |
| Search with the app's built-in Podcast Index access | The Worker adds the site's key (a Worker secret) and signs the request; the key never reaches the browser | adapted |
| Your own Podcast Index key | Kept in this browser, requests go straight from the browser to the index (it allows web pages) | done |

## Library

| iOS | Web | Status |
|---|---|---|
| Podcasts by category, favourites on top | same | done |
| Unplayed count per show ("%lld new") | same | done |
| Episodes: New, In Progress, Played | same filter pills | done |
| Clips (yours) and publisher soundbites | same; play, share, delete | done |
| Downloads section, storage used, remove after played | — | not possible: see Downloads |
| Episode row: play, progress, remaining, chapters/transcript markers | same | done |
| Episode actions: Play Next, Add to Up Next, Mark as Played/Unplayed, Share Episode | same menu | done |
| Episode actions: Download, Remove Download, Cancel Download | — | not possible: see Downloads |
| Up Next reorder (drag) | Move up / Move down in the episode menu and the Up Next panel | adapted: keyboard and screen-reader friendly |

## Show page

| iOS | Web | Status |
|---|---|---|
| Artwork, title, author, summary (expand) | same | done |
| Follow / Following | same | done |
| Favourite star | same | done |
| Badges: Locked feed, Value 4 Value, Live, location, explicit | same | done |
| Funding links ("Other ways to support") | same | done |
| Show options: Show Settings, Website, Share, Share RSS Link, Unfollow | same | done |
| Show Settings: Speed (App default), Skip intro, Skip outro | same | done |
| Show Settings: Download new episodes | — | not possible: see Downloads |
| Unfollow and delete downloads | Unfollow (removes its episodes, positions and clips from this browser) | adapted |
| Live item note | "This show has a live stream. Live streams aren't in the episode list yet." | done (same as the apps) |
| Episode page: Play/Resume/Pause, More, Soundbites, Other formats (alternate enclosures), Show notes, Website | same | done |

## Stations

| iOS | Web | Status |
|---|---|---|
| List, empty state ("No stations", "A station plays the newest episodes from the shows you pick.") | same | done |
| New/Edit station: Name, Include played episodes, Shows, Save/Cancel/Delete | same | done |
| Favourite station | same | done |
| Play All | same (fills Up Next) | done |

## Now Playing

| iOS | Web | Status |
|---|---|---|
| Close (chevron down), show · Ep. n | same | done |
| Boost button (compact) | same; heart for funding-only shows | done |
| Cut a clip (scissors) and clip editor (Clip title, Start, Length n seconds, Preview, Cancel, Save) | same | done |
| Artwork with chapter art and "CH n" badge | same | done |
| Chapter title in accent, episode title, people, Locked feed | same | done |
| Scrubber with chapter marks, elapsed / remaining | same (range input, keyboard accessible) | done |
| Transport: speed, previous chapter, skip back n, play, skip forward n, next chapter, sleep timer | same | done |
| Speed menu with "Use %@ for this show" | same | done |
| Sleep timer: Off, 5–60 minutes, End of chapter, End of episode, fade out | same | done |
| Panels: Chapters, Transcript, People, Value | same pills | done |
| — | Up Next panel with Play next automatically | adapted: no separate Up Next screen on the web |
| Transcript follows the audio, tap a line to seek, search | same; auto-follow pauses for 4 s after you scroll | done |
| Transcript formats: VTT, SRT, JSON, HTML | VTT, SRT, JSON always; HTML when the publisher allows web pages (the Worker never passes web pages) | adapted |
| Captions made on device | — | not possible: no reliable on-device speech recognition for audio files in browsers |
| AirPlay / route picker | The browser's own (Safari shows AirPlay on the audio element's controls) | adapted |
| Error state with Try again | same; for http-only audio on the https site: "Open in a new tab" | adapted |

## Value 4 Value

| iOS | Web | Status |
|---|---|---|
| Boost sheet: amount chips, custom amount, message, "Boost %lld sats with your wallet" | same | done |
| "Who receives what" splits from the feed (fees included) | same | done |
| Pay through the wallet (lightning: link) | lightning: link for Lightning addresses + a QR code to scan with a phone wallet | done |
| Node key recipients (keysend) | Copy node key + QR code with amount instructions | adapted: there is no standard link for keysend |
| Boost history (this device only), Clear history | same, in this browser | done |
| Default boost amount | Settings › Support creators › Value 4 Value | done |

## Settings (same order as iOS)

| iOS | Web | Status |
|---|---|---|
| Sync status: Sync is on / Not signed in; Manage sync / Turn on sync (optional) | same | done |
| Search: Search Apple's podcast directory (+ footer) | same, plus a Podcast Index switch | done |
| Support creators: Value 4 Value → n sats | same | done |
| Appearance: Look, Language | Look, High contrast, Language (choose here; iOS sends you to system Settings). "Same as the browser" uses the first of the browser's languages that Akroasi speaks | adapted |
| Listening: Playback (Default speed, Skip back, Skip forward, Play next in Up Next automatically) | same, plus "Sleep timer when you start listening" | done |
| Listening: Downloads & storage | — | not possible: see Downloads |
| Listening: Cloud sync — iCloud | Explained as Apple apps only | not possible: a web page can't reach iCloud's private database |
| Cloud sync — Self-hosted server (gPodder): server, username, app password, Sign in, Sync now, Turn off | same; password kept in this browser; requests go straight to the server, or through the Worker only if the server doesn't allow web pages (nothing kept) | done |
| Advanced: Add by RSS link, Import OPML, Export OPML, Podcast Index key | same, plus Export backup / Import backup and Refresh all | done |
| About: Features, Open Source & Privacy, Terms of Service, Privacy Policy, Licence & credits, Send feedback, Version | same | done |
| Open Source & Privacy: every request the app makes | same list, with the web-only requests (Worker fallback, share links, the User-Agent) | done |

## Data

| iOS | Web | Status |
|---|---|---|
| SwiftData/CloudKit library | IndexedDB (library) and localStorage (small flags) in this browser only | adapted |
| OPML import/export | same format; files from iOS open here and vice versa | done |
| Full backup | JSON with shows' own settings, positions, Up Next, clips, stations, boosts, settings (no passwords) and the OPML inside | adapted: iOS has OPML only; the backup's OPML part opens in any app |
| Positions saved on pause and periodically | on pause, every 5 s of playback, and when the page is hidden or closed | done |
| Downloads for offline listening | — | not possible: cross-origin audio can't be stored reliably (opaque responses, range requests, storage quotas that browsers evict); the player itself and the library do open offline |

## Website (web only)

/, /about, /apps, /privacy, /support, /terms, /licence (/license redirects), /source, /third-party, 404, robots.txt, sitemap.xml, manifest, security.txt, link previews for share links, header (Player, About, Apps, Support) and footer (company, Privacy, Terms, Licence, Source, meltemiapps.co.uk) on every page, in all six languages.
