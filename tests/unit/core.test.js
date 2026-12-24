import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import 'fake-indexeddb/auto';
import { parseFeed, valueShares } from '../../src/core/feed.js';
import { formatTime, parseDate, parseDuration } from '../../src/core/time.js';
import { chapterImageAt, indexAt, parseChapters, tableOfContents } from '../../src/core/chapters.js';
import { cueIndexAt, orderLinks, parseTranscript, searchTranscript, transcriptFormat } from '../../src/core/transcripts.js';
import { decodeEntities, notesParagraphs } from '../../src/core/html.js';
import { exportOPML, parseOPML } from '../../src/core/opml.js';
import { sha1Hex } from '../../src/core/sha1.js';
import { AppleDirectory, DirectoryService, appleSearchURL, decodeApple, decodeIndexFeeds, decodePersonEpisodes, feedKey, indexHeaders, mergeResults, rankResult, searchCountries } from '../../src/core/directory.js';
import { HTTP, decodeBody } from '../../src/core/http.js';
import { LocalStoreProbe } from './helpers.js';
import { MemoryStore, migrate, openStore } from '../../src/core/storage.js';
import { GPodder, gpodderTimestamp, syncWithGPodder } from '../../src/core/gpodder.js';
import { Library } from '../../src/core/library.js';
import { compareNames } from '../../src/core/text.js';

const fixture = (n) => fs.readFileSync(new URL('../fixtures/' + n, import.meta.url), 'utf8');
const json = (n) => JSON.parse(fixture(n));

describe('RSS and Podcasting 2.0', () => {
  const feed = parseFeed(fixture('feed.xml'));
  it('reads channel metadata', () => {
    expect(feed.title).toBe('Signal & Noise');
    expect(feed.author).toBe('Maya Okafor');
    expect(feed.language).toBe('en-gb');
    expect(feed.image).toBe('https://example.org/art.jpg');
    expect(feed.categories).toEqual(['Technology', 'Society & Culture']);
    expect(feed.podcastGUID).toBe('917393e3-1b1e-5cef-ace4-edaa54e1f810');
    expect(feed.locked).toEqual({ isLocked: true, owner: 'maya@example.org' });
    expect(feed.funding[0].title).toBe('Support the show');
    expect(feed.persons[0].name).toBe('Maya Okafor');
    expect(feed.location).toMatchObject({ name: 'Bristol, UK', geo: 'geo:51.45,-2.58' });
  });
  it('reads value splits', () => {
    expect(feed.value.type).toBe('lightning');
    expect(feed.value.recipients).toHaveLength(3);
    expect(feed.value.recipients[2].isFee).toBe(true);
    expect(valueShares(feed.value)[0].fraction).toBeCloseTo(40 / 85, 4);
  });
  it('reads episodes', () => {
    expect(feed.episodes).toHaveLength(2);
    const ep = feed.episodes[0];
    expect(ep).toMatchObject({ guid: 'sn-112', title: 'Owning your feed: RSS in 2026', duration: 2832, season: 3, number: 112, chaptersURL: 'https://example.org/sn112-chapters.json' });
    expect(ep.summary).toContain('show notes');
    expect(ep.audio).toEqual({ url: 'https://cdn.example.org/sn112.mp3', length: 45123456, type: 'audio/mpeg' });
    expect(ep.transcripts).toHaveLength(2);
    expect(orderLinks(ep.transcripts)[0].type).toBe('text/vtt');
    expect(ep.soundbites).toEqual([{ start: 761.5, duration: 22, title: 'Nothing phones home' }]);
    expect(ep.persons[0].role).toBe('guest');
    expect(ep.alternates[0].sources).toHaveLength(2);
    expect(ep.alternates[0].bitrate).toBe(64000);
    expect(ep.published).toBe(Date.UTC(2026, 11, 2, 6));
  });
  it('falls back to the enclosure when the GUID is missing', () => {
    expect(feed.episodes[1]).toMatchObject({ guid: 'https://cdn.example.org/sn111.mp3', duration: 2460 });
  });
  it('reads Atom', () => {
    const a = parseFeed(fixture('atom.xml'));
    expect(a).toMatchObject({ title: 'Atom Show', author: 'Ada' });
    expect(a.episodes[0]).toMatchObject({ guid: 'urn:uuid:1' });
    expect(a.episodes[0].audio.url).toBe('https://atom.example.org/1.m4a');
  });
  it('rejects what is not a feed', () => {
    expect(() => parseFeed('<html><body/></html>')).toThrow();
    expect(() => parseFeed('not xml')).toThrow();
  });
  it('flags live items without listing them', () => {
    const f = parseFeed('<rss xmlns:podcast="https://podcastindex.org/namespace/1.0"><channel><title>L</title><podcast:liveItem status="live"><title>Now</title></podcast:liveItem></channel></rss>');
    expect(f).toMatchObject({ title: 'L', hasLiveItem: true, episodes: [] });
  });
});

describe('time', () => {
  it.each([['3600', 3600], ['59:30', 3570], ['1:02:03', 3723], ['1:02:03.5', 3723.5], [' 90 ', 90]])('duration %s', (raw, n) => expect(parseDuration(raw)).toBe(n));
  it.each(['', 'abc', '1:2:3:4'])('invalid duration %s', (raw) => expect(parseDuration(raw)).toBeNull());
  it('dates', () => {
    expect(parseDate('Wed, 02 Dec 2026 06:00:00 +0000')).toBe(Date.UTC(2026, 11, 2, 6));
    expect(parseDate('Thu, 26 Nov 2026 06:00:00 GMT')).toBe(Date.UTC(2026, 10, 26, 6));
    expect(parseDate('Thu, 26 Nov 2026 06:00:00 +0200')).toBe(Date.UTC(2026, 10, 26, 4));
    expect(parseDate('26 Nov 2026 06:00:00 EST')).toBe(Date.UTC(2026, 10, 26, 11));
    expect(parseDate('2026-11-01T10:00:00Z')).toBe(Date.UTC(2026, 10, 1, 10));
    expect(parseDate('2026-11-01T10:00:00.250+02:00')).toBe(Date.UTC(2026, 10, 1, 8));
    expect(parseDate('2026-11-01')).toBe(Date.UTC(2026, 10, 1));
    expect(parseDate('someday')).toBeNull();
  });
  it('formatting', () => { expect(formatTime(65)).toBe('1:05'); expect(formatTime(3723)).toBe('1:02:03'); });
});

describe('chapters', () => {
  const c = parseChapters(fixture('chapters.json'));
  it('parses and sorts', () => {
    expect(c.map((x) => x.start)).toEqual([0, 134, 700, 900, 1445]);
    expect(tableOfContents(c)).toHaveLength(4);
    expect(new URL(c[2].url).host).toBe('podcastindex.org');
  });
  it('looks up by time', () => {
    expect([0, 133.9, 134, 812, 99999].map((x) => indexAt(c, x))).toEqual([0, 0, 1, 2, 4]);
    expect(indexAt([], 10)).toBe(-1);
    expect(chapterImageAt(c, 812)).toBe('https://example.org/c2.jpg');
    expect(chapterImageAt(c, 1000)).toBe('https://example.org/c3.jpg');
  });
});

describe('transcripts', () => {
  it('SRT', () => {
    const { cues } = parseTranscript(fixture('sample.srt'), 'srt');
    expect(cues).toHaveLength(3);
    expect(cues[0]).toMatchObject({ speaker: 'Maya', text: 'Welcome back.' });
    expect(cues[1].text).toBe('Today we talk feeds.');
    expect(cues[2]).toMatchObject({ start: 62.25, speaker: 'Tom Reyes' });
  });
  it('WebVTT', () => {
    const { cues } = parseTranscript(fixture('sample.vtt'), 'vtt');
    expect(cues).toHaveLength(3);
    expect(cues[0]).toMatchObject({ speaker: 'Maya Okafor', text: 'Welcome back.' });
    expect(cues[1].text).toBe('Today we talk feeds & files.');
    expect(cues[2]).toMatchObject({ start: 3723, speaker: 'Tom Reyes' });
  });
  it('JSON merges words', () => {
    const { cues } = parseTranscript(fixture('transcript.json'), 'json');
    expect(cues).toHaveLength(2);
    expect(cues[0]).toMatchObject({ text: 'Welcome back.', end: 1.6 });
    expect(cues[1].speaker).toBe('Tom');
  });
  it('sync and search', () => {
    const x = parseTranscript(fixture('sample.srt'), 'srt');
    expect([0.5, 1, 4.8, 30, 63].map((s) => cueIndexAt(x, s))).toEqual([-1, 0, 0, 1, 2]);
    expect(searchTranscript(x, 'PHONES')).toEqual([2]);
    expect(searchTranscript({ cues: [{ text: 'Η ιστορία της Ελλάδας' }] }, 'ΙΣΤΟΡΙΑ')).toEqual([0]);
  });
  it('HTML is untimed', () => {
    const x = parseTranscript('<p>First line</p><p>Second &amp; last</p>', 'html');
    expect(x.timed).toBe(false);
    expect(x.cues.map((c) => c.text)).toEqual(['First line', 'Second & last']);
    expect(cueIndexAt(x, 10)).toBe(-1);
  });
  it('show notes keep paragraphs', () => {
    expect(notesParagraphs('<p>One\ntwo</p><p>Three &amp; four</p>')).toEqual(['One two', 'Three & four']);
    expect(notesParagraphs('Line one\n\nLine  two')).toEqual(['Line one', 'Line two']);
  });
  it('show notes decode entities', () => {
    const html = '<p>Part one&mdash;part two&hellip; it&rsquo;s &ldquo;fine&rdquo;&nbsp;now</p><p>Numeric: it&#8217;s, it&#x2019;s, caf&#233; &copy; &euro;5</p><p>Kept: &amp;lt; &bogus; &#xZZ; AT&T 5 &lt; 6</p>';
    expect(notesParagraphs(html)).toEqual(['Part one—part two… it’s “fine” now', 'Numeric: it’s, it’s, café © €5', 'Kept: &lt; &bogus; &#xZZ; AT&T 5 < 6']);
  });
  it.each([['no entities', 'no entities'], ['&amp;amp;', '&amp;'], ['&#0;', '�'], ['&#x110000;', '�'], ['trailing &', 'trailing &'], ['&mdash', '&mdash'], ['&#128512;', '\u{1F600}']])('entity %s', (a, b) => expect(decodeEntities(a)).toBe(b));
  it('MIME types', () => {
    expect(transcriptFormat('application/srt')).toBe('srt');
    expect(transcriptFormat('text/vtt; charset=utf-8')).toBe('vtt');
    expect(transcriptFormat('application/json')).toBe('json');
    expect(transcriptFormat('audio/mpeg')).toBeNull();
  });
});

describe('OPML', () => {
  it('reads nested lists without duplicates', () => {
    const o = parseOPML(fixture('subs.opml'));
    expect(o).toHaveLength(2);
    expect(o[0].title).toBe('Signal & Noise');
    expect(o[1].feedURL).toBe('https://example.org/spectrum.xml');
  });
  it('round trip', () => {
    const list = [{ title: 'Quotes "&" <tags>', feedURL: 'https://example.org/a.xml?x=1&y=2', htmlURL: null }, { title: 'Plain', feedURL: 'https://example.org/b.xml', htmlURL: 'https://example.org/b' }];
    expect(parseOPML(exportOPML(list))).toEqual(list);
  });
});

describe('directories', () => {
  it('Podcast Index auth headers', () => {
    const h = indexHeaders('key', 'secret', 1700000000000);
    expect(h['X-Auth-Date']).toBe('1700000000');
    expect(h.Authorization).toBe(sha1Hex('keysecret1700000000'));
    expect(sha1Hex('abc')).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(sha1Hex('a'.repeat(200))).toBe('e61cfffe0d9195a525fc6cf06ca2d77119c24a40');
  });
  it('Apple results drop entries without a feed', () => {
    const r = decodeApple(json('itunes-search.json'));
    expect(r.some((x) => x.title === 'Feedless show')).toBe(false);
    const na = r.find((x) => x.appleID === 269169796);
    expect(na).toMatchObject({ title: 'No Agenda Show', feedURL: 'https://feeds.noagendaassets.com/noagenda.xml', genre: 'News', sources: ['apple'] });
    expect(na.artwork).toMatch(/600x600bb\.jpg$/);
  });
  it('Apple results in Greek', () => {
    const r = decodeApple(json('itunes-search-greek.json'));
    expect(r).toHaveLength(3);
    expect(r.every((x) => /[Ͱ-Ͽ]/.test(x.title))).toBe(true);
  });
  it('search address encodes UTF-8', () => {
    const u = appleSearchURL('ιστορία & μύθοι', 'GR');
    expect(u).toContain('term=%CE%B9%CF%83%CF%84%CE%BF%CF%81%CE%AF%CE%B1%20%26%20');
    expect(u).toContain('country=gr');
  });
  it('Podcast Index decoders', () => {
    const f = decodeIndexFeeds(json('pi-byterm.json'), true);
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ podcastGUID: '917393e3-1b1e-5cef-ace4-edaa54e1f810', appleID: 1584274529, genre: 'Business', artwork: 'https://noagendaassets.com/enc/pc20-art.png', valueEnabled: true });
    const e = decodePersonEpisodes(json('pi-byperson.json'));
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ showTitle: 'Podcasting 2.0', image: 'https://example.org/feed.png', duration: 3600 });
    expect(decodePersonEpisodes(json('pi-byperson.json'), 'Podcast Index')).toHaveLength(1);
    expect(decodePersonEpisodes(json('pi-byperson.json'), 'Paul McCartney')).toHaveLength(0);
  });
  const show = (title, author, feedURL, o) => Object.assign({ title, author, feedURL, artwork: null, genre: null, episodeCount: null, appleID: null, podcastGUID: null, description: null, valueEnabled: false, sources: ['apple'] }, o);
  it('merges duplicates across sources', () => {
    const us = [show('No Agenda Show', 'Adam Curry', 'https://feeds.noagendaassets.com/noagenda.xml', { appleID: 269169796 })];
    const pi = show('No Agenda Show', 'Adam Curry', 'http://www.feeds.noagendaassets.com/noagenda.xml/', { podcastGUID: 'G-1', sources: ['podcastIndex'], valueEnabled: true });
    const m = mergeResults([[pi], us, us.concat(show('Other', '', 'https://a.example/feed'))], 'no agenda');
    expect(m).toHaveLength(2);
    expect(m[0]).toMatchObject({ valueEnabled: true, appleID: 269169796 });
    expect(m[0].sources.sort()).toEqual(['apple', 'podcastIndex']);
    expect(mergeResults([[show('Show', '', 'https://old.example/rss', { appleID: 5 })], [show('Show', '', 'https://new.example/rss', { appleID: 5 })]], 'show')).toHaveLength(1);
  });
  it('ranks title matches before author matches', () => {
    const list = [show('Moe Factz', 'Adam Curry', 'https://a.example/1'), show('Best of No Agenda clips', '', 'https://a.example/2'), show('No Agenda Show', 'Adam Curry & John C. Dvorak', 'https://a.example/3'), show('No Agenda', '', 'https://a.example/4')];
    expect(mergeResults([list], 'no agenda').map((x) => x.title)).toEqual(['No Agenda', 'No Agenda Show', 'Best of No Agenda clips', 'Moe Factz']);
    list[0].episodeCount = 40; list[2].episodeCount = 1900;
    expect(mergeResults([[list[0], list[2]]], 'adam curry').map((x) => x.title)).toEqual(['No Agenda Show', 'Moe Factz']);
    expect(rankResult(show('Ιστορία', '', 'https://a.example/5'), 'ιστορια')).toBe(0);
  });
  it('searches every source and survives a failing one', async () => {
    const apple = { search: async (q, c) => { if (c === 'gr') throw new Error('down'); return [show('Found ' + c, '', 'https://x.example/' + c)]; } };
    const s = new DirectoryService({ apple, index: null, countries: ['gb', 'gr', 'us'] });
    const o = await s.search('found');
    expect(o.allFailed).toBe(false);
    expect(o.shows).toHaveLength(2);
    const dead = new DirectoryService({ apple: { search: () => Promise.reject(new Error('offline')) }, index: null, countries: ['us'] });
    expect((await dead.search('x')).allFailed).toBe(true);
  });
  it('popular shows keep the chart order', async () => {
    const http = { json: async (u) => (u.indexOf('rss.marketingtools') > 0 ? { feed: { results: [{ id: '2' }, { id: '1' }] } } : { results: [{ collectionId: 1, collectionName: 'One', feedUrl: 'https://a.example/1' }, { collectionId: 2, collectionName: 'Two', feedUrl: 'https://a.example/2' }] }) };
    expect((await new AppleDirectory(http).top('GR')).map((x) => x.title)).toEqual(['Two', 'One']);
  });
  it('store regions', () => {
    expect(searchCountries('GB', 'en')).toEqual(['gb', 'gr', 'us']);
    expect(searchCountries('MX', 'es-MX')).toEqual(['mx', 'gr', 'us', 'es']);
    expect(searchCountries(null, 'el')).toEqual(['us', 'gr']);
  });
  it('feed identity', () => expect(feedKey('http://www.A.example/feed/')).toBe(feedKey('https://a.example/feed')));
});

describe('privacy HTTP client', () => {
  it('sends no cookies, cache, referrer or identifiers', async () => {
    const fetcher = vi.fn(async () => new Response('ok'));
    await new HTTP(fetcher).text('https://a.example/');
    const o = fetcher.mock.calls[0][1];
    expect(o).toMatchObject({ credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' });
    expect(Object.keys(o.headers)).toEqual(['Accept-Language']);
  });
  it('conditional feeds, errors and timeouts', async () => {
    const http = new HTTP(async (u, o) => (o.headers['If-None-Match'] === 'x' ? new Response(null, { status: 304 }) : new Response('<rss/>', { headers: { ETag: 'x' } })));
    const f = await http.feed('https://a.example/f');
    expect(f.validators.etag).toBe('x');
    expect(await http.feed('https://a.example/f', f.validators)).toBeNull();
    await expect(new HTTP(async () => new Response('', { status: 404 })).text('https://a.example')).rejects.toThrow('HTTP 404');
    await expect(new HTTP(() => new Promise(() => {}), 5).text('https://a.example')).rejects.toThrow('timeout');
  });
  it('honours the declared encoding (older Greek feeds)', () => {
    const bytes = Uint8Array.from([...Buffer.from('<?xml version="1.0" encoding="windows-1253"?><t>'), 0xc3, 0xe5, 0xe9, 0xdc]);
    expect(decodeBody(bytes.buffer, null)).toContain('Γειά');
  });
});

describe('storage', () => {
  it('IndexedDB, then localStorage, then memory', async () => {
    for (const s of [await openStore(), LocalStoreProbe(), new MemoryStore()]) {
      await s.set('k', { a: 1 });
      expect(await s.get('k')).toEqual({ a: 1 });
      await s.del('k');
      expect(await s.get('k')).toBeUndefined();
    }
  });
  it('migrates step by step, once', async () => {
    const s = new MemoryStore(), ran = [];
    const steps = { 0: async () => { ran.push(0); }, 1: async () => { ran.push(1); } };
    await migrate(s, steps, 1); await migrate(s, steps, 2); await migrate(s, steps, 2);
    expect(ran).toEqual([0, 1]);
  });
});

describe('gPodder sync', () => {
  it('pulls follows and newer positions, then pushes ours', async () => {
    const sent = [];
    const fetcher = async (u, o) => {
      sent.push([o.method, u, o.body && JSON.parse(o.body), o.headers.Authorization]);
      if (/subscriptions.*since/.test(u)) return Response.json({ add: ['https://example.org/new.xml'], remove: [], timestamp: 50 });
      if (/episodes.*since/.test(u)) return Response.json({ actions: [{ action: 'play', podcast: 'x', episode: 'https://cdn.example.org/sn112.mp3', position: 300 }], timestamp: 60 });
      return Response.json({});
    };
    const lib = new Library(new MemoryStore());
    lib.subscribe('https://example.org/feed.xml', parseFeed(fixture('feed.xml')));
    const follow = vi.fn(async () => {});
    const client = new GPodder(new HTTP(fetcher), { server: 'https://sync.example/', username: 'μαρία', password: 'p' });
    const since = await syncWithGPodder(client, lib, { since: 10, follow, now: Date.UTC(2026, 0, 2, 3, 4, 5) });
    expect(since).toBe(60);
    expect(follow).toHaveBeenCalledWith('https://example.org/new.xml');
    expect(lib.listening(lib.allShows()[0].episodes[0]).position).toBe(300);
    const up = sent[sent.length - 1];
    expect(up[2][0]).toMatchObject({ episode: 'https://cdn.example.org/sn112.mp3', position: 300, total: 2832, timestamp: '2026-01-02T03:04:05' });
    expect(Buffer.from(up[3].slice(6), 'base64').toString()).toBe('μαρία:p');
  });
  it('refuses plain http', () => expect(new GPodder(new HTTP(), { server: 'http://x.example', username: 'a', password: 'b' }).login()).rejects.toThrow('insecure'));
  it('timestamp', () => expect(gpodderTimestamp(0)).toBe('1970-01-01T00:00:00'));
});

it('names sort by language, accents ignored', () => {
  expect(['Ωμέγα', 'άλφα', 'Βήτα'].sort((a, b) => compareNames(a, b, 'el'))).toEqual(['άλφα', 'Βήτα', 'Ωμέγα']);
  expect(['Zeta', 'ñandú', 'nube', 'Árbol'].sort((a, b) => compareNames(a, b, 'es'))).toEqual(['Árbol', 'nube', 'ñandú', 'Zeta']);
});

describe('popular shows', () => {
  const entry = (id) => ({ collectionName: `Show ${id}`, feedUrl: `https://x.example/${id}`, collectionId: id });
  const lookup = { results: [entry(2), entry(1)] };
  const directory = (answers) => { const asked = []; return [new AppleDirectory({ json: async (u) => { asked.push(u); const a = Object.keys(answers).find((k) => u.includes(k)); if (!answers[a]) throw new Error('timeout'); return answers[a]; } }), asked]; };
  it('keeps the chart order', async () => {
    const [d] = directory({ 'top/25/': { feed: { results: [{ id: '1' }, { id: '2' }] } }, lookup });
    expect((await d.top('GR')).map((s) => s.appleID)).toEqual([1, 2]);
  });
  it('goes round a chart that does not answer', async () => {
    const [d, asked] = directory({ 'top/50/': { feed: { results: [{ id: '2' }, { id: '1' }] } }, lookup });
    expect((await d.top('gr')).map((s) => s.appleID)).toEqual([2, 1]);
    expect(asked.length).toBe(3);
    const [e] = directory({ '/rss/toppodcasts': { feed: { entry: [{ id: { attributes: { 'im:id': '1' } } }] } }, lookup });
    expect((await e.top('gr'))[0].appleID).toBe(1);
  });
});

describe('asking a publisher what changed', () => {
  it('asks for the whole feed when the server refuses the conditional question', async () => {
    const asked = [];
    const answer = { ok: true, status: 200, url: 'https://x.example/f', headers: { get: () => null }, arrayBuffer: async () => new TextEncoder().encode('<rss/>').buffer };
    const http = new HTTP(async (u, o) => { asked.push(o.headers); if (o.headers['If-None-Match']) throw new TypeError('Failed to fetch'); return answer; });
    expect((await http.feed('https://x.example/f', { etag: 'a' })).text).toBe('<rss/>');
    expect(asked.length).toBe(2);
  });
});
