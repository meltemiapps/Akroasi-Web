import { APP_STORE, APPLE_SOURCE, SOURCE, WEB_SOURCE, UPDATED, GPL, out, mail, list, faq, table, badge, platforms, soon, shots, support } from './shared.js';

const L = 'en';
export default {
  about: ['About Akroasi', 'Akroasi is a free, open-source Podcasting 2.0 player for iPhone, iPad, Mac, Apple TV and the web, with no account, no ads and no tracking.',
    `<p class="lead">Open, private Podcasting 2.0. Follow any show with an RSS feed, read along with transcripts, jump between chapters and thank the people who make your shows. No accounts, no ads, no tracking.</p>
    <p><a class="prime" href="/">Open the player</a> ${badge('download-on-the-app-store', L, 'Download on the App Store')}</p>
    ${shots(['Listen Now in the web player', 'Now Playing with chapters', 'A show page with its episodes', 'A transcript that follows the audio'])}
    <h2>What it does</h2>` + list(
      'One search box over the Podcast Index and Apple\'s podcast directory: find shows by title, host or producer, and episodes by guest. Filter for shows that accept Value 4 Value.',
      'Add any show by its RSS link, and import or export your shows as an OPML file.',
      'Chapters with titles and artwork, and transcripts that follow along and can be searched.',
      'Up Next, playback speed, a sleep timer (including the end of a chapter or episode) and per-show settings with intro and outro skipping.',
      'Stations: your own mixes of shows. Clips: save a moment and share it.',
      'Podcasting 2.0: people, locations, soundbites, funding links, locked feeds and live items.',
      'Value 4 Value: send a Boost to the people behind a show from your own Lightning wallet.',
      'In English, Greek, Spanish (Spain and Mexico), Italian and French.') + `
    <h2>The web player</h2><p>This site is Akroasi itself, in any modern browser on a phone, tablet or computer. It keeps your library in your browser, works with your keyboard's media keys and your phone's lock screen, opens offline with your library, and can be installed like an app. A few things only the apps can do: iCloud sync, downloads, captions made on your device, widgets, Siri and Apple Watch. CarPlay comes with the iPhone app. <a href="/apps">See every platform</a>.</p>
    <h2>Privacy</h2><p>Akroasi collects no data. Your shows, history and settings stay on your device. Search sends only the words you type. Podcast files come straight from each publisher, with no account, cookies or device identifier. <a href="/privacy">Read the privacy policy</a>.</p>
    <h2>Value 4 Value</h2><p>A Boost is a voluntary thank-you from you to a podcast's creators. Akroasi opens your own wallet with the creators' details; the payment happens there. Akroasi never handles, holds or takes a share of a Boost, and a Boost unlocks nothing.</p>${support("Support Akroasi", "Akroasi is free, with no ads and no tracking, and it stays that way. If you enjoy it, you can send a voluntary thank-you to Meltemi Apps Ltd, who make it. You don't have to, and it unlocks nothing. We are a company, not a charity.")}
    <h2>Open source</h2><p>Akroasi is free software under the GNU General Public License, version 3 or later. ${out(APPLE_SOURCE, 'The app\'s source is on GitHub')}, and <a href="/source">this site's source</a> can be downloaded here.</p>
    <h2>Who makes it</h2><p>Meltemi Apps Ltd, London. ${out('https://meltemiapps.co.uk/akroasi/', 'meltemiapps.co.uk/akroasi')} · ${mail}</p>`],

  apps: ['Get Akroasi', 'Akroasi for iPhone, iPad, Mac and Apple TV on the App Store, with Apple Watch, and on the web in any modern browser. CarPlay comes with the iPhone app.',
    `<p class="lead">Free everywhere, with no ads, no account and no tracking.</p>` + platforms([
      ['iPhone and iPad', 'iOS 26 and iPadOS 26 or later. Downloads, widgets, Siri, captions made on your device and iCloud sync.', badge('download-on-the-app-store', L, 'Download on the App Store')],
      ['Mac', 'macOS 26 or later.', badge('download-on-the-mac-app-store', L, 'Download on the Mac App Store')],
      ['Apple TV', 'tvOS 26 or later. Your library on the big screen through your iCloud.', badge('download-on-apple-tv', L, 'Download on Apple TV')],
      ['Apple Watch', 'A remote for your iPhone, with chapters and complications. Included with the iPhone app.', badge('download-on-the-app-store', L, 'Download on the App Store')],
      ['CarPlay', 'Up Next, your shows, downloads and stations on the car\'s screen.', badge('download-on-the-app-store', L, 'Download on the App Store')],
      ['Web', 'This site, in a current Safari, Chrome, Edge or Firefox on a computer, phone or tablet.', '<a class="prime" href="/">Open the player</a>'],
      ['LG and Samsung TVs', 'For LG webOS and Samsung Tizen smart TVs.', soon('Coming soon')],
      ['Android', 'For Android phones and tablets.', soon('Coming soon')],
    ]) + `<h2>Put the player on your home screen</h2>` + list('<b>iPhone and iPad:</b> in Safari tap Share, then Add to Home Screen.', '<b>Android:</b> in Chrome open the menu, then Add to Home screen or Install app.', '<b>Mac:</b> in Safari choose File, then Add to Dock.', '<b>Computer with Chrome or Edge:</b> use the install button in the address bar.') +
    `<h2>What only the apps can do</h2><p>A web page can't do everything an app can. These need the App Store app: iCloud sync, downloads for listening offline, captions made on your device, widgets, Siri and Shortcuts, and Apple Watch. CarPlay comes with the iPhone app. Everything else is here.</p>`],

  privacy: ['Privacy Policy', 'Akroasi collects no data. No accounts, advertising, analytics, cookies or tracking, on the web or in the apps.',
    `<p class="lead">In short: Akroasi collects no data. It has no accounts, advertising, analytics, cookies or tracking. Your library stays in your browser, and Meltemi Apps Ltd keeps nothing about you. The one exception is if you choose to support us with a payment; see Supporting Akroasi.</p>
    <p>Last updated: ${UPDATED}. This policy covers the web player at akroasi.online. The apps for iPhone, iPad, Mac and Apple TV have ${out('https://meltemiapps.co.uk/akroasi/privacy/', 'their own policy')}, with the same promise.</p>
    <h2>What we collect</h2><p>Nothing. The site contains no analytics, telemetry, crash reporting, advertising or tracking code, no cookies, no third-party scripts or fonts, and no content from other sites except the podcasts you choose. Our server keeps no logs about visitors: its logging is switched off.</p>
    <h2>What stays in your browser</h2><p>Your subscriptions, listening history, playback positions, Up Next, clips, stations, boost history and settings are stored in your browser (IndexedDB and local storage) on this device. A password for optional sync and your own Podcast Index key, if you enter them, are kept there too and sent only where they are needed. Clearing the site's data in your browser removes all of it. Backups you download are files on your device; passwords are left out of them.</p>
    <h2>Network requests the player makes</h2>` + table(['Request', 'Goes to', 'When'], [
      ['RSS feeds', 'Each podcast\'s publisher. When a publisher doesn\'t let web pages read its feed, our server fetches it on your behalf and passes it back without keeping it.', 'When you open or follow a show and when the library refreshes'],
      ['Episode audio', 'The publisher or their hosting provider, always directly. Never through our server.', 'When you play an episode'],
      ['Chapters and transcripts', 'The publisher (through our server only if the publisher doesn\'t allow web pages)', 'When you play an episode that offers them'],
      ['Artwork', 'The publisher or the directory', 'When it is shown; your browser may cache it'],
      ['Podcast search — Apple\'s podcast directory (on by default; can be turned off in Settings)', 'Apple (itunes.apple.com; rss.marketingtools.apple.com through our server for the popular list)', 'Only what you type in Search and the store regions searched (yours, plus Greece and the US); your region code for the popular list'],
      ['Podcast search — Podcast Index (on by default)', 'Our server, which adds the site\'s key and asks api.podcastindex.org; or the index directly with your own key', 'Only what you type in Search, and whether the Value filter is on'],
      ['Share links', 'Our server, which asks the Podcast Index about the show or episode', 'When you share, or open a shared /show/ or /episode/ link'],
      ['Self-hosted sync (off by default)', 'The gPodder-compatible server you enter; through our server only if yours doesn\'t allow web pages', 'When you turn it on'],
    ]) + `
    <p>Your region for popular shows comes from your device's time zone or language, never from your location. Searches send only the typed text: no account, identifier or search history. Requests carry no cookies, no account and no device identifier, and the site sends no referrer.</p>
    <h2>Our server</h2><p>akroasi.online runs on Cloudflare. Its small program only serves the site, reads public feeds that browsers can't, signs directory searches and, for sync servers that need it, passes requests on. It stores nothing and logs nothing; Cloudflare may process connection data such as your IP address to deliver and protect the site, as any host does.</p>
    <p>Publishers and hosts receive your IP address when your browser fetches their files, as with any web request. What they do with it is governed by their own policies.</p>
    <h2>Value 4 Value</h2><p>Boosts and support links open your own wallet app or the publisher's website. The site never holds money, payment details or wallet keys. A list of the boosts you started is kept in your browser only.</p>
    <h2>Supporting Akroasi</h2><p>If you choose to support Akroasi, the link opens a payment page run by Stripe. Stripe collects your payment details and email address under its own privacy policy. We can see your name, email address, amount and payment status, but never your full card number. We use them only for receipts, refunds and our legal accounting records. The player does not know whether you have paid.</p>
    <h2>Children</h2><p>The site does not knowingly collect information from anyone, including children.</p>
    <h2>Changes</h2><p>Changes to this policy are published here and in the site's source.</p>
    <h2>Contact</h2><p>Akroasi is published by Meltemi Apps Ltd, registered in England and Wales (company number 17618449), 5th Floor, 167-169 Great Portland Street, London W1W 5PF, United Kingdom. ${mail}</p>
    <p>This policy is shown in English, Greek, Spanish, Italian and French. If a translation differs, the English version applies.</p>`],

  support: ['Support', 'Help with Akroasi on the web and in the apps: finding podcasts, sync, boosts, languages and playback.',
    `<p class="lead">Need help? Email ${mail} and we will reply within a few working days.</p>` + faq([
      ['How do I find a podcast?', 'Open Search and type a show\'s name, a topic or a person. Results come from the Podcast Index and Apple\'s podcast directory, and a person\'s name also lists episodes they appear in. Tap a show to listen first, or Follow to add it. Turn on “Value enabled” to see only shows that accept Boosts. If a show isn\'t listed, scroll to the bottom of Search, tap “Add with a link” and paste its feed link (podcast://, feed:// and itpc:// links work too).'],
      ['How do I bring my shows from another app?', 'Export an OPML file in the other app. Then open Settings, Advanced, Import OPML here and choose the file. To move to or from Akroasi on iPhone, iPad or Mac, use Export OPML in the app\'s Settings › Advanced.'],
      ['Do I need an account?', 'No. There is no account to create. Your library lives in this browser. To keep a copy, use Settings › Advanced › Export backup.'],
      ['How do I sync between my devices?', 'Sync is off by default, and everything works without it. iCloud sync is in the Apple apps only, because a web page can\'t reach your iCloud. If you run a gPodder-compatible server (for example Nextcloud with gPodder Sync), open Settings, Cloud sync, and enter its address: your shows and positions then follow you between this site and the apps. We do not run a sync service and never see your data.'],
      ['Can I listen offline?', 'The player opens offline and shows your library, but episodes stream from their publishers. A browser can\'t reliably keep large audio files, so downloads are in the apps.'],
      ['Do the media keys and lock screen work?', 'Yes. Your keyboard\'s play, pause and skip keys, headphone buttons and your phone\'s lock screen control the player. On the keyboard, Space plays and pauses, the left and right arrows skip, Ctrl or Cmd with the arrows moves between chapters, and Ctrl or Cmd + F searches.'],
      ['What is a Boost?', 'Some shows publish Value 4 Value details, so listeners can thank them directly. Tap the lightning button in Now Playing, choose an amount in sats and add a message if you like. Akroasi opens your own Lightning wallet with the payment ready, or shows a code for the wallet on your phone; you confirm it there. Akroasi never handles, holds or takes a share of any payment, and a Boost unlocks nothing.'],
      ['Which languages does Akroasi speak?', 'English, Greek, Spanish (Spain and Mexico), Italian and French. The site follows your browser\'s language; to change it, open Settings, Appearance, Language. Podcasts themselves are in whatever language their publisher uses.'],
      ['An episode won\'t play or a show won\'t update', 'Akroasi fetches everything straight from the show\'s publisher, so a show can be unavailable when its host is down. Check your connection and try again later. A few older shows offer their audio only without encryption (http); a secure page can\'t play those, so the player offers to open the file in a new tab.'],
      ['Does Akroasi collect my data?', 'No. There are no accounts, analytics, cookies, advertising or tracking. See the <a href="/privacy">privacy policy</a> for every network request the player makes.'],
      ['Reporting a bug or a security issue', `Email ${mail}. For security issues please put “Security” in the subject rather than posting publicly. Akroasi is open source; you can also read ${out(APPLE_SOURCE, 'the code on GitHub')}.`],
    ]) + support("Support Akroasi", "Akroasi is free, with no ads and no tracking, and it stays that way. If you enjoy it, you can send a voluntary thank-you to Meltemi Apps Ltd, who make it. You don't have to, and it unlocks nothing. We are a company, not a charity.")],

  terms: ['Terms of Service', 'The short terms for using Akroasi, the free, open-source podcast player, on the web.',
    `<p>Last updated: 1 January 2027</p><ol>
    <li><b>The app.</b> Akroasi, on this site and in the App Store, is a free, open-source podcast player, published under the GNU General Public License, version 3 (GPLv3). You may use, copy and modify it under that licence.</li>
    <li><b>Content.</b> Podcasts are published by third parties. We do not host, control or endorse them, and we are not responsible for their content, availability or accuracy. Each publisher's own terms apply to their content.</li>
    <li><b>Your use.</b> Use the site lawfully. Do not use it to infringe anyone's rights, including copyright in podcast content you clip, and do not use our server for anything but listening with the player.</li>
    <li><b>Payments.</b> Value 4 Value boosts and funding links hand off to services you choose, such as your wallet app or a publisher's website. Any payment is between you and that service. We never process or hold those payments. Separately, you can choose to support Akroasi with a voluntary payment to Meltemi Apps Ltd, handled by Stripe. It is not required and unlocks nothing. You can ask for a full refund within 14 days at support@meltemiapps.co.uk.</li>
    <li><b>Sync.</b> Optional sync uses a server you run (or, in the Apple apps, your iCloud account). We do not operate a sync service.</li>
    <li><b>No warranty.</b> The site and the app are provided "as is", without warranty of any kind, as set out in the GPLv3. To the extent the law allows, we are not liable for any loss arising from their use.</li>
    <li><b>Changes.</b> We may update these terms. The current version is always on this page and in the source.</li>
    <li><b>Law.</b> These terms are governed by the laws of England and Wales, without affecting any mandatory consumer protections where you live.</li></ol>
    <p>Contact: ${mail}</p><p>Akroasi is published by Meltemi Apps Ltd, registered in England and Wales (company number 17618449), 5th Floor, 167-169 Great Portland Street, London W1W 5PF, United Kingdom.</p>`],

  licence: ['Licence', 'Akroasi is free software under the GNU General Public License, version 3 or later, with an additional permission for the App Store.',
    `<p class="lead">Akroasi is free software: you can redistribute it and modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License or (at your option) any later version.</p>
    <p>It is distributed in the hope that it will be useful, but without any warranty; without even the implied warranty of merchantability or fitness for a particular purpose. See the licence for details.</p>
    <p><a href="/license.txt">The full text of the GNU GPL version 3</a> · ${out(GPL, 'gnu.org')}</p>
    <h2>Additional permission for app stores</h2><p>Under section 7 of the GPL, the copyright holders give an additional permission: a work based on Akroasi may be distributed through Apple's App Store, or a similar store whose terms add restrictions such as device limits, provided its Corresponding Source is made available as the licence requires. <a href="/appstore-exception.txt">Read the permission</a>.</p>
    <h2>Copyright</h2><p>© 2026 Meltemi Apps Ltd. Other people's work in this site is listed in the <a href="/third-party">credits</a>.</p>`],

  source: ['Source code', 'The source code of Akroasi: the apps on GitHub and this website as a download.',
    `<p class="lead">Akroasi is open source under the GNU GPL, version 3 or later.</p>` + list(
      `${out(APPLE_SOURCE, 'Akroasi for iPhone, iPad, Mac and Apple TV on GitHub')}`,
      `${out(WEB_SOURCE, 'This website and web player on GitHub')}`,
      `<a href="${SOURCE}" download>This website and web player, as a ZIP file</a>: plain JavaScript modules, the Cloudflare Worker, the build script and the tests.`) +
    `<p>The web player has no framework and no third-party scripts. To build it: <code>npm install</code>, then <code>npm test</code> and <code>npm run build</code>. See the README in the download.</p>`],

  'third-party': ['Credits', 'The free software and services Akroasi on the web is built with.',
    `<p>Akroasi on the web is written by Meltemi Apps Ltd. It includes this work by others, each under its own licence:</p>` + list(
      `${out('https://lucide.dev', 'Lucide')} icons (ISC licence).`,
      `${out('https://github.com/kazuhikoarase/qrcode-generator', 'qrcode-generator')} by Kazuhiko Arase, for the Boost codes (MIT licence).`,
      'The App Store, Mac App Store and Apple TV badges are Apple\'s, used as Apple\'s guidelines describe. Apple, the Apple logo, iPhone, iPad, Mac, Apple TV, Apple Watch and CarPlay are trademarks of Apple Inc.') +
    `<h2>Directories</h2>` + list(`${out('https://podcastindex.org', 'The Podcast Index')}, the open Podcasting 2.0 directory.`, 'Apple\'s podcast directory and charts.') +
    `<p>Podcasts, their artwork, chapters and transcripts belong to their publishers. <a href="/third-party.txt">Plain-text list</a>.</p>`],
};
export { APP_STORE };
