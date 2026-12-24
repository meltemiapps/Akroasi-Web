// Everything the player does that isn't drawing: opening feeds, following, refreshing, search, popular shows, sharing,
// sync, OPML and backups. No page code, so it runs in the unit tests.
import { Settings } from './settings.js';
import { Library } from './library.js';
import { Player } from './player.js';
import { AppleDirectory, DirectoryService, PodcastIndex, decodeIndexFeeds, decodePersonEpisodes, searchCountries, feedKey } from './directory.js';
import { parseFeed } from './feed.js';
import { parseOPML } from './opml.js';
import { GPodder, syncWithGPodder } from './gpodder.js';
import { feedLink, showPath, episodePath, readShowID, readEpisodeID } from './links.js';
import { makeBackup, readBackup, restoreBackup } from './backup.js';
import { Emitter } from './emitter.js';

/** Podcast Index through our Worker, which holds the site's key. Same answers as PodcastIndex. */
export class WorkerIndex {
  constructor(post) { this.post = post; }
  async byTerm(q, valueOnly) { return decodeIndexFeeds(await this.post({ kind: 'term', q, val: !!valueOnly }), valueOnly); }
  async byTitle(q, valueOnly) { return decodeIndexFeeds(await this.post({ kind: 'title', q, val: !!valueOnly }), valueOnly); }
  async byPerson(q) { return decodePersonEpisodes(await this.post({ kind: 'person', q }), q); }
}

export class Service extends Emitter {
  /**
   * @param o.http      the HTTP client (privacy rules, Worker fallback)
   * @param o.store     key-value storage
   * @param o.audio     the audio element
   * @param o.api       (path, body) => Promise<json>: our Worker's /api/search and /api/sync
   * @param o.region    () => two-letter region
   * @param o.language  () => interface language
   */
  constructor(o) {
    super();
    Object.assign(this, o);
    this.popularCache = {};
    this.indexIDs = {};
  }

  async load() {
    this.settings = await new Settings(this.store).load();
    this.library = await new Library(this.store).load();
    this.player = new Player({ audio: this.audio, library: this.library, http: this.http, settings: this.settings, language: this.language, source: this.source });
    const last = await this.store.get('last');
    const ep = last && this.library.episode(last);
    if (ep && !this.library.isPlayed(ep)) this.player.restore(ep);
    return this;
  }

  // Directories

  ownKey() { const k = this.settings.get('indexKey'); return k && k.key && k.secret ? k : null; }
  /** The visitor's own key goes straight to the index from the browser; otherwise our Worker signs with the site's key. */
  index() {
    if (!this.settings.get('indexDirectory')) return null;
    const own = this.ownKey();
    return own ? new PodcastIndex(this.http, own) : new WorkerIndex((body) => this.api('/api/search', body));
  }
  directory() {
    return new DirectoryService({ apple: this.settings.get('appleDirectory') ? new AppleDirectory(this.http) : null, index: this.index(), countries: searchCountries(this.region(), this.language()) });
  }
  search(term, valueOnly) { return this.directory().search(term, valueOnly); }

  /** The region's chart, and Greece's when the visitor is elsewhere: Akroasi is a Greek word, and the Greek shows are part of it. */
  async popular(cc = this.region()) {
    const region = (cc || 'us').toLowerCase();
    if (this.popularCache[region]) return this.popularCache[region];
    const apple = new AppleDirectory(this.http);
    const job = apple.top(region, 25).then((shows) => (shows.length ? shows : Promise.reject(new Error('empty'))));
    this.popularCache[region] = job;
    job.catch(() => { delete this.popularCache[region]; });
    return job;
  }

  // Shows

  /** The show for a feed address: followed, already open, or fetched from its publisher (a preview, not followed). */
  async openFeed(url, extra = {}) {
    const known = this.library.show(url) || this.library.previews[url];
    if (known && !extra.fresh) return known;
    const got = await this.http.feed(url);
    const show = this.library.preview(got.url || url, parseFeed(got.text), { art: extra.art, validators: got.validators });
    if (extra.indexID) show.indexID = extra.indexID;
    return show;
  }

  follow(show) {
    this.library.follow(show);
    this.pushFollow(show.feedURL);
    return show;
  }
  unfollow(show) { this.library.unsubscribe(show); this.pushFollow(null, show.feedURL); }

  async refreshShow(show) {
    const got = await this.http.feed(show.feedURL, show.validators);
    if (got && this.library.shows[show.feedURL]) this.library.subscribe(show.feedURL, parseFeed(got.text), { validators: got.validators });
  }

  /** Four at a time. Returns how many couldn't be reached. */
  async refreshAll() {
    if (this.refreshing) return this.refreshing;
    const list = this.library.allShows();
    let failed = 0;
    const worker = async () => { while (list.length) { try { await this.refreshShow(list.shift()); } catch (e) { failed += 1; } } };
    this.refreshing = Promise.all([1, 2, 3, 4].map(worker)).then(() => { this.refreshing = null; this.refreshedAt = Date.now(); return failed; });
    return this.refreshing;
  }

  /** "Add with a link": a feed (followed straight away) or an OPML list (every show in it). */
  async addLink(text) {
    const url = feedLink(text);
    if (!url) throw new Error('not a link');
    if (this.library.show(url)) return { show: this.library.show(url) };
    const got = await this.http.feed(url);
    if (/<opml[\s>]/i.test(got.text.slice(0, 2000))) return { imported: await this.importList(parseOPML(got.text)) };
    const show = this.library.preview(got.url || url, parseFeed(got.text), { validators: got.validators });
    return { show: this.follow(show) };
  }

  async importOPML(text) { return this.importList(parseOPML(text)); }

  async importList(items) {
    const list = items.slice(), n = { added: 0, had: 0, failed: 0 };
    const worker = async () => {
      while (list.length) {
        const i = list.shift();
        if (this.library.show(i.feedURL)) { n.had += 1; continue; }
        try { this.follow(await this.openFeed(i.feedURL)); n.added += 1; } catch (e) { n.failed += 1; }
      }
    };
    await Promise.all([1, 2, 3, 4].map(worker));
    return n;
  }

  exportOPML() { return this.library.exportOPML(); }
  backup() { return JSON.stringify(makeBackup(this.library, this.settings), null, 1); }
  async restore(text) {
    if (/^\s*</.test(text)) return this.importOPML(text); // an OPML file from the Apple app or another app
    return restoreBackup(readBackup(text), this.library, this.settings, async (u) => this.follow(await this.openFeed(u)));
  }

  // Playing

  play(ep, options) {
    this.player.play(ep, options);
    this.store.set('last', this.library.shows[ep.feedURL] ? ep.key : null);
  }

  /** The newest episode of a show from search or the chart: the second tap of a first visit. */
  async playLatest(result) {
    const show = await this.openFeed(result.feedURL, { art: result.artwork, indexID: result.indexID });
    const ep = show.episodes[0];
    if (!ep) throw new Error('no episodes');
    this.play(ep);
    return ep;
  }

  // Share links

  /** The index's number for a feed, if it has one; asked once per show, through our Worker. */
  async indexIDFor(show) {
    if (show.indexID) return show.indexID;
    const k = feedKey(show.feedURL);
    if (this.indexIDs[k] !== undefined) return this.indexIDs[k];
    let id = null;
    try { const j = await this.api('/api/search', { kind: 'feedurl', url: show.feedURL }); id = (j && j.feed && j.feed.id) || null; } catch (e) { /* the address works without it */ }
    this.indexIDs[k] = id;
    if (id) { show.indexID = id; if (this.library.shows[show.feedURL]) this.library.saveShow(show); }
    return id;
  }
  async showLink(show) { return this.origin + showPath(show.feedURL, await this.indexIDFor(show)); }
  episodeLink(ep, at) { return this.origin + episodePath(ep.feedURL, ep.guid) + (at ? '?t=' + Math.floor(at) : ''); }

  /** A show from a /show/ address. */
  async showFromID(id) {
    const r = readShowID(id);
    if (!r) throw new Error('unknown');
    if (r.feedURL) return this.openFeed(r.feedURL);
    const j = await this.api('/api/search', { kind: 'feedid', id: r.indexID });
    if (!j || !j.feed || !j.feed.url) throw new Error('unknown');
    return this.openFeed(j.feed.url, { art: j.feed.artwork || j.feed.image, indexID: r.indexID });
  }

  /** { show, episode } from an /episode/ address. */
  async episodeFromID(id) {
    const r = readEpisodeID(id);
    if (!r) throw new Error('unknown');
    let feedURL = r.feedURL, guid = r.guid, audio = null;
    if (!feedURL) {
      const j = await this.api('/api/search', { kind: 'episodeid', id: r.indexID });
      const e = j && j.episode;
      if (!e || !e.feedUrl) throw new Error('unknown');
      Object.assign(r, { feedURL: e.feedUrl }); feedURL = e.feedUrl; guid = e.guid; audio = e.enclosureUrl;
    }
    let show = await this.openFeed(feedURL);
    const find = (s) => s.episodes.find((e) => e.guid === guid) || (audio && s.episodes.find((e) => e.audioURL === audio));
    let episode = find(show);
    if (!episode && this.library.shows[show.feedURL]) { show = await this.openFeed(feedURL, { fresh: true }); episode = find(show); }
    if (!episode) throw new Error('episode not in feed');
    return { show, episode };
  }

  // Self-hosted sync

  gpodder(values) {
    const g = values || this.settings.get('gpodder');
    if (!g || !g.server || !g.username || !g.password) return null;
    // Straight to the server when it allows web pages; through our Worker when it doesn't. The password is never kept there.
    const relay = { text: (url, o = {}) => this.syncRequest(url, o) };
    return new GPodder(relay, g);
  }

  async syncRequest(url, o) {
    try {
      const r = await this.http.request(url, Object.assign({}, o, { direct: true, timeout: 20000 }));
      return r.text();
    } catch (e) {
      if (e && e.status) throw e; // the server answered: no use asking again
      const body = o.body ? JSON.parse(o.body) : undefined;
      return this.api('/api/sync', { url, method: o.method || 'GET', authorization: o.headers && o.headers.Authorization, body }, true);
    }
  }

  async sync(loud) {
    const g = this.settings.get('gpodder');
    const client = g && g.enabled ? this.gpodder() : null;
    if (!client || this.syncing) return false;
    this.syncing = true;
    try {
      const since = await syncWithGPodder(client, this.library, { since: g.since || 0, follow: async (u) => this.library.follow(await this.openFeed(u)) });
      await this.settings.set('gpodder', Object.assign({}, this.settings.get('gpodder'), { since }));
      return true;
    } catch (e) {
      if (loud) throw e;
      return false;
    } finally { this.syncing = false; }
  }

  /** A follow or unfollow goes to the sync server at once, so the other devices see it. */
  pushFollow(add, remove) {
    const g = this.settings.get('gpodder');
    const client = g && g.enabled ? this.gpodder() : null;
    if (client) client.uploadSubscriptions(add ? [add] : [], remove ? [remove] : []).catch(() => {});
  }
}
