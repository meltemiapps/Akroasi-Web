export class Emitter {
  constructor() { this.handlers = {}; }
  on(type, fn) {
    (this.handlers[type] = this.handlers[type] || []).push(fn);
    return () => { this.handlers[type] = this.handlers[type].filter((f) => f !== fn); };
  }
  emit(type, data) { (this.handlers[type] || []).slice().forEach((f) => f(data)); }
}
