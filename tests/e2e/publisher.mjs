// A small local publisher and directory for the end-to-end tests and the screenshots (copied from Akroasi-TV).
// Every show, person and episode is fictional (the Apple app's own sample library).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const here = import.meta.dirname, fixtures = path.resolve(here, '../fixtures');
const catalogue = JSON.parse(fs.readFileSync(path.join(here, 'fixtures/catalogue.json'), 'utf8'));
export const PORT = Number(process.env.PORT || 8790), BASE = `http://127.0.0.1:${PORT}`;
const longAudio = path.join(here, '../../.cache/long.mp3'); // made by scripts/screens.mjs for realistic times
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const DAY = 86400000, FEATURED = 3154;

const GLYPHS = { // one simple drawing per show, so no one's logo is used
  'signal-garden': 'M300 400v-160M220 220a110 110 0 0 1 160 0M170 170a180 180 0 0 1 260 0', 'open-source-hour': 'M230 200l-100 100 100 100M370 200l100 100-100 100M330 170l-60 260',
  'island-stories': 'M150 400h300M190 400V260M260 400V260M340 400V260M410 400V260M150 250l150-90 150 90z', 'old-maps': 'M140 190l110-40 100 40 110-40v260l-110 40-100-40-110 40zM250 150v260M350 190v260',
  'quiet-orbit': 'M380 360a130 130 0 1 1-110-190 100 100 0 0 0 110 190zM430 170v50M405 195h50', 'salt-and-thyme': 'M220 150v300M180 150v90a40 40 0 0 0 80 0v-90M380 450V150c-60 40-60 140 0 170',
  'morning-dispatch': 'M150 170h300v260H150zM190 220h220M190 280h100M190 330h100M190 380h220M330 280h80v50h-80z', 'night-ferry': 'M140 330h320l-50 90H190zM200 330v-80h200v80M300 250v-80',
  'small-steps': 'M300 160v20M300 220l-60 80M300 220l60 60 60 10M300 220v100l-50 110M300 320l60 110', touchline: 'M140 180h320v240H140zM300 180v240M300 345a45 45 0 1 0 0-90 45 45 0 0 0 0 90z',
};
const cover = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${s.colors[0]}"/><stop offset="1" stop-color="${s.colors[1]}"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><path d="${GLYPHS[s.id] || 'M180 420V180l240-40v240M180 420a45 35 0 1 1-60-30M420 380a45 35 0 1 1-60-30'}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/><text x="300" y="540" fill="#fff" font-family="Helvetica,Arial" font-weight="700" font-size="${s.title.length > 20 ? 36 : 46}" text-anchor="middle">${x(s.title)}</text></svg>`;

const audioURL = (long) => `${BASE}/audio/${long ? 'long' : 'tone'}.mp3`;
function feed(lang, s, long) {
  const c = catalogue[lang], featured = s.id === 'signal-garden';
  const item = (title, n) => {
    const main = featured && n === 0, secs = long ? (main ? FEATURED : 1500 + n * 420) : 180;
    return `<item><title>${x(title)}</title><guid>${s.id}-${n}</guid><pubDate>${new Date(Date.now() - (n * 7 + 1) * DAY - s.title.length * 3600000).toUTCString()}</pubDate><itunes:duration>${secs}</itunes:duration><itunes:episode>${s.count - n}</itunes:episode>
<link>https://${s.id}.example/${n}</link><description><![CDATA[<p>${x(s.summary)}</p><p>${x(title)}.</p>]]></description><enclosure url="${n === 3 ? `${BASE}/audio/tone.m4a` : audioURL(long)}?e=${s.id}-${n}" type="${n === 3 ? 'audio/mp4' : 'audio/mpeg'}" length="1"/>
${main ? `<podcast:chapters url="${BASE}/${lang}/chapters${long ? '-long' : ''}.json" type="application/json+chapters"/><podcast:transcript url="${BASE}/${lang}/transcript${long ? '-long' : ''}.vtt" type="text/vtt"/><podcast:soundbite startTime="20" duration="12">${x(c.chapters[2])}</podcast:soundbite>${c.hosts.map((p) => `<podcast:person role="host">${x(p)}</podcast:person>`).join('')}` : ''}</item>`;
  };
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:podcast="https://podcastindex.org/namespace/1.0"><channel><title>${x(s.title)}</title><link>https://${s.id}.example/</link><description>${x(s.summary)}</description><itunes:author>${x(s.author)}</itunes:author><itunes:image href="${BASE}/${lang}/art/${s.id}.svg"/><itunes:category text="${x(s.category)}"/>
${featured ? `<podcast:funding url="https://signal-garden.example/support"></podcast:funding><podcast:location geo="geo:37.98,23.72">Αθήνα</podcast:location><podcast:value type="lightning" method="keysend">${c.recipients.map(([n, v], i) => `<podcast:valueRecipient name="${x(n)}" type="${i ? 'node' : 'lnaddress'}" address="${i ? '02' + 'ab'.repeat(32) : 'theo@signal-garden.example'}" split="${v}"${i === 3 ? ' fee="true"' : ''}/>`).join('')}</podcast:value>` : ''}${s.episodes.map(item).join('')}</channel></rss>`;
}

const stamp = (t) => new Date(t * 1000).toISOString().slice(11, 23);
function extras(lang, what, long) {
  const c = catalogue[lang], total = long ? FEATURED : 180;
  if (what === 'chapters') return JSON.stringify({ version: '1.2.0', chapters: c.chapters.map((title, i) => ({ startTime: Math.round(i * total / c.chapters.length), title, img: i === 2 ? `${BASE}/${lang}/art/quiet-orbit.svg` : undefined, url: i === 2 ? 'https://signal-garden.example/feed' : undefined })) });
  const step = long ? 5 : 4, from = long ? 800 : 0;
  return 'WEBVTT\n\n' + c.transcript.map(([who, text], i) => `${stamp(from + i * step)} --> ${stamp(from + (i + 1) * step)}\n<v ${who}>${text}\n`).join('\n');
}

const apple = (lang, shows, long) => JSON.stringify({ results: shows.map((s) => ({ collectionName: s.title, artistName: s.author, feedUrl: `${BASE}/${lang}/feeds${long ? '-long' : ''}/${s.id}.xml`, artworkUrl600: `${BASE}/${lang}/art/${s.id}.svg`, primaryGenreName: s.category, trackCount: s.count, collectionId: catalogue[lang].shows.indexOf(s) + 1 })) });

/** What the directories answer. The tests send the app's requests for them here. */
export function directory(url, lang = 'en', long = false) {
  const u = new URL(url), c = catalogue[lang];
  if (u.pathname.endsWith('podcasts.json')) return JSON.stringify({ feed: { results: c.shows.map((s, i) => ({ id: String(i + 1), name: s.title })) } });
  if (u.pathname === '/lookup') return apple(lang, c.shows, long);
  const q = (u.searchParams.get('term') || u.searchParams.get('q') || '').toLowerCase(), found = c.shows.filter((s) => (s.title + s.author).toLowerCase().includes(q));
  if (u.pathname === '/search') return apple(lang, found, long);
  if (u.pathname.endsWith('/search/byperson')) {
    const s = c.shows[0];
    return JSON.stringify({ items: c.hosts.some((h) => h.toLowerCase().includes(q)) ? [{ id: 1, title: s.episodes[0], description: c.hosts.join(' '), feedTitle: s.title, feedUrl: `${BASE}/${lang}/feeds${long ? '-long' : ''}/${s.id}.xml`, enclosureUrl: 'https://x.example/a.mp3', guid: `${s.id}-0`, datePublished: Math.floor(Date.now() / 1000) - 86400 }] : [] });
  }
  if (u.pathname.includes('/search/')) return JSON.stringify({ feeds: u.searchParams.get('val') && found.includes(c.shows[0]) ? [{ id: 9, title: c.shows[0].title, url: `${BASE}/${lang}/feeds${long ? '-long' : ''}/signal-garden.xml`, author: c.shows[0].author, artwork: `${BASE}/${lang}/art/signal-garden.svg`, itunesId: 1 }] : [] });
  return null;
}

function send(req, res, body, type) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body), range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
  const head = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
  if (range) {
    const a = Number(range[1]), b = range[2] ? Number(range[2]) : buf.length - 1;
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${buf.length}`, 'Content-Length': b - a + 1 });
    res.end(buf.subarray(a, b + 1));
  } else { res.writeHead(200, { ...head, 'Content-Length': buf.length }); res.end(buf); }
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
export const server = http.createServer((req, res) => {
  const p = new URL(req.url, BASE).pathname, m = /^\/(en|el)\/(feeds|art|chapters|transcript)(-long)?(?:\/([\w-]+))?\.(xml|svg|json|vtt)$/.exec(p);
  if (m) {
    const s = catalogue[m[1]].shows.find((y) => y.id === m[4]);
    if (m[2].startsWith('feeds')) return s ? send(req, res, feed(m[1], s, !!m[3]), 'application/rss+xml') : res.writeHead(404).end();
    if (m[2] === 'art') return send(req, res, cover(s), 'image/svg+xml');
    return send(req, res, extras(m[1], m[2], !!m[3]), m[2] === 'chapters' ? 'application/json' : 'text/vtt');
  }
  if (p.startsWith('/audio/')) return send(req, res, fs.readFileSync(p.includes('long') ? longAudio : path.join(fixtures, path.basename(p))), TYPES[path.extname(p)]);
  if (p === '/opml.xml') return send(req, res, `<opml version="2.0"><body><outline type="rss" xmlUrl="${BASE}/en/feeds/old-maps.xml" text="Old Maps"/><outline type="rss" xmlUrl="${BASE}/en/feeds/touchline.xml" text="T"/><outline type="rss" xmlUrl="${BASE}/en/feeds/none.xml" text="N"/></body></opml>`, 'text/x-opml');
  // A publisher that doesn't let web pages read its feed: the player has to go through the Worker.
  if (p === '/closed/feed.xml') { const s = catalogue.en.shows[4]; const body = Buffer.from(feed('en', s, false)); res.writeHead(200, { 'Content-Type': 'application/rss+xml', 'Content-Length': body.length }); return res.end(body); }
  return res.writeHead(404).end();
});
if (process.argv[1] === import.meta.filename) server.listen(PORT, '127.0.0.1', () => console.log(BASE));
