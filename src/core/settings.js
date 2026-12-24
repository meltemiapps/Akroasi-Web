import { Emitter } from './emitter.js';

export const DEFAULTS = {
  skin: 'aegean', highContrast: false, language: 'auto',
  appleDirectory: true, indexDirectory: true,
  speed: 1, skipBack: 15, skipForward: 30, autoPlayNext: true, sleepDefault: 'off',
  boostSats: 1000, indexKey: null,
  gpodder: { enabled: false, server: '', username: '', password: '', since: 0 },
};

export class Settings extends Emitter {
  constructor(store) { super(); this.store = store; this.values = Object.assign({}, DEFAULTS); }
  async load() { this.values = Object.assign({}, DEFAULTS, await this.store.get('settings')); return this; }
  get(k) { return this.values[k]; }
  set(k, v) {
    this.values = Object.assign({}, this.values, { [k]: v });
    this.emit('change', k);
    return this.store.set('settings', this.values);
  }
}
