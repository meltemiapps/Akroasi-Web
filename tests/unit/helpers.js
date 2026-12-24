import { Emitter } from '../../src/core/emitter.js';

/** The localStorage fallback, reached by breaking IndexedDB. */
export function LocalStoreProbe() {
  const p = 'akroasi:';
  return {
    get: async (k) => { const v = localStorage.getItem(p + k); return v === null ? undefined : JSON.parse(v); },
    set: async (k, v) => localStorage.setItem(p + k, JSON.stringify(v)),
    del: async (k) => localStorage.removeItem(p + k),
  };
}

/** Enough of an audio element to drive the player by hand. */
export class FakeAudio {
  constructor() { this.e = new Emitter(); this.attrs = {}; this.currentTime = 0; this.duration = NaN; this.readyState = 0; this.volume = 1; this.playbackRate = 1; this.paused = true; }
  addEventListener(t, f) { this.e.on(t, f); }
  getAttribute(k) { return this.attrs[k] || null; }
  removeAttribute(k) { delete this.attrs[k]; }
  set src(v) { this.attrs.src = v; }
  get src() { return this.attrs.src; }
  load() { this.readyState = 0; this.currentTime = 0; this.playbackRate = 1; }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  ready(duration) { this.duration = duration; this.readyState = 4; this.e.emit('loadedmetadata'); }
  at(t) { this.currentTime = t; this.e.emit('timeupdate'); }
}
