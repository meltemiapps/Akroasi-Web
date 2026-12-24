// Key-value storage on this TV only: IndexedDB, or localStorage where a TV blocks it, or memory as a last resort
// so the app always opens.

const PREFIX = 'akroasi:';

class IDBStore {
  constructor(db) { this.db = db; }
  run(mode, fn) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('kv', mode), req = fn(tx.objectStore('kv'));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  }
  get(k) { return this.run('readonly', (s) => s.get(k)); }
  set(k, v) { return this.run('readwrite', (s) => s.put(v, k)); }
  del(k) { return this.run('readwrite', (s) => s.delete(k)); }
  clear() { return this.run('readwrite', (s) => s.clear()); }
}

class LocalStore {
  constructor(area) { this.area = area; }
  async get(k) { const v = this.area.getItem(PREFIX + k); return v === null ? undefined : JSON.parse(v); }
  async set(k, v) { this.area.setItem(PREFIX + k, JSON.stringify(v)); }
  async del(k) { this.area.removeItem(PREFIX + k); }
  async clear() { Object.keys(this.area).filter((k) => k.indexOf(PREFIX) === 0).forEach((k) => this.area.removeItem(k)); }
}

export class MemoryStore {
  constructor() { this.map = {}; }
  async get(k) { return this.map[k] === undefined ? undefined : JSON.parse(this.map[k]); }
  async set(k, v) { this.map[k] = JSON.stringify(v); }
  async del(k) { delete this.map[k]; }
  async clear() { this.map = {}; }
}

export function openStore() {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open('akroasi', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => resolve(new IDBStore(req.result));
    req.onerror = req.onblocked = () => reject(req.error);
  }).catch(() => {
    window.localStorage.setItem(PREFIX + 'probe', '1');
    window.localStorage.removeItem(PREFIX + 'probe');
    return new LocalStore(window.localStorage);
  }).catch(() => new MemoryStore());
}

/** Data format version. Each step upgrades from the version before it. */
export const SCHEMA = 1;
const MIGRATIONS = {
  // 0 is a first run or data from before versions were written: nothing to change.
  0: async () => {},
};

export async function migrate(store, migrations = MIGRATIONS, target = SCHEMA) {
  let v = (await store.get('schema')) || 0;
  while (v < target) { await migrations[v](store); v += 1; await store.set('schema', v); }
  return v;
}
