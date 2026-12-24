// Playback over one HTML audio element (port of PodcastPlayback/PlaybackEngine).
// Emits 'change' when something other than the position changes, and 'time' as the position moves.
import { Emitter } from './emitter.js';
import { chapterImageAt, indexAt, parseChapters, tableOfContents } from './chapters.js';
import { cueIndexAt, orderLinks, parseTranscript, transcriptFormat } from './transcripts.js';

export const RATES = [0.8, 1, 1.2, 1.5, 1.75, 2];

export class Player extends Emitter {
  constructor({ audio, library, http, settings, language, source }) {
    super();
    Object.assign(this, { audio, library, http, settings, language: language || (() => 'en'), source: source || ((u) => u) });
    Object.assign(this, { episode: null, isPlaying: false, isBuffering: false, position: 0, duration: 0, chapters: [], transcript: null, transcriptState: 'none', rate: 1, error: null });
    this.sleep = { kind: 'off' };
    this.lastSaved = 0; this.stopAt = null; this.pendingSeek = null; this.lastChapter = -1; this.sleepApplied = false;
    const on = (e, f) => audio.addEventListener(e, f);
    on('timeupdate', () => this.tick(audio.currentTime));
    on('loadedmetadata', () => this.metadata());
    on('durationchange', () => this.metadata());
    on('ended', () => this.finish());
    on('waiting', () => this.buffering(true));
    on('playing', () => { this.error = null; this.buffering(false); });
    on('canplay', () => this.buffering(false));
    on('error', () => { if (this.episode && audio.getAttribute('src')) { this.isPlaying = false; this.isBuffering = false; this.error = 'load'; this.save(); this.emit('change'); } });
  }

  get show() { return this.episode && this.library.showOf(this.episode); }
  get chapterIndex() { return indexAt(this.chapters, this.position); }
  get chapter() { return this.chapters[this.chapterIndex] || null; }
  get cueIndex() { return this.transcript ? cueIndexAt(this.transcript, this.position) : -1; }
  get remaining() { return Math.max(0, this.duration - this.position); }
  get artwork() { const s = this.show; return this.episode ? chapterImageAt(this.chapters, this.position) || this.episode.image || (s && (s.art || s.image)) : null; }

  // Loading

  /** Resumes where the listener left off, or plays from `from` (until `until`) for clips, soundbites and chapters. */
  play(ep, { from = null, until = null } = {}) {
    if (!this.episode || this.episode.key !== ep.key || this.error) { this.save(); this.load(ep); }
    this.stopAt = until;
    let target = from !== null ? from : this.library.isPlayed(ep) ? 0 : this.library.listening(ep).position;
    const intro = this.show ? this.show.skipIntro : 0;
    if (from === null && intro > 0 && target < intro) target = intro;
    this.seek(target);
    this.resume();
  }

  /** Brings the last episode back, paused, after the app opens. Nothing is fetched until the listener plays it. */
  restore(ep) {
    if (this.episode) return;
    this.episode = ep; this.position = this.library.listening(ep).position; this.duration = this.library.duration(ep);
    this.rate = (this.show && this.show.speed) || this.settings.get('speed');
    this.unloaded = true;
    this.emit('change');
  }

  load(ep) {
    this.unloaded = false;
    Object.assign(this, { episode: ep, chapters: [], transcript: null, transcriptState: ep.transcripts.length ? 'loading' : 'none', error: null, lastChapter: -1, outroDone: false, finished: false });
    this.duration = this.library.duration(ep);
    this.position = this.library.listening(ep).position;
    this.lastSaved = this.position;
    this.rate = (this.show && this.show.speed) || this.settings.get('speed');
    this.audio.src = this.source(ep.audioURL);
    this.applyRate();
    this.audio.load();
    this.emit('change');
    this.loadExtras(ep);
  }

  /** Chapters and transcript are fetched only when an episode is opened, straight from the publisher. */
  loadExtras(ep) {
    const current = () => this.episode === ep;
    if (ep.chaptersURL) {
      this.http.json(ep.chaptersURL).then((j) => { if (current()) { this.chapters = parseChapters(j); this.lastChapter = this.chapterIndex; this.emit('change'); } }).catch(() => {});
    }
    if (ep.transcripts.length) {
      this.fetchTranscript(ep.transcripts).then((t) => { if (current()) { this.transcript = t; this.transcriptState = t ? 'ready' : 'failed'; this.emit('change'); } });
    }
  }

  async fetchTranscript(links) {
    for (const l of orderLinks(links, this.language())) {
      const format = transcriptFormat(l.type);
      if (!format) continue;
      try {
        const t = parseTranscript(await this.http.text(l.url), format);
        if (t.cues.length) return t;
      } catch (e) { /* try the next format */ }
    }
    return null;
  }

  // Transport

  resume() {
    if (!this.episode) return;
    if (this.unloaded || this.error) { const at = this.position; this.load(this.episode); this.seek(at); }
    this.isPlaying = true;
    this.applySleepDefault();
    const p = this.audio.play();
    if (p && p.catch) p.catch((e) => { if (e && e.name === 'NotAllowedError') { this.isPlaying = false; this.emit('change'); } });
    this.emit('change');
  }

  pause() {
    this.audio.pause();
    this.isPlaying = false;
    this.save();
    this.emit('change');
  }

  toggle() { if (this.isPlaying) this.pause(); else this.resume(); }

  stop() {
    this.pause();
    this.audio.removeAttribute('src'); this.audio.load();
    this.unloaded = true;
  }

  seek(seconds) {
    const t = Math.max(0, this.duration > 0 ? Math.min(seconds, this.duration - 0.5) : seconds);
    this.position = t; this.outroDone = false;
    // The element ignores positions until it knows the file; keep the target and apply it then.
    if (this.audio.readyState >= 1) this.audio.currentTime = t; else this.pendingSeek = t;
    this.lastChapter = this.chapterIndex;
    this.emit('time');
  }

  skipBack() { this.seek(this.position - this.settings.get('skipBack')); }
  skipForward() { this.seek(this.position + this.settings.get('skipForward')); }

  nextChapter() {
    const next = tableOfContents(this.chapters).find((c) => c.start > this.position + 1);
    if (next) this.seek(next.start); else this.skipForward();
  }

  /** Within 3 s of a chapter's start goes to the one before; otherwise restarts the current one. */
  previousChapter() {
    const before = tableOfContents(this.chapters).filter((c) => c.start <= this.position);
    const current = before[before.length - 1];
    if (!current) { this.skipBack(); return; }
    if (this.position - current.start > 3) this.seek(current.start);
    else this.seek(before.length > 1 ? before[before.length - 2].start : 0);
  }

  setRate(r) { this.rate = r; this.applyRate(); this.emit('change'); }
  applyRate() { this.audio.defaultPlaybackRate = this.rate; this.audio.playbackRate = this.rate; }
  rememberRate() { if (this.show) this.library.updateShow(this.show, { speed: this.rate }); }

  // Sleep timer

  /** kind: 'off', 'minutes' (with minutes), 'chapter', 'episode'. */
  setSleep(kind, minutes) {
    clearTimeout(this.sleepTimer);
    this.sleep = { kind, minutes, endsAt: kind === 'minutes' ? Date.now() + minutes * 60000 : null };
    if (kind === 'minutes') this.sleepTimer = setTimeout(() => this.fadeOut(), minutes * 60000);
    this.emit('change');
  }

  /** The default from Settings starts with the first play after the app opens. */
  applySleepDefault() {
    if (this.sleepApplied) return;
    this.sleepApplied = true;
    const d = this.settings.get('sleepDefault');
    if (this.sleep.kind !== 'off' || d === 'off') return;
    if (d === 'episode') this.setSleep('episode'); else this.setSleep('minutes', Number(d));
  }

  fadeOut() {
    const original = this.audio.volume;
    let step = 10;
    const down = () => {
      step -= 1;
      this.audio.volume = original * Math.max(0, step / 10);
      if (step > 0) { setTimeout(down, 300); return; }
      this.pause();
      this.audio.volume = original;
      this.setSleep('off');
    };
    down();
  }

  // Progress

  buffering(on) { if (this.isBuffering !== on) { this.isBuffering = on; this.emit('change'); } }

  metadata() {
    const d = this.audio.duration;
    if (this.pendingSeek !== null && this.audio.readyState >= 1) { const t = this.pendingSeek; this.pendingSeek = null; if (t > 0) this.audio.currentTime = t; }
    this.applyRate(); // some engines reset the speed with each file
    if (isFinite(d) && d > 0 && Math.abs(d - this.duration) > 1) { this.duration = d; this.emit('change'); }
  }

  tick(seconds) {
    if (!this.episode || this.unloaded || !isFinite(seconds) || this.pendingSeek !== null) return;
    this.position = seconds;
    if (this.stopAt !== null && seconds >= this.stopAt) { this.stopAt = null; this.pause(); }
    const outro = this.show ? this.show.skipOutro : 0;
    if (outro > 0 && this.isPlaying && !this.outroDone && this.duration > outro + 60 && seconds >= this.duration - outro) { this.outroDone = true; this.finish(); return; }
    const c = this.chapterIndex;
    if (c !== this.lastChapter) {
      const was = this.lastChapter;
      this.lastChapter = c;
      if (this.sleep.kind === 'chapter' && was >= 0) this.fadeOut();
      this.emit('change');
    }
    if (Math.abs(seconds - this.lastSaved) >= 5) this.save();
    this.emit('time');
  }

  save() {
    if (!this.episode || this.unloaded || this.finished) return;
    this.library.savePosition(this.episode, this.position, this.duration);
    this.lastSaved = this.position;
  }

  finish() {
    const done = this.episode;
    if (!done) return;
    this.finished = true; // marked below; a late save must not undo it
    this.library.setPlayed(done, true);
    const next = this.library.queue().find((e) => e.key !== done.key);
    if (this.sleep.kind === 'episode') { this.pause(); this.setSleep('off'); return; }
    if (this.settings.get('autoPlayNext') && next) this.play(next); else this.pause();
  }
}
