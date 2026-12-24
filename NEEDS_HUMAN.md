# Needs a person

Nothing here blocks the site, which is live.

1. **CarPlay on /apps.** It says "Coming with the next iPhone update" with no App Store badge, in all six languages. When iPhone 1.1.1 is live, say so: the row gets its badge back (`src/core/pages/<lang>.js`, the `CarPlay` row: `soon(…)` → `badge('download-on-the-app-store', L, …)`), and the "CarPlay is coming…" sentences on /apps, /about and in Settings (`scripts/web-strings.json`) go back to listing CarPlay with the apps.
2. **App Store Marketing URL.** With the next version of the Apple app, change its Marketing URL in App Store Connect to `https://akroasi.online`. Not changed now (App Store Connect was not touched).
3. **Optional: universal links.** If the Apple app should open akroasi.online/show/… and /episode/… links, add an `apple-app-site-association` file here and the Associated Domains entitlement in the app.
4. **Podcast Index key rotation.** The site's key is a Worker secret (`PODCASTINDEX_API_KEY`, `PODCASTINDEX_API_SECRET`). To rotate: `npx wrangler secret put PODCASTINDEX_API_KEY` (and SECRET), pasting the new values.
