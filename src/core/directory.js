// Podcast search across Apple's public directory and the Podcast Index (port of PodcastCore/Directory).
import { fold, webURL } from './text.js';
import { sha1Hex } from './sha1.js';

const query = (o) => Object.keys(o).filter((k) => o[k] !== undefined).map((k) => encodeURIComponent(k) + (o[k] === null ? '' : '=' + encodeURIComponent(o[k]))).join('&');
const int = (x) => (x == null || !isFinite(x) ? null : Number(x));

// Apple

export const appleSearchURL = (term, country) => 'https://itunes.apple.com/search?' + query({ media: 'podcast', entity: 'podcast', limit: 30, term, country: country.toLowerCase() });

/** Entries without a feed are dropped: they cannot be followed. */
export function decodeApple(json) {
  return (json.results || []).filter((i) => i.collectionName && webURL(i.feedUrl)).map((i) => ({
    title: i.collectionName, author: i.artistName || '', feedURL: webURL(i.feedUrl), artwork: i.artworkUrl600 || i.artworkUrl100 || null,
    genre: i.primaryGenreName || null, episodeCount: int(i.trackCount), appleID: int(i.collectionId), podcastGUID: null, description: null,
    valueEnabled: false, sources: ['apple'],
  }));
}

export class AppleDirectory {
  constructor(http) { this.http = http; }

  async search(term, country) { return decodeApple(await this.http.json(appleSearchURL(term, country))); }

  /** Apple's chart service sometimes hangs for one list length and answers for another, so there is a way round it. */
  async chart(cc, limit) {
    const quick = { timeout: 6000 };
    for (const n of [limit, limit * 2]) {
      try { return (await this.http.json(`https://rss.marketingtools.apple.com/api/v2/${cc}/podcasts/top/${n}/podcasts.json`, quick)).feed.results.map((r) => Number(r.id)); } catch (e) { /* next */ }
    }
    const old = await this.http.json(`https://itunes.apple.com/${cc}/rss/toppodcasts/limit=${limit}/json`);
    return [].concat(old.feed.entry || []).map((e) => Number(e.id.attributes['im:id']));
  }

  /** The region's top shows: the chart gives IDs, one lookup gives their feeds. Chart order is kept. */
  async top(country, limit = 25) {
    const cc = country.toLowerCase();
    const ids = (await this.chart(cc, limit)).slice(0, limit);
    if (!ids.length) return [];
    const found = decodeApple(await this.http.json('https://itunes.apple.com/lookup?' + query({ id: ids.join(','), entity: 'podcast', country: cc })));
    const rank = (r) => { const i = ids.indexOf(r.appleID); return i < 0 ? 1e6 : i; };
    return found.sort((a, b) => rank(a) - rank(b));
  }
}

// Podcast Index

export const INDEX_BASE = 'https://api.podcastindex.org/api/1.0';

export function indexHeaders(key, secret, now) {
  const time = String(Math.floor(now / 1000));
  return { 'X-Auth-Key': key, 'X-Auth-Date': time, Authorization: sha1Hex(key + secret + time) };
}

export function decodeIndexFeeds(json, valueEnabled = false) {
  return (json.feeds || []).filter((f) => f.title && webURL(f.url) && !f.dead).map((f) => {
    const cats = f.categories ? Object.keys(f.categories).sort((a, b) => a - b) : [];
    return {
      title: f.title, author: f.author || f.ownerName || '', feedURL: webURL(f.url), artwork: f.artwork || f.image || null,
      genre: cats.length ? f.categories[cats[0]] : null, episodeCount: int(f.episodeCount), appleID: int(f.itunesId),
      podcastGUID: f.podcastGuid || null, description: f.description || null, valueEnabled, sources: ['podcastIndex'], indexID: int(f.id),
    };
  });
}

/** With a name, only episodes that mention every word of it: the index also returns loose matches. */
export function decodePersonEpisodes(json, name) {
  const words = fold(name).split(/\s+/).filter(Boolean);
  return (json.items || []).filter((i) => {
    if (!i.title || !webURL(i.feedUrl) || !webURL(i.enclosureUrl)) return false;
    const hay = fold([i.title, i.description, i.feedTitle, i.feedAuthor].filter(Boolean).join(' '));
    return words.every((w) => hay.indexOf(w) >= 0);
  }).map((i) => ({
    id: i.id, title: i.title, showTitle: i.feedTitle || '', showAuthor: i.feedAuthor || '', feedURL: webURL(i.feedUrl), audioURL: webURL(i.enclosureUrl),
    guid: i.guid || i.enclosureUrl, image: i.image || i.feedImage || null, published: i.datePublished ? i.datePublished * 1000 : null, duration: int(i.duration),
  }));
}

export class PodcastIndex {
  constructor(http, credentials) { this.http = http; this.c = credentials; }
  get(path, params) {
    const base = (this.c.base || INDEX_BASE).replace(/\/+$/, '');
    return this.http.json(base + '/' + path + '?' + query(params), { headers: indexHeaders(this.c.key, this.c.secret, Date.now()) });
  }
  async byTerm(q, valueOnly) { return decodeIndexFeeds(await this.get('search/byterm', { q, max: 30, val: valueOnly ? 'lightning' : undefined }), valueOnly); }
  async byTitle(q, valueOnly) { return decodeIndexFeeds(await this.get('search/bytitle', { q, max: 20, similar: null, val: valueOnly ? 'lightning' : undefined }), valueOnly); }
  async byPerson(q) { return decodePersonEpisodes(await this.get('search/byperson', { q, max: 40 }), q); }
}

// Merging

/** Feed identity across directories: scheme, www., case of the host and trailing slash ignored. */
export function feedKey(url) {
  try {
    const u = new URL(url);
    return u.host.toLowerCase().replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + u.search;
  } catch (e) { return String(url); }
}

/** Exact title, title prefix, title contains, author, other. */
export function rankResult(r, q0) {
  const q = fold(q0), t = fold(r.title), a = fold(r.author);
  if (t === q) return 0;
  if (t.indexOf(q) === 0 || t.indexOf('the ' + q) === 0) return 1;
  if (t.indexOf(q) >= 0) return 2;
  return a.indexOf(q) >= 0 ? 3 : 4;
}

/** Drops duplicates by Apple ID, podcast GUID or feed address, keeping the richer fields of both, then sorts by rank. */
export function mergeResults(lists, q) {
  const out = [], byApple = {}, byGUID = {}, byFeed = {};
  const remember = (r, i) => {
    if (r.appleID) byApple[r.appleID] = i;
    if (r.podcastGUID) byGUID[r.podcastGUID.toLowerCase()] = i;
    byFeed[feedKey(r.feedURL)] = i;
  };
  lists.forEach((list) => list.forEach((r) => {
    let i = r.appleID ? byApple[r.appleID] : undefined;
    if (i === undefined && r.podcastGUID) i = byGUID[r.podcastGUID.toLowerCase()];
    if (i === undefined) i = byFeed[feedKey(r.feedURL)];
    if (i === undefined) { i = out.length; out.push(Object.assign({}, r, { sources: r.sources.slice() })); } else {
      const m = out[i];
      r.sources.forEach((s) => { if (m.sources.indexOf(s) < 0) m.sources.push(s); });
      m.valueEnabled = m.valueEnabled || r.valueEnabled;
      ['artwork', 'genre', 'appleID', 'podcastGUID', 'description', 'episodeCount', 'author', 'indexID'].forEach((k) => { if (!m[k]) m[k] = r[k]; });
    }
    remember(r, i);
  }));
  // Title matches keep the directories' order; among author and other matches the larger shows come first.
  return out.map((r, i) => { const k = rankResult(r, q); return [k, k >= 3 ? -(r.episodeCount || 0) : 0, i, r]; })
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).map((x) => x[3]);
}

/** The visitor's region, then Greece and the US; Spanish, Italian and French also search that language's stores. */
export function searchCountries(region, language) {
  const list = [region || 'us', 'gr', 'us'].concat({ es: ['es', 'mx'], it: ['it'], fr: ['fr'] }[(language || '').slice(0, 2)] || []);
  return list.map((c) => c.toLowerCase()).filter((c, i, all) => all.indexOf(c) === i);
}

/** One search box over every directory that is switched on. A source that fails is skipped. */
export class DirectoryService {
  constructor({ apple, index, countries }) { this.apple = apple; this.index = index; this.countries = countries; }
  get canSearch() { return !!(this.apple || this.index); }
  get canFilterValue() { return !!this.index; }

  async search(term, valueOnly = false) {
    const q = term.trim(), outcome = { shows: [], personEpisodes: [], allFailed: false };
    if (!q || !this.canSearch) return outcome;
    const jobs = [];
    if (this.index) {
      jobs.push(this.index.byTitle(q, valueOnly), this.index.byTerm(q, valueOnly));
      // The plain search doesn't say which shows carry podcast:value; this one marks them for the Value badge.
      if (!valueOnly) jobs.push(this.index.byTerm(q, true), this.index.byPerson(q).then((e) => { outcome.personEpisodes = e; return []; }));
    }
    // Apple doesn't know which shows carry podcast:value, so it sits out the Value filter.
    if (this.apple && !(valueOnly && this.index)) this.countries.forEach((c) => jobs.push(this.apple.search(q, c)));
    const lists = await Promise.all(jobs.map((j) => j.catch(() => null)));
    outcome.allFailed = lists.every((l) => l === null);
    outcome.shows = mergeResults(lists.filter(Boolean), q);
    return outcome;
  }
}
