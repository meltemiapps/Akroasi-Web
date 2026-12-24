// RSS 2.0 and Atom with the iTunes and Podcasting 2.0 namespaces (port of PodcastCore/FeedParser).
import { parseDate, parseDuration } from './time.js';
import { cleanURL } from './text.js';

function space(uri) {
  const u = (uri || '').toLowerCase();
  if (!u) return 'rss';
  if (u.indexOf('itunes.com/dtds/podcast') >= 0) return 'itunes';
  // Tolerate the common incorrect namespace addresses still seen in the wild.
  if (u.indexOf('podcastindex.org/namespace') >= 0 || u.indexOf('podcast-namespace') >= 0) return 'podcast';
  if (u.indexOf('www.w3.org/2005/atom') >= 0) return 'atom';
  if (u.indexOf('purl.org/rss/1.0/modules/content') >= 0) return 'content';
  if (u.indexOf('purl.org/rss/1.0') >= 0 && u.indexOf('modules') < 0) return 'rss';
  return 'other';
}

const name = (el) => space(el.namespaceURI) + ':' + el.localName;
const text = (el) => (el.textContent || '').trim();
const attr = (el, a) => el.getAttribute(a);
const bool = (s) => /^(yes|true|explicit)$/i.test((s || '').trim());
const num = (s) => { const n = parseFloat(s); return isFinite(n) ? n : null; };
const each = (el, fn) => { for (let c = el.firstElementChild; c; c = c.nextElementSibling) fn(c, name(c)); };

function person(el) {
  const n = text(el);
  return n ? { name: n, role: (attr(el, 'role') || 'host').toLowerCase(), group: (attr(el, 'group') || 'cast').toLowerCase(), image: cleanURL(attr(el, 'img')), href: cleanURL(attr(el, 'href')) } : null;
}
const funding = (el) => { const u = cleanURL(attr(el, 'url')); return u ? { url: u, title: text(el) } : null; };
const place = (el) => (text(el) ? { name: text(el), geo: attr(el, 'geo'), osm: attr(el, 'osm') } : null);

function value(el) {
  const v = { type: attr(el, 'type') || 'lightning', method: attr(el, 'method') || 'keysend', suggested: attr(el, 'suggested'), recipients: [] };
  each(el, (c, n) => {
    if (n !== 'podcast:valueRecipient') return;
    v.recipients.push({
      name: attr(c, 'name') || '', type: attr(c, 'type') || 'node', address: attr(c, 'address') || '', split: num(attr(c, 'split')) || 0,
      customKey: attr(c, 'customKey'), customValue: attr(c, 'customValue'), isFee: bool(attr(c, 'fee')),
    });
  });
  return v;
}

function alternate(el) {
  const a = { type: attr(el, 'type'), bitrate: num(attr(el, 'bitrate')), height: num(attr(el, 'height')), title: attr(el, 'title'), isDefault: bool(attr(el, 'default')), sources: [] };
  each(el, (c, n) => { if (n === 'podcast:source') { const u = cleanURL(attr(c, 'uri')); if (u) a.sources.push(u); } });
  return a;
}

function parseItem(item) {
  const e = { guid: '', title: '', summary: '', link: null, published: null, duration: null, image: null, season: null, number: null, explicit: false, audio: null, alternates: [], chaptersURL: null, transcripts: [], soundbites: [], persons: [], location: null, value: null, funding: [] };
  each(item, (el, n) => {
    const v = () => text(el);
    switch (n) {
      case 'rss:title': case 'atom:title': if (!e.title) e.title = v(); break;
      case 'itunes:title': if (v()) e.title = v(); break;
      case 'rss:guid': case 'atom:id': e.guid = v(); break;
      case 'rss:link': e.link = cleanURL(v()); break;
      case 'atom:link': {
        const href = cleanURL(attr(el, 'href')), rel = attr(el, 'rel') || 'alternate';
        if (href && rel === 'enclosure') e.audio = { url: href, length: num(attr(el, 'length')), type: attr(el, 'type') };
        else if (href && rel === 'alternate' && !e.link) e.link = href;
        break;
      }
      case 'rss:pubDate': case 'atom:published': e.published = parseDate(v()); break;
      case 'atom:updated': if (e.published === null) e.published = parseDate(v()); break;
      case 'rss:description': case 'atom:summary': case 'itunes:summary': if (!e.summary) e.summary = v(); break;
      case 'content:encoded': case 'atom:content': if (v()) e.summary = v(); break;
      case 'rss:enclosure': {
        const u = cleanURL(attr(el, 'url'));
        if (u) e.audio = { url: u, length: num(attr(el, 'length')), type: attr(el, 'type') };
        break;
      }
      case 'itunes:image': e.image = cleanURL(attr(el, 'href')) || e.image; break;
      case 'itunes:duration': e.duration = parseDuration(v()); break;
      case 'itunes:season': case 'podcast:season': e.season = parseInt(v(), 10) || null; break;
      case 'itunes:episode': case 'podcast:episode': { const k = parseInt(v(), 10); if (isFinite(k)) e.number = k; break; }
      case 'itunes:explicit': e.explicit = bool(v()); break;
      case 'podcast:chapters': e.chaptersURL = cleanURL(attr(el, 'url')); break;
      case 'podcast:transcript': { const u = cleanURL(attr(el, 'url')); if (u && attr(el, 'type')) e.transcripts.push({ url: u, type: attr(el, 'type'), language: attr(el, 'language') }); break; }
      case 'podcast:soundbite': { const s = num(attr(el, 'startTime')), d = num(attr(el, 'duration')); if (s !== null && d !== null) e.soundbites.push({ start: s, duration: d, title: v() || null }); break; }
      case 'podcast:person': { const p = person(el); if (p) e.persons.push(p); break; }
      case 'podcast:location': e.location = place(el) || e.location; break;
      case 'podcast:funding': { const f = funding(el); if (f) e.funding.push(f); break; }
      case 'podcast:value': e.value = value(el); break;
      case 'podcast:alternateEnclosure': e.alternates.push(alternate(el)); break;
      default:
    }
  });
  if (!e.guid) e.guid = (e.audio && e.audio.url) || e.link || e.title;
  return e;
}

export function parseFeed(xml) {
  const doc = new DOMParser().parseFromString(xml.replace(/^[\s\ufeff]+/, ''), 'application/xml');
  const root = doc.documentElement;
  const kind = root && root.localName;
  // A feed broken near its end still gives everything before the break, as on Apple devices.
  if (kind !== 'rss' && kind !== 'RDF' && !(kind === 'feed' && space(root.namespaceURI) === 'atom')) throw new Error('not a feed');

  const f = { title: '', link: null, summary: '', author: '', language: null, image: null, categories: [], explicit: false, podcastGUID: null, locked: null, funding: [], persons: [], location: null, value: null, hasLiveItem: false, episodes: [] };
  let channelImage = null;

  const channel = (el, n) => {
    const v = () => text(el);
    switch (n) {
      case 'rss:channel': each(el, channel); break;
      case 'rss:item': case 'atom:entry': f.episodes.push(parseItem(el)); break;
      case 'rss:title': case 'atom:title': f.title = v(); break;
      case 'rss:link': f.link = cleanURL(v()); break;
      case 'atom:link': if ((attr(el, 'rel') || 'alternate') === 'alternate' && !f.link) f.link = cleanURL(attr(el, 'href')); break;
      case 'rss:description': case 'atom:subtitle': case 'itunes:summary': if (!f.summary) f.summary = v(); break;
      case 'itunes:author': if (!f.author) f.author = v(); break;
      case 'atom:author': each(el, (c, m) => { if (m === 'atom:name' && !f.author) f.author = text(c); }); break;
      case 'rss:language': f.language = v(); break;
      case 'rss:image': each(el, (c, m) => { if (m === 'rss:url') channelImage = cleanURL(text(c)); }); break;
      case 'atom:logo': case 'atom:icon': if (!channelImage) channelImage = cleanURL(v()); break;
      case 'itunes:image': f.image = cleanURL(attr(el, 'href')) || f.image; break;
      case 'itunes:category': { const c = (attr(el, 'text') || '').trim(); if (c && f.categories.indexOf(c) < 0) f.categories.push(c); break; }
      case 'itunes:explicit': f.explicit = bool(v()); break;
      case 'podcast:guid': f.podcastGUID = v(); break;
      case 'podcast:locked': f.locked = { isLocked: bool(v()), owner: attr(el, 'owner') }; break;
      case 'podcast:funding': { const x = funding(el); if (x) f.funding.push(x); break; }
      case 'podcast:person': { const p = person(el); if (p) f.persons.push(p); break; }
      case 'podcast:location': f.location = place(el) || f.location; break;
      case 'podcast:value': f.value = value(el); break;
      case 'podcast:liveItem': f.hasLiveItem = true; break;
      default:
    }
  };
  each(root, channel);
  if (!f.image) f.image = channelImage;

  // Newest first, keeping feed order for undated items.
  f.episodes = f.episodes.map((e, i) => [e, i]).sort((a, b) => (
    a[0].published !== null && b[0].published !== null ? b[0].published - a[0].published || a[1] - b[1] : a[1] - b[1]
  )).map((p) => p[0]);
  return f;
}

/** Each recipient's share of the total split, fees included. */
export function valueShares(v) {
  const total = v.recipients.reduce((t, r) => t + Math.max(0, r.split), 0);
  return v.recipients.map((r) => ({ recipient: r, fraction: total > 0 ? Math.max(0, r.split) / total : 0 }));
}
