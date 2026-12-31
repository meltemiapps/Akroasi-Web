// @vitest-environment node
// The Worker: what it will fetch, what it passes back, and who may ask.
import { afterEach, describe, expect, it, vi } from 'vitest'
import worker, { publicURL, sameSite, isFeedText, decode, feedSummary, search, preview } from '../../worker/index.js'
import { sha1Hex } from '../../src/core/sha1.js'

afterEach(() => vi.unstubAllGlobals())
const site = 'https://akroasi.online'
const post = (path, body, headers = {}) => new Request(site + path, { method: 'POST', body: JSON.stringify(body), headers: { origin: site, 'sec-fetch-site': 'same-origin', 'content-type': 'application/json', ...headers } })
const env = { PODCASTINDEX_API_KEY: 'KEY', PODCASTINDEX_API_SECRET: 'SE$CRET', ASSETS: { fetch: async () => new Response('<html><head><title>x</title><meta property="og:title" content=""></head><body></body></html>', { headers: { 'content-type': 'text/html' } }) } }

describe('which addresses the Worker fetches', () => {
  it('only public web addresses', () => {
    for (const ok of ['https://feeds.example.com/rss', 'http://feeds.megaphone.fm/abc', 'https://anchor.fm:443/s/feed']) expect(publicURL(ok), ok).not.toBeNull()
    for (const bad of ['http://localhost/feed', 'http://127.0.0.1/', 'http://10.0.0.1/', 'http://192.168.1.2/', 'http://169.254.169.254/latest', 'http://172.16.0.1/', 'http://[::1]/', 'http://router.local/', 'file:///etc/passwd',
      'https://user:pw@example.com/', 'https://akroasi.online/api/feed', 'https://x.workers.dev/', 'http://example.com:22/', 'ftp://example.com/', 'http://intranet/', 'https://feeds.example/x']) expect(publicURL(bad), bad).toBeNull()
  })
  it('only from this site\'s own pages', () => {
    expect(sameSite(post('/api/feed', {}))).toBe(true)
    expect(sameSite(post('/api/feed', {}, { origin: 'https://evil.example', 'sec-fetch-site': 'cross-site' }))).toBe(false)
    expect(sameSite(new Request(site + '/api/feed', { method: 'POST' }))).toBe(false)
  })
  it('passes back feeds, lists, chapters and transcripts, never web pages', () => {
    expect(isFeedText('\ufeff<?xml version="1.0"?><rss version="2.0">')).toBe(true)
    expect(isFeedText('<feed xmlns="http://www.w3.org/2005/Atom">')).toBe(true)
    expect(isFeedText('<opml version="2.0">')).toBe(true)
    expect(isFeedText('{"version":"1.2.0","chapters":[]}')).toBe(true)
    expect(isFeedText('WEBVTT\n\n00:00.000 --> 00:01.000\nHi')).toBe(true)
    expect(isFeedText('1\n00:00:01,000 --> 00:00:02,000\nHi')).toBe(true)
    expect(isFeedText('<!DOCTYPE html><html><script>alert(1)</script>')).toBe(false)
    expect(isFeedText('<svg onload="x">')).toBe(false)
  })
  it('reads Greek feeds in their own encoding', () => {
    const bytes = Uint8Array.from([...'<?xml version="1.0" encoding="ISO-8859-7"?><rss><title>'].map((c) => c.charCodeAt(0)).concat([0xc1, 0xea, 0xf1, 0xfc, 0xe1, 0xf3, 0xe7]))
    expect(decode(bytes, '')).toContain('Ακρόαση')
  })
})

describe('the feed relay', () => {
  it('returns the publisher\'s bytes with its status and validators in its own headers', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      expect(init.headers['if-none-match']).toBe('"v0"')
      return new Response('<rss version="2.0"><channel><title>T</title></channel></rss>', { headers: { etag: '"v1"', 'content-type': 'application/rss+xml' } })
    }))
    const r = await worker.fetch(post('/api/feed', { url: 'https://feeds.example.com/rss', etag: '"v0"' }), env)
    expect(r.status).toBe(200)
    expect(r.headers.get('x-status')).toBe('200')
    expect(r.headers.get('x-etag')).toBe('"v1"')
    expect(r.headers.get('content-security-policy')).toContain('sandbox')
    expect(await r.text()).toContain('<title>T</title>')
  })
  it('refuses web pages, private addresses and other sites', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<!doctype html><html></html>', { headers: { 'content-type': 'text/html' } })))
    expect((await worker.fetch(post('/api/feed', { url: 'https://example.com/' }), env)).headers.get('x-status')).not.toBe('200')
    expect((await worker.fetch(post('/api/feed', { url: 'http://169.254.169.254/' }), env)).status).toBeGreaterThanOrEqual(400)
    expect((await worker.fetch(post('/api/feed', { url: 'https://feeds.example.com/rss' }, { origin: 'https://evil.example', 'sec-fetch-site': 'cross-site' }), env)).status).toBe(403)
    expect((await worker.fetch(new Request(site + '/api/feed'), env)).status).toBeGreaterThanOrEqual(400)
  })
  it('checks every redirect', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 302, headers: { location: 'http://127.0.0.1/admin' } })))
    const r = await worker.fetch(post('/api/feed', { url: 'https://feeds.example.com/rss' }), env)
    expect(r.headers.get('x-status')).not.toBe('200')
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})

describe('search with the site\'s key', () => {
  it('signs each request and never sends the secret', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      const time = init.headers['x-auth-date']
      expect(init.headers['x-auth-key']).toBe('KEY')
      expect(init.headers.authorization).toBe(sha1Hex('KEY' + 'SE$CRET' + time))
      expect(String(url)).not.toContain('SE$CRET')
      expect(String(url)).toContain('search/byterm?q=greek')
      return new Response('{"feeds":[]}', { headers: { 'content-type': 'application/json' } })
    }))
    expect(await search(env, { kind: 'term', q: 'greek' })).toEqual({ feeds: [] })
  })
})

describe('share links', () => {
  // The previews themselves need HTMLRewriter, which only the Workers runtime has: the end-to-end tests check them.
  it('summarises an episode from its feed', () => {
    const s = feedSummary('<rss><channel><title>Show</title><item><title>One</title><guid>g1</guid><description>First</description></item><item><title>Two</title><guid>g2</guid></item></channel></rss>', 'g2')
    expect(s).toMatchObject({ title: 'Two', show: 'Show' })
  })
  const id = (s) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  it('asks the index about an episode before reading the feed', async () => {
    const asked = []
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      asked.push(String(url))
      if (String(url).startsWith('https://api.podcastindex.org/')) return new Response(JSON.stringify({ status: 'true', episode: { title: 'Two', feedTitle: 'Show', description: '<p>Second</p>', feedImage: 'https://img.example.com/a.jpg' } }), { headers: { 'content-type': 'application/json' } })
      throw new Error('the feed must not be read')
    }))
    const p = await preview(env, 'episode', id('https://feeds.example.com/rss') + '.' + id('g2'))
    expect(p).toMatchObject({ title: 'Two', show: 'Show', image: 'https://img.example.com/a.jpg' })
    expect(asked).toHaveLength(1)
    expect(asked[0]).toContain('/episodes/byguid?guid=g2&feedurl=https%3A%2F%2Ffeeds.example.com%2Frss')
  })
  it('reads the feed when the index does not know the episode', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => String(url).startsWith('https://api.podcastindex.org/')
      ? new Response(JSON.stringify({ status: 'true', episode: [] }), { headers: { 'content-type': 'application/json' } })
      : new Response('<rss><channel><title>Show</title><item><title>One</title><guid>g1</guid></item><item><title>Two</title><guid>g2</guid></item></channel></rss>', { headers: { 'content-type': 'application/rss+xml' } })))
    expect(await preview(env, 'episode', id('https://feeds.example.com/rss') + '.' + id('g2'))).toMatchObject({ title: 'Two', show: 'Show' })
  })
  it('never sends an address with a query to the index', async () => {
    const asked = []
    vi.stubGlobal('fetch', vi.fn(async (url) => { asked.push(String(url)); return new Response('<rss><channel><title>Mine</title><item><title>One</title><guid>g1</guid></item></channel></rss>', { headers: { 'content-type': 'application/rss+xml' } }) }))
    expect(await preview(env, 'show', id('https://feeds.example.com/private?auth=abc'))).toMatchObject({ title: 'Mine' })
    expect(asked).toEqual(['https://feeds.example.com/private?auth=abc'])
  })
  it('serves an episode link whose short id ends like a file name', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('no', { status: 500 })))
    expect((await worker.fetch(new Request(site + '/episode/' + id('https://feeds.example.com/rss') + '.' + id('PC2068')), env)).status).toBe(200)
    expect((await worker.fetch(new Request(site + '/missing.png'), env)).status).toBe(404)
  })
  it('serves the player for its pages and a 404 for unknown ones', async () => {
    expect((await worker.fetch(new Request(site + '/library/episodes'), env)).status).toBe(200)
    expect((await worker.fetch(new Request(site + '/no/such/page'), env)).status).toBe(404)
  })
})

describe('addresses', () => {
  it('sends the American spelling to the licence', async () => {
    const r = await worker.fetch(new Request(site + '/license'), env)
    expect(r.status).toBe(301)
    expect(r.headers.get('location')).toBe(site + '/licence')
  })
})
