import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Library, MAX_EPISODES } from '../../src/core/library.js';
import { MemoryStore } from '../../src/core/storage.js';
import { Settings } from '../../src/core/settings.js';
import { Player } from '../../src/core/player.js';
import { parseOPML } from '../../src/core/opml.js';
import { FakeAudio } from './helpers.js';

const URL1 = 'https://example.org/feed.xml';
const item = (g, title, i = 0, o = {}) => Object.assign({ guid: g, title, summary: '', link: null, published: 1e12 - i * 1e6, duration: 600, image: null, season: null, number: null, explicit: false, audio: { url: `https://example.org/${g}.mp3`, length: 1, type: 'audio/mpeg' }, alternates: [], chaptersURL: null, transcripts: [], soundbites: [{ start: 10, duration: 20, title: 'Bite ' + g }], persons: [], location: null, value: null, funding: [] }, o);
const feed = (eps, o = {}) => Object.assign({ title: 'Show', link: null, summary: '', author: '', language: null, image: null, categories: ['Technology'], explicit: false, podcastGUID: null, locked: null, funding: [], persons: [], location: null, value: null, hasLiveItem: false, episodes: eps }, o);

let store, lib;
beforeEach(() => { store = new MemoryStore(); lib = new Library(store); });
const guids = (l) => l.map((e) => e.guid);

describe('library', () => {
  it('subscribing again keeps listening state', () => {
    const s = lib.subscribe(URL1, feed([item('a', 'One'), item('b', 'Two', 1)]));
    lib.updateShow(s, { speed: 1.5 });
    lib.savePosition(lib.episode(URL1 + '|a'), 120);
    const again = lib.subscribe('http://www.example.org/feed.xml/', feed([item('c', 'Three'), item('a', 'One (edited)', 1), item('b', 'Two', 2)]));
    expect(lib.allShows()).toHaveLength(1);
    expect(again.episodes).toHaveLength(3);
    expect(again.speed).toBe(1.5);
    const a = lib.episode(URL1 + '|a');
    expect(a.title).toBe('One (edited)');
    expect(lib.listening(a).position).toBe(120);
  });
  it('filters and the played threshold', () => {
    lib.subscribe(URL1, feed([item('a', 'A'), item('b', 'B', 1), item('c', 'C', 2)]));
    lib.savePosition(lib.episode(URL1 + '|a'), 60);
    lib.savePosition(lib.episode(URL1 + '|b'), 590);
    expect(guids(lib.episodes('inProgress'))).toEqual(['a']);
    expect(guids(lib.episodes('played'))).toEqual(['b']);
    expect(guids(lib.episodes('unplayed'))).toEqual(['c']);
  });
  it('Up Next order', () => {
    const e = lib.subscribe(URL1, feed([item('a', 'A'), item('b', 'B', 1), item('c', 'C', 2)])).episodes;
    e.forEach((x) => lib.enqueue(x));
    expect(guids(lib.queue())).toEqual(['a', 'b', 'c']);
    lib.moveInQueue(e[2], -2);
    expect(guids(lib.queue())).toEqual(['c', 'a', 'b']);
    lib.dequeue(e[0]);
    lib.setPlayed(e[2], true);
    expect(guids(lib.queue())).toEqual(['b']);
    lib.enqueue(e[0]); lib.enqueue(e[2], true);
    expect(guids(lib.queue())).toEqual(['b', 'c', 'a']);
  });
  it('categories, clips, soundbites and OPML', () => {
    lib.subscribe(URL1, feed([item('a', 'A')]));
    lib.subscribe('https://example.org/2.xml', feed([item('x', 'X')], { title: 'Another', categories: ['Arts'] }));
    lib.subscribe('https://example.org/3.xml', feed([item('y', 'Y')], { title: 'Plain', categories: [] }));
    expect(lib.showsByCategory('Other').map((g) => g.category)).toEqual(['Arts', 'Other', 'Technology']);
    expect(lib.publisherSoundbites()).toHaveLength(3);
    lib.addClip(lib.episode(URL1 + '|a'), 'Mine', 30, 1000);
    expect(lib.clips()[0].duration).toBe(300);
    expect(parseOPML(lib.exportOPML())).toHaveLength(3);
  });
  it('stations skip played episodes unless asked', () => {
    const s = lib.subscribe(URL1, feed([item('a', 'A'), item('b', 'B', 1)]));
    lib.subscribe('https://example.org/2.xml', feed([item('x', 'X')]));
    const st = lib.saveStation({ name: 'Mix', feeds: [URL1] });
    lib.setPlayed(s.episodes[0], true);
    expect(guids(lib.stationEpisodes(st))).toEqual(['b']);
    expect(guids(lib.stationEpisodes(Object.assign({}, st, { includePlayed: true })))).toEqual(['a', 'b']);
  });
  it('survives a restart; unfollowing removes every trace', async () => {
    const s = lib.subscribe(URL1, feed([item('a', 'A')]));
    lib.enqueue(s.episodes[0]); lib.savePosition(s.episodes[0], 90); lib.saveStation({ name: 'Mix', feeds: [URL1] }); lib.addClip(s.episodes[0], 'c', 0, 10);
    const again = await new Library(store).load();
    expect(again.queue()).toHaveLength(1);
    expect(again.listening(again.queue()[0]).position).toBe(90);
    again.unsubscribe(again.show(URL1));
    const gone = await new Library(store).load();
    expect([gone.allShows(), gone.queueKeys, gone.clips(), Object.keys(gone.state), gone.stations()[0].feeds]).toEqual([[], [], [], [], []]);
  });
  it('keeps the newest episodes of very long shows, and any in use', () => {
    const many = Array.from({ length: MAX_EPISODES + 50 }, (_, i) => item('e' + i, 'E' + i, i));
    lib.subscribe(URL1, feed([item('e320', 'old', 320)]));
    lib.savePosition(lib.episode(URL1 + '|e320'), 50);
    expect(lib.subscribe(URL1, feed(many)).episodes).toHaveLength(MAX_EPISODES + 1);
    expect(lib.episode(URL1 + '|e320')).toBeTruthy();
  });
  it('previews play but are not stored', async () => {
    const p = lib.preview(URL1, feed([item('a', 'A')]));
    lib.savePosition(p.episodes[0], 50);
    expect(lib.isInProgress(p.episodes[0])).toBe(true);
    expect(lib.allShows()).toHaveLength(0);
    expect(await store.get('listening')).toBeUndefined();
  });
});

describe('player', () => {
  let audio, player, settings, ep, http;
  const setup = (o, s) => {
    lib.subscribe(URL1, feed([item('a', 'A', 0, o), item('b', 'B', 1)]));
    if (s) lib.updateShow(lib.show(URL1), s);
    ep = lib.episode(URL1 + '|a');
  };
  beforeEach(() => {
    vi.useFakeTimers();
    audio = new FakeAudio(); settings = new Settings(store);
    http = { json: vi.fn(async () => ({ chapters: [{ startTime: 0, title: 'Intro' }, { startTime: 100, title: 'Two', img: 'https://example.org/2.jpg' }, { startTime: 200, title: 'Three' }] })), text: vi.fn(async (u) => { if (/vtt/.test(u)) throw new Error('404'); return '1\n00:00:01,000 --> 00:00:02,000\nHello'; }) };
    player = new Player({ audio, library: lib, http, settings });
    return () => vi.useRealTimers();
  });
  it('resumes, saves every few seconds and applies speed', () => {
    setup({}, { speed: 1.5 });
    lib.savePosition(ep, 90);
    player.play(ep); audio.ready(600);
    expect(audio.currentTime).toBe(90);
    expect(audio.playbackRate).toBe(1.5);
    audio.at(93); expect(lib.listening(ep).position).toBe(90);
    audio.at(96); expect(lib.listening(ep).position).toBe(96);
    player.skipForward(); expect(audio.currentTime).toBe(126);
    player.skipBack(); expect(audio.currentTime).toBe(111);
  });
  it('skips intro and outro, then plays Up Next', () => {
    setup({}, { skipIntro: 20, skipOutro: 30 });
    const b = lib.episode(URL1 + '|b');
    lib.enqueue(b);
    player.play(ep); audio.ready(600);
    expect(audio.currentTime).toBe(20);
    audio.at(571);
    expect(lib.isPlayed(ep)).toBe(true);
    expect(player.episode.key).toBe(b.key);
    expect(player.isPlaying).toBe(true);
  });
  it('finishing marks the episode played and stops when nothing is next', () => {
    setup(); player.play(ep); audio.ready(600); audio.at(599); audio.e.emit('ended');
    expect(lib.isPlayed(ep)).toBe(true);
    expect(player.isPlaying).toBe(false);
    player.play(ep); expect(player.position).toBe(0);
  });
  it('clips stop at their end', () => {
    setup(); player.play(ep, { from: 30, until: 50 }); audio.ready(600);
    expect(audio.currentTime).toBe(30);
    audio.at(50.1); expect(player.isPlaying).toBe(false);
  });
  it('chapters, chapter artwork and moving between them', async () => {
    setup({ chaptersURL: 'https://example.org/c.json' });
    player.play(ep); audio.ready(600); await vi.advanceTimersByTimeAsync(0);
    expect(player.chapters).toHaveLength(3);
    player.nextChapter(); expect(player.position).toBe(100);
    expect(player.artwork).toBe('https://example.org/2.jpg');
    audio.at(150); player.previousChapter(); expect(player.position).toBe(100);
    player.previousChapter(); expect(player.position).toBe(0);
  });
  it('tries the next transcript format when one fails', async () => {
    setup({ transcripts: [{ url: 'https://example.org/t.vtt', type: 'text/vtt' }, { url: 'https://example.org/t.srt', type: 'application/srt' }] });
    player.play(ep); await vi.advanceTimersByTimeAsync(0);
    expect(player.transcriptState).toBe('ready');
    expect(player.transcript.cues[0].text).toBe('Hello');
  });
  it('sleep timer by minutes fades out and pauses', async () => {
    setup(); player.play(ep); audio.ready(600);
    player.setSleep('minutes', 5);
    await vi.advanceTimersByTimeAsync(5 * 60000 + 3500);
    expect(player.isPlaying).toBe(false);
    expect(audio.volume).toBe(1);
    expect(player.sleep.kind).toBe('off');
  });
  it('sleep at the end of the chapter and of the episode', async () => {
    setup({ chaptersURL: 'https://example.org/c.json' });
    player.play(ep); audio.ready(600); await vi.advanceTimersByTimeAsync(0);
    audio.at(50); player.setSleep('chapter'); audio.at(101);
    await vi.advanceTimersByTimeAsync(3500);
    expect(player.isPlaying).toBe(false);
    lib.enqueue(lib.episode(URL1 + '|b'));
    player.resume(); player.setSleep('episode'); audio.e.emit('ended');
    expect(player.isPlaying).toBe(false);
    expect(player.episode.key).toBe(ep.key);
  });
  it('the default sleep timer starts once', () => {
    setup(); settings.values.sleepDefault = '30';
    player.play(ep); expect(player.sleep).toMatchObject({ kind: 'minutes', minutes: 30 });
    player.setSleep('off'); player.pause(); player.resume(); expect(player.sleep.kind).toBe('off');
  });
  it('restores the last episode without any request, then plays from there', () => {
    setup({ chaptersURL: 'https://example.org/c.json' }); lib.savePosition(ep, 120);
    player.restore(ep);
    expect(audio.src).toBeUndefined(); expect(http.json).not.toHaveBeenCalled();
    player.toggle(); audio.ready(600);
    expect(audio.currentTime).toBe(120);
  });
  it('reports a broken file and retries from the same place', () => {
    setup(); player.play(ep); audio.ready(600); audio.at(200); audio.e.emit('error');
    expect(player).toMatchObject({ error: 'load', isPlaying: false });
    player.resume(); audio.ready(600);
    expect(audio.currentTime).toBe(200);
  });
});

describe('following and stations', () => {
  it('a previewed show becomes a followed one and stays after a restart', async () => {
    const show = lib.preview(URL1, feed([item('a', 'One')]));
    expect(lib.allShows()).toHaveLength(0);
    lib.follow(show);
    expect(lib.allShows()).toHaveLength(1);
    const again = new Library(store); await again.load();
    expect(again.show(URL1).title).toBe('Show');
  });
  it('favourite stations come first', () => {
    lib.saveStation({ name: 'A', createdAt: 1 }); lib.saveStation({ name: 'B', createdAt: 2, favourite: true });
    expect(lib.stations().map((s) => s.name)).toEqual(['B', 'A']);
  });
});
