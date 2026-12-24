// Settings, in the order and words of the Apple app, and the pages under it. Where a browser can't do what the app does
// (iCloud, downloads, the system language setting) the page says what it does instead.
import { t, LANGUAGES, formatRate, formatDate, language } from '../../core/i18n.js';
import { RATES } from '../../core/player.js';
import { parseFeed } from '../../core/feed.js';
import { feedLink } from '../../core/links.js';
import { h, icon, button, link, outLink, artwork } from '../dom.js';
import { app } from '../context.js';
import { field, sectionHeader, spinner, state, toast, toggle } from '../parts.js';
import { page, back } from './common.js';
import { sats } from './boost.js';
import { EMAIL, SOURCE, APPLE_SOURCE, VERSION } from './site.js';

const label = (text, glyph, color) => h('span.set-label', null, h('span.set-icon', { style: { background: color } }, icon(glyph)), h('span', null, text));
const row = (href, text, glyph, color, value) => link(href, 'row.card.set-row', label(text, glyph, color), value !== undefined && h('span.value', null, value), icon('chevron-right', 'chev'));
const group = (title, rows, note) => h('section.set-group', null, title && h('h2', null, title), h('div.list', null, rows.filter(Boolean)), note && h('p.note.small', null, note));
function choice(text, glyph, color, value, options, change, key) {
  const sel = h('select', { 'aria-label': text, 'data-key': key, onchange: (e) => change(e.target.value) }, options.map(([v, name]) => h('option', { value: String(v), selected: String(v) === String(value) ? true : undefined }, name)));
  return h('label.row.card.set-row', null, label(text, glyph, color), sel);
}
const syncOn = () => app.settings.get('gpodder').enabled;
const sub = (title, backTo, ...body) => [back(backTo || '/settings', t('Settings')), h('h1', null, title), ...body];

export function settings() {
  return page(() => {
    const S = app.settings, set = (k) => (v) => S.set(k, v);
    return [
      h('header.page-head', null, h('h1', null, t('Settings'))),
      h('section.set-group', null, h('div.list', null,
        h('div.row.card.account', null, icon('circle-user-round', 'huge'), h('span.row-text', null, h('b', null, syncOn() ? t('Sync is on') : t('Not signed in')), h('small', null, syncOn() ? t('Syncing with your own server.') : t('Everything stays on this device. Sign in only if you want sync.')))),
        link('/settings/sync', 'row.card.set-row.plain', h('span', null, syncOn() ? t('Manage sync') : t('Turn on sync (optional)')), icon('chevron-right', 'chev')))),
      group(t('Search'), [
        toggle(t('Search Apple\'s podcast directory'), S.get('appleDirectory'), set('appleDirectory')),
        toggle(t('Search the Podcast Index'), S.get('indexDirectory'), set('indexDirectory')),
      ], t('Only the words you type are sent, with no account, identifier or history.')),
      group(t('Support creators'), [row('/settings/value', t('Value 4 Value'), 'zap', '#F08C00', sats(S.get('boostSats')))]),
      group(t('Appearance'), [
        choice(t('Look'), 'palette', '#7048E8', S.get('skin'), [['aegean', t('Aegean')], ['light', t('Light')]], set('skin'), 'set-look'),
        toggle(t('High contrast'), S.get('highContrast'), set('highContrast')),
        choice(t('Language'), 'globe', '#1971C2', S.get('language'), [['auto', t('Same as the browser')]].concat(LANGUAGES.map(([id, name]) => [id, id === 'en' ? 'English (U.K.)' : name])), set('language'), 'set-language'),
      ]),
      group(t('Listening'), [
        row('/settings/playback', t('Playback'), 'circle-play', '#3B5BDB'),
        row('/settings/sync', t('Cloud sync'), 'cloud', '#1C7ED6', syncOn() ? t('On') : t('Off')),
      ]),
      group('', [row('/settings/advanced', t('Advanced'), 'wrench', '#495057')], t('Optional tools for moving between apps and adding shows by hand.')),
      group(t('About'), [
        row('/settings/features', t('Features'), 'sparkles', '#3BA9AD'),
        row('/settings/privacy', t('Open Source & Privacy'), 'hand', '#0CA678'),
        row('/terms', t('Terms of Service'), 'file-text', '#5C7CFA'),
        row('/privacy', t('Privacy Policy'), 'lock', '#495057'),
        row('/licence', t('Licence & credits'), 'code', '#862E9C'),
        h('a.row.card.set-row', { href: 'mailto:' + EMAIL + '?subject=Akroasi%20web%20feedback' }, label(t('Send feedback'), 'mail', '#E64980'), h('span.value', null, EMAIL)),
        h('div.row.card.set-row', null, label(t('Version'), 'info', '#868E96'), h('span.value', null, VERSION)),
      ]),
      h('p.note.small.centre', null, '© 2026 Meltemi Apps Ltd'),
    ];
  }, { title: t('Settings') });
}

export function settingsPage(name) {
  const make = PAGES[name];
  return make ? make() : page(() => [state('circle-help', t('This page doesn’t exist'), null, link('/settings', 'prime', t('Settings')))]);
}

const PAGES = {
  playback: () => page(() => {
    const S = app.settings, num = (k) => (v) => S.set(k, Number(v)), secs = (list) => list.map((n) => [n, t('%lld s', n)]);
    return sub(t('Playback'), null, group('', [
      choice(t('Default speed'), 'gauge', '#3B5BDB', S.get('speed'), RATES.map((r) => [r, formatRate(r)]), num('speed'), 'set-speed'),
      choice(t('Skip back'), 'rotate-ccw', '#3B5BDB', S.get('skipBack'), secs([5, 10, 15, 30]), num('skipBack'), 'set-back'),
      choice(t('Skip forward'), 'rotate-cw', '#3B5BDB', S.get('skipForward'), secs([10, 15, 30, 45, 60]), num('skipForward'), 'set-forward'),
      toggle(t('Play next in Up Next automatically'), S.get('autoPlayNext'), (v) => S.set('autoPlayNext', v)),
      choice(t('Sleep timer when you start listening'), 'moon', '#5F3DC4', S.get('sleepDefault'), [['off', t('Off')]].concat([15, 30, 45, 60].map((m) => [m, t('%lld minutes', m)]), [['episode', t('End of episode')]]), (v) => S.set('sleepDefault', v === 'off' || v === 'episode' ? v : Number(v)), 'set-sleep'),
    ], t('Per-show speed and intro/outro skipping are in each show\'s settings.')));
  }, { title: t('Playback') }),

  value: () => page(() => {
    const S = app.settings, list = app.library.boosts();
    return sub(t('Value 4 Value'), null,
      h('p', null, t('Send support straight to creators, split the way their feed asks. Your own wallet app holds the money and makes the payment; this app never does.')),
      group(t('Amount'), [choice(t('Default boost: %lld sats', S.get('boostSats')), 'zap', '#F08C00', S.get('boostSats'), [100, 500, 1000, 2100, 5000, 10000, 21000, 50000, 100000].map((n) => [n, sats(n)]), (v) => S.set('boostSats', Number(v)), 'set-sats')]),
      group(t('Wallet'), [], t('Boosts open in the wallet app that handles lightning: links on this device.')),
      group(t('Boost history (this device only)'), list.length ? list.map((b) => h('div.row.card', null, icon('zap', 'tint'), h('span.row-text', null, h('b', null, b.show), h('small', null, [b.episode, b.recipient, formatDate(b.date)].filter(Boolean).join(' · '))), h('span.value.num', null, sats(b.sats)))) : [h('p.note', null, t('No boosts yet.'))]),
      list.length > 0 && h('div.btns', null, button('danger', { 'data-key': 'clear-boosts', press: () => app.library.clearBoosts() }, t('Clear history'))));
  }, { title: t('Value 4 Value') }),

  sync: () => syncPage(),
  advanced: () => page(() => sub(t('Advanced'), null,
    group(t('Library'), [
      row('/settings/add', t('Add by RSS link'), 'rss', '#E8590C'),
      row('/settings/import', t('Import OPML'), 'download', '#1098AD'),
      app.library.allShows().length > 0 && h('button.row.card.set-row', { type: 'button', 'data-key': 'export-opml', onclick: () => save('akroasi-subscriptions.opml', app.service.exportOPML(), 'text/x-opml') }, label(t('Export OPML'), 'upload', '#1098AD')),
    ], t('OPML is the subscription list format podcast apps use to move between each other.')),
    group(t('Backup'), [
      h('button.row.card.set-row', { type: 'button', 'data-key': 'export-backup', onclick: () => save('akroasi-backup-' + new Date().toISOString().slice(0, 10) + '.json', app.service.backup(), 'application/json') }, label(t('Export backup'), 'archive', '#2B8A3E')),
      row('/settings/import', t('Import backup'), 'archive-restore', '#2B8A3E'),
    ], t('Everything this browser keeps: shows, positions, Up Next, clips, stations, boosts and settings, in one file. Passwords are left out.')),
    group('', [row('/settings/index', t('Podcast Index key'), 'key', '#868E96', app.service.ownKey() ? t('Your key') : t('Built in'))]),
    group('', [h('button.row.card.set-row', { type: 'button', 'data-key': 'refresh-all-set', onclick: async () => { toast(t('Refresh all podcasts') + '…'); const n = await app.service.refreshAll(); toast(n ? t('%lld couldn\'t be reached', n) : t('Up to date')); } }, label(t('Refresh all podcasts'), 'refresh-cw', '#0B7285'))]),
  ), { title: t('Advanced') }),

  index: () => indexPage(),
  add: () => addPage(),
  import: () => importPage(),
  features: () => page(() => {
    const rows = (list) => h('div.list', null, list.map(([glyph, a, b]) => h('div.row.card', null, icon(glyph, 'tint'), h('span.row-text', null, h('b', null, a), h('small', null, b)))));
    return sub(t('Features'), null,
      h('h2', null, t('Listening')), rows([
        ['star', t('Favourites'), t('Star shows and stations to keep them at the top of your library.')],
        ['list', t('Chapters and transcripts'), t('Jump between chapters; transcripts follow the audio and can be searched.')],
        ['list-music', t('Up Next and stations'), t('Your queue, and playlists built from the shows you choose.')],
        ['gauge', t('Speed, skips and sleep timer'), t('Per-show speed and intro and outro skipping.')],
        ['scissors', t('Clips'), t('Keep the moments you want to remember.')],
        ['keyboard', t('Keyboard and media keys'), t('Space plays and pauses, the arrows skip, and your keyboard\'s media keys and lock screen work too.')],
      ]),
      h('h2', null, t('Private and open')), rows([
        ['hand', t('No account, no tracking'), t('No analytics and no servers of ours. Every network request is listed in the app.')],
        ['zap', t('Podcasting 2.0 and Value 4 Value'), t('Credits, soundbites and boosts through your own wallet.')],
        ['code', t('Open source'), t('Import and export OPML, or add any show by its RSS link.')],
      ]),
      h('p.note', null, link('/apps', '', t('Widgets, Siri, Apple Watch, downloads and captions are in the apps. CarPlay is coming with the next iPhone update.'))));
  }, { title: t('Features') }),

  privacy: () => page(() => {
    const S = app.settings, own = !!app.service.ownKey(), g = S.get('gpodder');
    const req = [
      [t('RSS feeds'), t('Direct to each publisher you follow. Conditional requests, no cookies.') + ' ' + t('When a publisher doesn\'t let web pages read its feed, this site\'s own server fetches it for you and keeps nothing.'), true],
      [t('Episode audio'), t('Always straight from the publisher or their host, when you play an episode. Never through our server.'), true],
      [t('Chapters & transcripts'), t('From the publisher, only when you open an episode.'), true],
      [t('Artwork'), t('From the publisher or the directory you searched. Your browser may keep a copy in its cache.'), true],
      [t('Podcast search — Apple\'s podcast directory'), t('On by default. Sent only what you type and the store regions searched (and your region, for popular shows). No account, identifier or history.'), S.get('appleDirectory')],
      [t('Podcast search — Podcast Index'), own ? t('With your own key, straight from your browser. Sent only what you type, and whether the Value filter is on.') : t('Through this site\'s server, which adds the site\'s key. Sent only what you type, and whether the Value filter is on. No account, identifier or history.'), S.get('indexDirectory')],
      [t('Share links'), t('When you share a show or open a shared link, this site\'s server asks the Podcast Index which show it is. Nothing is kept.'), true],
      [t('Self-hosted sync'), t('Only to the gPodder-compatible server you enter; through this site\'s server only if yours doesn\'t allow web pages. Your password is never kept there.'), g.enabled],
      [t('Value 4 Value'), t('None from this app. Boosts open your own wallet app; the boost history stays on this device.'), false],
    ];
    return sub(t('Open Source & Privacy'), null,
      h('p', null, t('No analytics, no tracking and no data collection of any kind: no accounts, no cookies, no crash reporters, no ad networks and no logs about visitors. Your shows, positions, Up Next, clips, stations and boosts stay in this browser unless you turn on sync.')),
      h('h2', null, t('Every network request this app makes')),
      h('div.list', null, req.map(([a, b, on]) => h('div.row.card.request', null, h('span.row-text', null, h('b', null, a), h('small', null, b)), h('span.state-tag' + (on ? '.on' : ''), null, on ? t('On') : t('Off'))))),
      h('h2', null, t('Identity')),
      h('div.row.card', null, h('span.row-text', null, h('b', null, t('User-Agent')), h('small.mono', null, navigator.userAgent))),
      h('p.note.small', null, t('Requests carry no cookies, no advertising or device identifier and no account. Your browser writes the User-Agent itself and doesn\'t let web pages change it. Requests made by this site\'s server say only “Akroasi/1.0”.')),
      h('h2', null, t('Open source')),
      h('div.list', null, link('/licence', 'row.card.set-row', label(t('Licence'), 'code', '#862E9C'), h('span.value', null, 'GPL-3.0'), icon('chevron-right', 'chev')),
        outLink(APPLE_SOURCE, 'row.card.set-row', label(t('Source code'), 'code-xml', '#212529'), h('span.value', null, 'GitHub'), icon('external-link', 'chev')),
        h('a.row.card.set-row', { href: SOURCE, download: '' }, label(t('Source code of this site'), 'file-archive', '#212529'), h('span.value', null, 'ZIP'))),
      h('p.note.small', null, t('Plain JavaScript with no framework, analytics or third-party scripts. One small library draws the Boost codes (qrcode-generator, MIT); icons are Lucide (ISC).')));
  }, { title: t('Open Source & Privacy') }),
};

/** Downloads a file this page made; nothing leaves the browser. */
function save(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h('a', { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function syncPage() {
  const draft = Object.assign({}, app.settings.get('gpodder'));
  let status = '';
  return page((p) => {
    const on = app.settings.get('gpodder').enabled;
    const say = (s) => { status = s; const el = p.el.querySelector('[data-key="sync-status"]'); if (el) el.textContent = s; };
    const signIn = async () => {
      if (!/^https:\/\//i.test(draft.server)) { say(t('Use an https:// address.')); return; }
      say(t('Connecting…'));
      try {
        const client = app.service.gpodder(draft);
        await client.login();
        await client.subscriptionChanges(0);
        await app.settings.set('gpodder', Object.assign({}, draft, { enabled: true, since: 0 }));
        say(t('Signed in. Syncing now.'));
        await app.service.sync(true);
        say(t('Sync is on') + '. ' + t('Syncing with your own server.'));
      } catch (e) { say(t('Couldn\'t sign in. Check the address, username and app password.')); }
    };
    const f = (key, text, o) => field(text, Object.assign({ value: draft[key], input: (v) => { draft[key] = v.trim(); } }, o));
    return sub(t('Cloud sync'), null,
      h('p', null, t('Off by default. Turn one on to keep subscriptions, Up Next and progress in step across your devices. We never see the data.')),
      group(t('iCloud'), [h('div.row.card', null, icon('cloud-off', 'tint'), h('span.row-text', null, h('b', null, t('iCloud')), h('small', null, t('iCloud sync is in the Apple apps only: a web page can\'t reach your iCloud. Use your own server below, or move your library with a backup.'))))]),
      group(t('Self-hosted server'), [
        f('server', t('Server address'), { type: 'url', placeholder: 'https://', inputmode: 'url' }), f('username', t('Username'), { autocomplete: 'username' }), f('password', t('App password'), { type: 'password', autocomplete: 'current-password' }),
      ], t('gPodder-compatible, such as Nextcloud gPodder Sync. HTTPS only. Your password is kept in this browser and sent only to your server.')),
      h('p.note', { role: 'status', 'data-key': 'sync-status' }, status || (on ? t('Sync is on') + '. ' + t('Syncing with your own server.') : t('Everything stays on this device. Sign in only if you want sync.'))),
      h('div.btns', null, button('prime', { 'data-key': 'sign-in', press: signIn }, t('Sign in')),
        on && button('secondary', { 'data-key': 'sync-now', press: async () => { say(t('Connecting…')); try { await app.service.sync(true); say(t('Up to date')); } catch (e) { say(t('Sync with your server failed. Check the address and password in Settings.')); } } }, icon('refresh-cw'), t('Sync now')),
        on && button('danger', { 'data-key': 'sync-off', press: () => { Object.assign(draft, { enabled: false, server: '', username: '', password: '', since: 0 }); status = ''; app.settings.set('gpodder', Object.assign({}, draft)).then(() => p.refresh()); } }, t('Turn off and forget the password'))));
  }, { title: t('Cloud sync') });
}

function indexPage() {
  const draft = Object.assign({ key: '', secret: '', base: '' }, app.settings.get('indexKey'));
  return page(() => sub(t('Podcast Index key'), '/settings/advanced',
    h('p', null, t('Optional. Search already works without this. A free key of your own from podcastindex.org, or a proxy you run, replaces the site\'s built-in access. It is kept only in this browser and sent only to the Podcast Index.')),
    field(t('API key'), { value: draft.key, input: (v) => { draft.key = v.trim(); } }),
    field(t('API secret'), { type: 'password', value: draft.secret, input: (v) => { draft.secret = v.trim(); } }),
    field(t('Proxy URL (optional)'), { type: 'url', value: draft.base, placeholder: 'https://api.podcastindex.org/api/1.0', input: (v) => { draft.base = v.trim(); } }),
    h('div.btns', null, button('prime', { 'data-key': 'save-key', press: () => { if (!draft.key || !draft.secret) return; app.settings.set('indexKey', Object.assign({}, draft)); toast(t('Save')); app.go('/settings/advanced'); } }, t('Save')),
      app.service.ownKey() && button('danger', { 'data-key': 'remove-key', press: () => { app.settings.set('indexKey', null); app.go('/settings/advanced'); } }, t('Remove key')))), { title: t('Podcast Index key') });
}

function addPage() {
  let text = '', found = null, busy = false;
  return page((p) => {
    const lookUp = async () => {
      const url = feedLink(text);
      if (!url || busy) return;
      busy = true; found = 'loading'; p.refresh();
      try {
        const got = await app.service.http.feed(url);
        if (/<opml[\s>]/i.test(got.text.slice(0, 2000))) { found = null; busy = false; toast(t('Adding your shows…')); const n = await app.service.importOPML(got.text); toast(report(n)); app.go('/library'); return; }
        found = app.library.show(url) || app.library.preview(got.url || url, parseFeed(got.text), { validators: got.validators });
      } catch (e) { found = 'failed'; }
      busy = false; p.refresh();
    };
    const input = field(t('Podcast link'), { type: 'url', value: text, placeholder: 'https://', inputmode: 'url', enter: 'go', input: (v) => { text = v; }, done: (v) => { text = v; lookUp(); } });
    setTimeout(() => { if (!found && document.activeElement === document.body) input.input.focus(); }, 0);
    return sub(t('Add with a link'), '/search',
      h('p', null, t('Paste the link a show publishes for podcast apps. It is fetched straight from the publisher; nobody else learns what you follow.')),
      input, h('div.btns', null, button('prime', { 'data-key': 'look-up', press: lookUp }, t('Look up'))),
      h('p.note.small', null, t('Supports %@', 'https://, podcast://, feed://, itpc://, pcast://') + ' · ' + t('The web address of an OPML list works too: every show in it is added.')),
      found === 'loading' && spinner(),
      found === 'failed' && state('circle-alert', t('Couldn\'t add that podcast link.'), t('That link doesn\'t lead to a podcast. Check it and try again.')),
      found && typeof found === 'object' && [sectionHeader(t('Preview')), h('div.row.card', null, artwork(found.art || found.image, found.title, 72), h('span.row-text', null, h('b', null, found.title), h('small', null, found.author), h('small', null, t('%lld episodes', found.episodes.length)))),
        h('div.btns', null, app.library.shows[found.feedURL] ? link('/show/' + encodeShow(found), 'secondary', t('Following')) : button('prime', { 'data-key': 'add-follow', press: () => { app.service.follow(found); toast(t('Podcast added.')); app.go('/show/' + encodeShow(found)); } }, icon('plus'), t('Follow')))]);
  }, { title: t('Add with a link') });
}
const encodeShow = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s.feedURL))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const report = (n) => [t('Imported %lld shows', n.added), n.had && t('%lld already in your library', n.had), n.failed && t('%lld couldn\'t be reached', n.failed)].filter(Boolean).join(' · ');

let lastImport = '';
function importPage() {
  return page(() => {
    const input = h('input', { type: 'file', accept: '.opml,.xml,.json,text/xml,application/xml,application/json,text/x-opml', hidden: true, 'data-key': 'import-file' });
    // The library redraws this page as shows arrive, so the outcome is kept outside it.
    const status = h('p.note', { role: 'status', 'data-key': 'import-status' }, lastImport);
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const say = (text) => { lastImport = text; const now = document.querySelector('main [data-key="import-status"]'); (now || status).textContent = text; };
      say(t('Adding your shows…'));
      try { const n = await app.service.restore(await file.text()); say(report(n)); toast(report(n)); } catch (e) { say(t('That file isn\'t an OPML list or an Akroasi backup.')); }
      input.value = '';
    });
    return sub(t('Import from another app'), '/settings/advanced',
      h('p', null, t('In your other podcast app, look for Export or Share subscriptions. Save the file, then choose it here.')),
      h('p.note.small', null, t('An OPML file from Akroasi on iPhone, iPad or Mac, or a backup from this site, works too.')),
      input, h('div.btns', null, button('prime', { 'data-key': 'choose-file', press: () => input.click() }, icon('file-up'), t('Choose file'))),
      status, h('p.note.small', null, t('The file is read on this device. Each show is then fetched from its publisher.')));
  }, { title: t('Import from another app') });
}

export { language };
