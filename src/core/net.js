// How a web page reaches publishers. Each request goes straight to the publisher first. Most podcast hosts don't allow web
// pages to read their files (CORS), so when the browser refuses, the same request goes once through /api/feed on our own
// Worker, which reads only public feed-like text and keeps nothing. Hosts that refused are remembered for this visit only.
import { HTTP } from './http.js';

/** A fetch-like function: direct, then through the Worker. `relay` is the Worker's address ('' in tests). */
export function webFetcher({ fetch: f = (u, o) => globalThis.fetch(u, o), relay = '/api/feed', origin = () => (typeof location === 'undefined' ? '' : location.origin) } = {}) {
  // Apple's chart host never lets web pages read it (checked December 2026), so it always goes through the Worker.
  const refused = new Set(['rss.marketingtools.apple.com']);
  const host = (u) => { try { return new URL(u).host; } catch (e) { return ''; } };
  const viaWorker = async (url, o) => {
    const h = o.headers || {}, body = { url };
    if (h['If-None-Match']) body.etag = h['If-None-Match'];
    if (h['If-Modified-Since']) body.lastModified = h['If-Modified-Since'];
    const r = await f(relay, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin', cache: 'no-store', signal: o.signal });
    // The Worker passes the publisher's status, validators and final address back in its own headers.
    const status = Number(r.headers.get('x-status')) || r.status;
    return {
      ok: status >= 200 && status < 300, status, url: r.headers.get('x-url') || url, relayed: true,
      headers: { get: (k) => ({ etag: r.headers.get('x-etag'), 'last-modified': r.headers.get('x-last-modified'), 'content-type': r.headers.get('x-content-type') })[k.toLowerCase()] || null },
      arrayBuffer: () => r.arrayBuffer(), text: () => r.text(),
    };
  };
  const fetcher = async (url, o = {}) => {
    const same = origin() && String(url).indexOf(origin() + '/') === 0;
    if (same || /^\//.test(url) || o.method === 'POST' || o.direct) return f(url, o);
    const h = host(url);
    if (!refused.has(h)) {
      try { return await f(url, o); } catch (e) {
        if (o.signal && o.signal.aborted) throw e;
        refused.add(h); // a CORS refusal or a network failure looks the same to a page
      }
    }
    if (!/^https?:\/\//i.test(url)) throw new Error('not a web address');
    return viaWorker(url, o);
  };
  fetcher.refused = refused;
  return fetcher;
}

export function webHTTP(options) { return new HTTP(webFetcher(options)); }

/** The visitor's home region: from the device's time zone, then its language. Never from the location. */
const ZONES = {
  'Europe/Athens': 'gr', 'Asia/Nicosia': 'cy', 'Europe/Nicosia': 'cy', 'Europe/London': 'gb', 'Europe/Dublin': 'ie', 'Europe/Madrid': 'es', 'Atlantic/Canary': 'es', 'Europe/Rome': 'it', 'Europe/Paris': 'fr',
  'Europe/Berlin': 'de', 'Europe/Vienna': 'at', 'Europe/Zurich': 'ch', 'Europe/Brussels': 'be', 'Europe/Amsterdam': 'nl', 'Europe/Lisbon': 'pt', 'Europe/Stockholm': 'se', 'Europe/Oslo': 'no', 'Europe/Copenhagen': 'dk',
  'Europe/Helsinki': 'fi', 'Europe/Warsaw': 'pl', 'Europe/Prague': 'cz', 'Europe/Budapest': 'hu', 'Europe/Bucharest': 'ro', 'Europe/Sofia': 'bg', 'Europe/Istanbul': 'tr', 'Europe/Kyiv': 'ua', 'Europe/Kiev': 'ua',
  'America/Mexico_City': 'mx', 'America/Cancun': 'mx', 'America/Monterrey': 'mx', 'America/Tijuana': 'mx', 'America/Bogota': 'co', 'America/Lima': 'pe', 'America/Santiago': 'cl', 'America/Argentina/Buenos_Aires': 'ar',
  'America/Sao_Paulo': 'br', 'America/Toronto': 'ca', 'America/Vancouver': 'ca', 'America/Montreal': 'ca', 'Australia/Sydney': 'au', 'Australia/Melbourne': 'au', 'Pacific/Auckland': 'nz', 'Asia/Tokyo': 'jp', 'Asia/Kolkata': 'in',
  'Asia/Singapore': 'sg', 'Africa/Johannesburg': 'za',
};
export function homeRegion(zone, languages) {
  if (ZONES[zone]) return ZONES[zone];
  if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Kentucky|Boise)/.test(zone || '') || zone === 'Pacific/Honolulu') return 'us';
  for (const l of languages || []) {
    const m = /^[a-z]{2,3}-([A-Za-z]{2})$/.exec(l || '');
    if (m) return m[1].toLowerCase();
    const lang = String(l || '').slice(0, 2).toLowerCase();
    const guess = { el: 'gr', es: 'es', it: 'it', fr: 'fr', de: 'de', pt: 'pt', nl: 'nl' }[lang];
    if (guess) return guess;
  }
  return 'us';
}
