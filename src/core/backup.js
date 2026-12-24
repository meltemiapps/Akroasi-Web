// Backups the visitor downloads and opens again: everything this browser keeps, as one JSON file. The Apple app moves
// libraries as OPML, so the file also carries the OPML text; an OPML file from the Apple app imports its shows here.
import { exportOPML } from './opml.js';

export const BACKUP_FORMAT = 'akroasi-web-backup';
export const BACKUP_VERSION = 1;

/** The listener's own settings per show; the episodes come back from each feed. */
const showPart = (s) => ({ feedURL: s.feedURL, title: s.title, link: s.link, image: s.image, art: s.art, favourite: !!s.favourite, speed: s.speed || 0, skipIntro: s.skipIntro || 0, skipOutro: s.skipOutro || 0, subscribedAt: s.subscribedAt });

export function makeBackup(library, settings, now = Date.now()) {
  const shows = library.allShows();
  const kept = Object.assign({}, settings.values);
  // A password is never written to a file the visitor might share.
  if (kept.gpodder) kept.gpodder = Object.assign({}, kept.gpodder, { password: '' });
  if (kept.indexKey) kept.indexKey = Object.assign({}, kept.indexKey, { secret: '' });
  return {
    format: BACKUP_FORMAT, version: BACKUP_VERSION, created: new Date(now).toISOString(),
    shows: shows.map(showPart),
    listening: library.state, queue: library.queueKeys.slice(), clips: library.clipList.slice(), stations: library.stationList.slice(), boosts: library.boostList.slice(),
    settings: kept,
    opml: exportOPML(shows.map((s) => ({ title: s.title, feedURL: s.feedURL, htmlURL: s.link })), 'Akroasi subscriptions', new Date(now)),
  };
}

export function readBackup(text) {
  let b;
  try { b = JSON.parse(text); } catch (e) { throw new Error('not a backup', { cause: e }); }
  if (!b || b.format !== BACKUP_FORMAT || !Array.isArray(b.shows)) throw new Error('not a backup');
  if (b.version > BACKUP_VERSION) throw new Error('newer backup');
  return b;
}

/**
 * Puts a backup back. `follow(feedURL)` fetches and follows one show and returns it (or throws). Listening state, Up Next,
 * clips, stations and boosts are merged: what is already here is kept, the backup fills in the rest.
 */
export async function restoreBackup(b, library, settings, follow) {
  const n = { added: 0, had: 0, failed: 0 };
  const list = b.shows.slice();
  const worker = async () => {
    while (list.length) {
      const s = list.shift();
      let show = library.show(s.feedURL);
      if (show) n.had += 1;
      else { try { show = await follow(s.feedURL); n.added += 1; } catch (e) { n.failed += 1; continue; } }
      library.updateShow(show, { favourite: show.favourite || s.favourite, speed: show.speed || s.speed, skipIntro: show.skipIntro || s.skipIntro, skipOutro: show.skipOutro || s.skipOutro, art: show.art || s.art || null });
    }
  };
  await Promise.all([1, 2, 3, 4].map(worker));
  Object.keys(b.listening || {}).forEach((k) => {
    const mine = library.state[k], theirs = b.listening[k];
    if (!mine || (theirs.last || 0) > (mine.last || 0)) library.state[k] = theirs;
  });
  (b.queue || []).forEach((k) => { if (library.queueKeys.indexOf(k) < 0) library.queueKeys.push(k); });
  const ids = (list2) => new Set(list2.map((x) => x.id));
  const clipIDs = ids(library.clipList), stationIDs = ids(library.stationList);
  (b.clips || []).forEach((c) => { if (!clipIDs.has(c.id)) library.clipList.push(c); });
  (b.stations || []).forEach((s) => { if (!stationIDs.has(s.id)) library.stationList.push(s); });
  const seen = new Set(library.boostList.map((x) => x.date + '|' + x.sats));
  library.boostList = library.boostList.concat((b.boosts || []).filter((x) => !seen.has(x.date + '|' + x.sats))).sort((x, y) => y.date - x.date).slice(0, 200);
  await Promise.all([library.saveState(), library.saveQueue(), library.store.set('clips', library.clipList), library.store.set('stations', library.stationList), library.store.set('boosts', library.boostList)]);
  if (b.settings) {
    const keep = ['skin', 'highContrast', 'speed', 'skipBack', 'skipForward', 'autoPlayNext', 'sleepDefault', 'appleDirectory', 'indexDirectory', 'boostSats'];
    for (const k of keep) if (b.settings[k] !== undefined) await settings.set(k, b.settings[k]);
  }
  library.changed();
  return n;
}
