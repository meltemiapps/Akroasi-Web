// The library: shows, episodes, listening state, Up Next, clips and stations (port of PodcastStore/LibraryStore).
// All rules about identity, order and played state live here. Everything stays in this browser.
import { Emitter } from './emitter.js';
import { feedKey } from './directory.js';
import { compareNames } from './text.js';
import { exportOPML } from './opml.js';

/** Long-running shows publish thousands of episodes; the browser keeps the newest ones, plus any the listener has touched. */
export const MAX_EPISODES = 300;
const MAX_NOTES = 12000;

export const PLAYED_MARGIN = 30;

function toEpisode(feedURL, p) {
  return {
    key: feedURL + '|' + p.guid, feedURL, guid: p.guid, title: p.title, summary: p.summary.slice(0, MAX_NOTES), published: p.published, duration: p.duration || 0,
    audioURL: p.audio.url, audioType: p.audio.type, image: p.image, link: p.link, season: p.season, number: p.number, explicit: p.explicit,
    chaptersURL: p.chaptersURL, transcripts: p.transcripts, soundbites: p.soundbites, persons: p.persons, value: p.value, alternates: p.alternates,
    funding: p.funding, location: p.location && p.location.name,
  };
}

/** A show record from a parsed feed. `previous` keeps the listener's own settings for it. */
export function toShow(feedURL, feed, previous, extra) {
  const mine = previous || { subscribedAt: Date.now(), speed: 0, skipIntro: 0, skipOutro: 0, favourite: false, art: null };
  return {
    feedURL, title: feed.title || new URL(feedURL).host, author: feed.author, summary: feed.summary.slice(0, MAX_NOTES), image: feed.image, link: feed.link,
    categories: feed.categories, podcastGUID: feed.podcastGUID, locked: !!(feed.locked && feed.locked.isLocked), explicit: feed.explicit, language: feed.language,
    funding: feed.funding, persons: feed.persons, value: feed.value, location: feed.location && feed.location.name, hasLiveItem: feed.hasLiveItem,
    subscribedAt: mine.subscribedAt, speed: mine.speed, skipIntro: mine.skipIntro, skipOutro: mine.skipOutro, favourite: mine.favourite,
    art: (extra && extra.art) || mine.art, indexID: mine.indexID || null, validators: (extra && extra.validators) || mine.validators || null, refreshedAt: Date.now(),
    episodes: feed.episodes.filter((e) => e.audio).map((e) => toEpisode(feedURL, e)), // nothing to play without audio
  };
}

export class Library extends Emitter {
  constructor(store) {
    super();
    this.store = store;
    this.shows = {}; this.previews = {};
    this.state = {}; this.queueKeys = []; this.clipList = []; this.stationList = []; this.boostList = [];
    this.locale = 'en';
  }

  async load() {
    const get = (k, d) => this.store.get(k).then((v) => (v === undefined ? d : v));
    const [feeds, state, queue, clips, stations, boosts] = await Promise.all([get('feeds', []), get('listening', {}), get('queue', []), get('clips', []), get('stations', []), get('boosts', [])]);
    Object.assign(this, { state, queueKeys: queue, clipList: clips, stationList: stations, boostList: boosts });
    (await Promise.all(feeds.map((f) => this.store.get('show:' + f)))).forEach((s) => { if (s) this.shows[s.feedURL] = s; });
    return this;
  }

  changed() { this.index = null; this.emit('change'); }
  saveShow(s) { return this.store.set('show:' + s.feedURL, s); }
  saveFeeds() { return this.store.set('feeds', Object.keys(this.shows)); }

  // Shows

  allShows() {
    return Object.keys(this.shows).map((k) => this.shows[k]).sort((a, b) => compareNames(a.title, b.title, this.locale));
  }
  favourites() { return this.allShows().filter((s) => s.favourite); }
  /** The followed show for a feed address, ignoring http/https, www. and trailing slashes. */
  show(url) {
    if (this.shows[url]) return this.shows[url];
    const k = feedKey(url), f = Object.keys(this.shows).find((u) => feedKey(u) === k);
    return f ? this.shows[f] : null;
  }
  showOf(ep) { return this.shows[ep.feedURL] || this.previews[ep.feedURL] || null; }

  /** Grouped by first category; groups and shows in alphabetical order. `other` names the group without one. */
  showsByCategory(other) {
    const groups = {};
    this.allShows().forEach((s) => { const c = s.categories[0] || other; (groups[c] = groups[c] || []).push(s); });
    return Object.keys(groups).sort((a, b) => compareNames(a, b, this.locale)).map((c) => ({ category: c, shows: groups[c] }));
  }

  /** Adds or refreshes a show. Listening state and the listener's per-show settings are never touched. */
  subscribe(feedURL, feed, extra) {
    const existing = this.show(feedURL), url = existing ? existing.feedURL : feedURL;
    const s = toShow(url, feed, existing || this.previews[url], extra);
    this.shows[url] = s;
    delete this.previews[url];
    this.trim(s);
    this.saveShow(s);
    if (!existing) this.saveFeeds();
    this.changed();
    return s;
  }

  trim(s) {
    if (s.episodes.length <= MAX_EPISODES) return;
    const clips = {}; this.clipList.forEach((c) => { clips[c.episodeKey] = true; });
    s.episodes = s.episodes.filter((e, i) => i < MAX_EPISODES || this.state[e.key] || this.queueKeys.indexOf(e.key) >= 0 || clips[e.key]);
  }

  /** A show opened from search, kept in memory only, so its episodes play before following. */
  preview(feedURL, feed, extra) {
    const s = toShow(feedURL, feed, this.previews[feedURL], extra);
    this.previews[feedURL] = s;
    this.index = null;
    return s;
  }

  /** Follows a show that is open as a preview. */
  follow(show) {
    this.shows[show.feedURL] = show;
    delete this.previews[show.feedURL];
    show.subscribedAt = Date.now();
    this.trim(show);
    this.saveShow(show); this.saveFeeds(); this.saveState(); this.saveQueue();
    this.changed();
  }

  unsubscribe(show) {
    const keys = {}; show.episodes.forEach((e) => { keys[e.key] = true; delete this.state[e.key]; });
    this.queueKeys = this.queueKeys.filter((k) => !keys[k]);
    this.clipList = this.clipList.filter((c) => !keys[c.episodeKey]);
    this.stationList.forEach((s) => { s.feeds = s.feeds.filter((f) => f !== show.feedURL); });
    delete this.shows[show.feedURL];
    this.previews[show.feedURL] = show; // still open on screen
    this.store.del('show:' + show.feedURL); this.saveFeeds(); this.saveState(); this.saveQueue();
    this.store.set('clips', this.clipList); this.store.set('stations', this.stationList);
    this.changed();
  }

  updateShow(show, values) {
    Object.assign(show, values);
    if (this.shows[show.feedURL]) this.saveShow(show);
    this.changed();
  }

  // Episodes

  episode(key) {
    if (!this.index) {
      this.index = {};
      [this.previews, this.shows].forEach((set) => Object.keys(set).forEach((f) => set[f].episodes.forEach((e) => { this.index[e.key] = e; })));
    }
    return this.index[key] || null;
  }

  listening(ep) { return this.state[ep.key] || { position: 0, played: false, last: 0, duration: 0 }; }
  duration(ep) { return this.listening(ep).duration || ep.duration || 0; }
  isInProgress(ep) { const s = this.listening(ep); return !s.played && s.position >= 5; }
  isPlayed(ep) { return this.listening(ep).played; }
  progress(ep) { const d = this.duration(ep); return d > 0 ? Math.min(1, this.listening(ep).position / d) : 0; }
  remaining(ep) { return Math.max(0, this.duration(ep) - this.listening(ep).position); }
  unplayedCount(show) { return show.episodes.filter((e) => !this.isPlayed(e)).length; }

  episodes(filter, limit = 200) {
    const test = {
      unplayed: (e) => !this.isPlayed(e) && !this.isInProgress(e), inProgress: (e) => this.isInProgress(e), played: (e) => this.isPlayed(e), all: () => true,
    }[filter];
    let all = [];
    Object.keys(this.shows).forEach((f) => { all = all.concat(this.shows[f].episodes.filter(test)); });
    return all.sort((a, b) => (b.published || 0) - (a.published || 0)).slice(0, limit);
  }

  saveState() { return this.store.set('listening', this.state); }
  touch(ep, values) { this.state[ep.key] = Object.assign({}, this.listening(ep), values); }

  /** Within 30 s of the end counts as played. Previews are remembered only until the app closes. */
  savePosition(ep, seconds, duration) {
    const d = duration || this.duration(ep), v = { position: Math.max(0, seconds), last: Date.now(), duration: d };
    if (d > 0 && seconds >= d - PLAYED_MARGIN) v.played = true;
    else if (this.isPlayed(ep)) v.played = false; // listening again
    this.touch(ep, v);
    if (this.shows[ep.feedURL]) this.saveState();
  }
  setPosition(ep, seconds) { this.touch(ep, { position: seconds }); this.saveState(); this.changed(); }

  setPlayed(ep, played) {
    this.touch(ep, { played, position: played ? this.duration(ep) : 0 });
    if (played) this.queueKeys = this.queueKeys.filter((k) => k !== ep.key);
    this.saveQueue(); this.saveState(); this.changed();
  }

  // Up Next

  saveQueue() { return this.store.set('queue', this.queueKeys.filter((k) => { const e = this.episode(k); return e && this.shows[e.feedURL]; })); }
  queue() { return this.queueKeys.map((k) => this.episode(k)).filter(Boolean); }
  isQueued(ep) { return this.queueKeys.indexOf(ep.key) >= 0; }
  enqueue(ep, next) {
    const q = this.queueKeys.filter((k) => k !== ep.key);
    if (next) q.splice(Math.min(1, q.length), 0, ep.key); else q.push(ep.key);
    this.queueKeys = q; this.saveQueue(); this.changed();
  }
  dequeue(ep) { this.queueKeys = this.queueKeys.filter((k) => k !== ep.key); this.saveQueue(); this.changed(); }
  moveInQueue(ep, by) {
    const i = this.queueKeys.indexOf(ep.key), to = Math.max(0, Math.min(this.queueKeys.length - 1, i + by));
    if (i < 0 || i === to) return;
    this.queueKeys.splice(to, 0, this.queueKeys.splice(i, 1)[0]);
    this.saveQueue(); this.changed();
  }

  // Clips and soundbites

  clips() { return this.clipList.slice().sort((a, b) => b.createdAt - a.createdAt); }
  addClip(ep, title, start, duration) {
    const c = { id: newID(), episodeKey: ep.key, title, start, duration: Math.min(Math.max(5, duration), 300), createdAt: Date.now() };
    this.clipList.push(c); this.store.set('clips', this.clipList); this.changed();
    return c;
  }
  deleteClip(c) { this.clipList = this.clipList.filter((x) => x.id !== c.id); this.store.set('clips', this.clipList); this.changed(); }
  publisherSoundbites(limit = 50) {
    const out = [];
    this.episodes('all', 300).forEach((ep) => ep.soundbites.forEach((b) => out.push({ episode: ep, soundbite: b })));
    return out.slice(0, limit);
  }

  // Stations

  /** Favourites first, then oldest first. */
  stations() { return this.stationList.slice().sort((a, b) => (b.favourite ? 1 : 0) - (a.favourite ? 1 : 0) || a.createdAt - b.createdAt); }
  station(id) { return this.stationList.find((s) => s.id === id) || null; }
  saveStation(s) {
    const i = this.stationList.findIndex((x) => x.id === s.id);
    const station = Object.assign({ createdAt: Date.now(), includePlayed: false, feeds: [] }, s, { id: s.id || newID() });
    if (i < 0) this.stationList.push(station); else this.stationList[i] = station;
    this.store.set('stations', this.stationList); this.changed();
    return station;
  }
  deleteStation(s) { this.stationList = this.stationList.filter((x) => x.id !== s.id); this.store.set('stations', this.stationList); this.changed(); }
  stationEpisodes(s) {
    return this.episodes('all', Infinity).filter((e) => s.feeds.indexOf(e.feedURL) >= 0 && (s.includePlayed || !this.isPlayed(e))).slice(0, 500);
  }

  // Boost history, kept only here

  boosts() { return this.boostList; }
  addBoost(b) { this.boostList = [Object.assign({ date: Date.now() }, b)].concat(this.boostList).slice(0, 200); this.store.set('boosts', this.boostList); this.changed(); }
  clearBoosts() { this.boostList = []; this.store.set('boosts', []); this.changed(); }

  exportOPML() { return exportOPML(this.allShows().map((s) => ({ title: s.title, feedURL: s.feedURL, htmlURL: s.link }))); }
}

/** A local record number; never sent anywhere. */
function newID() { return Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
