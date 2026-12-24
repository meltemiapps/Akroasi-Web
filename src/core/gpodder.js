// Optional sync with the listener's own gPodder-compatible server. Only subscriptions and play positions are exchanged.

const base64 = (s) => btoa(unescape(encodeURIComponent(s)));

export class GPodder {
  constructor(http, { server, username, password, device = 'akroasi' }) {
    this.http = http;
    Object.assign(this, { server: server.replace(/\/+$/, ''), username, password, device });
  }

  send(path, options = {}) {
    if (!/^https:\/\//i.test(this.server)) return Promise.reject(new Error('insecure'));
    const o = { method: options.method || 'GET', headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + base64(this.username + ':' + this.password) } };
    if (options.body) o.body = JSON.stringify(options.body);
    return this.http.text(this.server + '/' + path, o).then((t) => { try { return JSON.parse(t); } catch (e) { return null; } });
  }

  get user() { return encodeURIComponent(this.username); }
  login() { return this.send(`api/2/auth/${this.user}/login.json`, { method: 'POST' }); }
  subscriptionChanges(since) { return this.send(`api/2/subscriptions/${this.user}/${this.device}.json?since=${since}`); }
  uploadSubscriptions(add, remove) { return this.send(`api/2/subscriptions/${this.user}/${this.device}.json`, { method: 'POST', body: { add, remove } }); }
  episodeActions(since) { return this.send(`api/2/episodes/${this.user}.json?since=${since}`); }
  uploadActions(actions) { return actions.length ? this.send(`api/2/episodes/${this.user}.json`, { method: 'POST', body: actions }) : Promise.resolve(null); }
}

export const gpodderTimestamp = (ms) => new Date(ms).toISOString().slice(0, 19);

/** One round: pull new follows and positions, then push ours. Returns the new `since` value. */
export async function syncWithGPodder(client, library, { since, follow, now = Date.now() }) {
  const changes = (await client.subscriptionChanges(since)) || {};
  for (const url of changes.add || []) {
    if (!library.show(url)) { try { await follow(url); } catch (e) { /* one unreachable show doesn't stop the sync */ } }
  }
  await client.uploadSubscriptions(library.allShows().map((s) => s.feedURL), []);
  const got = (await client.episodeActions(since)) || {};
  const byAudio = {};
  library.episodes('all', Infinity).forEach((e) => { byAudio[e.audioURL] = e; });
  (got.actions || []).forEach((a) => {
    const ep = a.action === 'play' && a.position && byAudio[a.episode];
    if (ep && a.position > library.listening(ep).position) library.setPosition(ep, a.position);
  });
  await client.uploadActions(library.episodes('inProgress', Infinity).map((e) => ({
    podcast: e.feedURL, episode: e.audioURL, guid: e.guid, action: 'play', timestamp: gpodderTimestamp(now), started: 0,
    position: Math.floor(library.listening(e).position), total: Math.floor(library.duration(e)),
  })));
  return Math.max(since, got.timestamp || 0, changes.timestamp || 0);
}
