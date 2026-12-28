// What only the web player has: links, the fetcher that falls back to the Worker, the backup file, regions, pages and strings.
import { describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import fs from 'node:fs'
import path from 'node:path'
import { feedLink, toBase64URL, fromBase64URL, showPath, episodePath, readShowID, readEpisodeID, secureAudio, lightningLink } from '../../src/core/links.js'
import { webFetcher, homeRegion } from '../../src/core/net.js'
import { makeBackup, readBackup, restoreBackup, BACKUP_FORMAT } from '../../src/core/backup.js'
import { Library } from '../../src/core/library.js'
import { Settings } from '../../src/core/settings.js'
import { MemoryStore } from '../../src/core/storage.js'
import { parseFeed } from '../../src/core/feed.js'
import { parseOPML } from '../../src/core/opml.js'
import { STRINGS } from '../../src/core/strings.generated.js'
import { PAGES, pageText } from '../../src/core/pages.js'
import { LANGUAGES, pickLanguage, supportedLanguage, matchLanguage } from '../../src/core/i18n.js'

const FEED = fs.readFileSync(path.join(import.meta.dirname, '../fixtures/feed.xml'), 'utf8')

describe('links', () => {
  it('turns every kind of podcast link into a web address', () => {
    expect(feedLink('podcast://example.org/feed.xml')).toBe('https://example.org/feed.xml')
    expect(feedLink('feed://example.org/rss')).toBe('https://example.org/rss')
    expect(feedLink('itpc://example.org/rss')).toBe('https://example.org/rss')
    expect(feedLink('pcast://example.org/rss')).toBe('https://example.org/rss')
    expect(feedLink('feed:https://example.org/rss')).toBe('https://example.org/rss')
    expect(feedLink('  example.org/rss ')).toBe('https://example.org/rss')
    expect(feedLink('http://example.org/rss')).toBe('http://example.org/rss')
    expect(feedLink('javascript:alert(1)')).toBeNull()
    expect(feedLink('')).toBeNull()
  })
  it('makes share ids that survive any alphabet and read back', () => {
    const url = 'https://example.org/ραδιόφωνο/feed.xml?a=1&b=2', guid = 'ep/112+ä'
    expect(fromBase64URL(toBase64URL(url))).toBe(url)
    expect(showPath(url)).toMatch(/^\/show\/[\w-]+$/)
    expect(showPath(url, 920666)).toBe('/show/920666')
    expect(readShowID('920666')).toEqual({ indexID: 920666 })
    expect(readShowID(showPath(url).slice(6))).toEqual({ feedURL: new URL(url).href })
    const ep = episodePath(url, guid).slice(9)
    expect(readEpisodeID(ep)).toEqual({ feedURL: new URL(url).href, guid })
    expect(readEpisodeID('16795088')).toEqual({ indexID: 16795088 })
    expect(readShowID(toBase64URL('javascript:alert(1)'))).toBeNull()
    expect(readEpisodeID('not.valid!')).toBeNull()
  })
  it('asks for audio over https, and links only Lightning addresses', () => {
    expect(secureAudio('http://cdn.example.org/a.mp3')).toBe('https://cdn.example.org/a.mp3')
    expect(secureAudio('https://cdn.example.org/a.mp3')).toBe('https://cdn.example.org/a.mp3')
    expect(lightningLink({ address: 'theo@wallet.example' })).toBe('lightning:theo@wallet.example')
    expect(lightningLink({ address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52' })).toBeNull()
  })
})

describe('fetching feeds', () => {
  const ok = (body, headers = {}) => ({ ok: true, status: 200, url: 'x', headers: new Headers(headers), arrayBuffer: async () => new TextEncoder().encode(body).buffer, text: async () => body })
  it('reads a publisher directly when it allows web pages', async () => {
    const f = vi.fn(async () => ok('<rss/>'))
    const r = await webFetcher({ fetch: f, origin: () => 'https://akroasi.online' })('https://example.org/feed', {})
    expect(f).toHaveBeenCalledTimes(1)
    expect(f.mock.calls[0][0]).toBe('https://example.org/feed')
    expect(await r.text()).toBe('<rss/>')
  })
  it('goes through the Worker when a publisher refuses, and remembers that host', async () => {
    const f = vi.fn(async (url, o) => {
      if (url === '/api/feed') return ok('<rss/>', { 'x-status': '200', 'x-url': JSON.parse(o.body).url, 'x-etag': '"v1"', 'x-content-type': 'application/rss+xml' })
      throw new TypeError('Failed to fetch')
    })
    const fetcher = webFetcher({ fetch: f, origin: () => 'https://akroasi.online' })
    const r = await fetcher('https://closed.example.org/feed', { headers: { 'If-None-Match': '"v0"' } })
    expect(r.ok).toBe(true)
    expect(r.relayed).toBe(true)
    expect(r.headers.get('etag')).toBe('"v1"')
    expect(JSON.parse(f.mock.calls[1][1].body)).toMatchObject({ url: 'https://closed.example.org/feed' })
    await fetcher('https://closed.example.org/other', {})
    expect(f.mock.calls.filter((c) => c[0] !== '/api/feed')).toHaveLength(1)
  })
  it('sends Apple\'s chart, which never allows web pages, straight to the Worker', async () => {
    const f = vi.fn(async () => ok('{}', { 'x-status': '200' }))
    await webFetcher({ fetch: f, origin: () => 'https://akroasi.online' })('https://rss.marketingtools.apple.com/api/v2/gr/podcasts/top/25/podcasts.json', {})
    expect(f.mock.calls[0][0]).toBe('/api/feed')
  })
})

describe('language from the browser', () => {
  it('takes the first of the browser\'s languages that Akroasi speaks, in order', () => {
    expect(pickLanguage(['de-DE', 'el-GR'])).toBe('el')
    expect(pickLanguage(['de-DE', 'nl', 'fr-CA', 'en-GB'])).toBe('fr')
    expect(pickLanguage(['it-IT', 'el-GR'])).toBe('it')
    expect(pickLanguage(['en-US', 'el'])).toBe('en')
    expect(pickLanguage(['pt-BR', 'es-MX', 'es'])).toBe('es-MX')
    expect(pickLanguage(['ja', 'es-419'])).toBe('es-MX')
    expect(pickLanguage(['ja', 'es'])).toBe('es')
    expect(pickLanguage(['ja', 'es-ES'])).toBe('es')
    expect(pickLanguage(['de-DE', 'ja', 'zh-Hans'])).toBe('en')
    expect(pickLanguage([])).toBe('en')
    expect(pickLanguage(undefined)).toBe('en')
  })
  it('reads one tag the same way for ?lang links', () => {
    expect(supportedLanguage('el_GR')).toBe('el')
    expect(supportedLanguage('de')).toBeNull()
    expect(matchLanguage('de')).toBe('en')
  })
})

describe('home region', () => {
  it('comes from the time zone, then the language, never the location', () => {
    expect(homeRegion('Europe/Athens', ['en-GB'])).toBe('gr')
    expect(homeRegion('America/Mexico_City', [])).toBe('mx')
    expect(homeRegion('America/Chicago', [])).toBe('us')
    expect(homeRegion('Etc/UTC', ['el'])).toBe('gr')
    expect(homeRegion('Etc/UTC', ['es-MX'])).toBe('mx')
    expect(homeRegion(undefined, [])).toBe('us')
  })
})

describe('backup', () => {
  async function filled() {
    const store = new MemoryStore(), library = new Library(store), settings = new Settings(store)
    await library.load(); await settings.load()
    const show = library.subscribe('https://example.org/signal.xml', parseFeed(FEED))
    library.updateShow(show, { favourite: true, speed: 1.3 })
    const ep = library.episodes('all', 1)[0]
    library.savePosition(ep, 600, 2832)
    library.enqueue(ep)
    await settings.set('skin', 'light')
    await settings.set('gpodder', { server: 'https://sync.example.org', username: 'maya', password: 'secret', enabled: true })
    return { library, settings }
  }
  it('keeps everything but passwords, and the OPML inside opens in any app', async () => {
    const { library, settings } = await filled()
    const b = makeBackup(library, settings)
    expect(b.format).toBe(BACKUP_FORMAT)
    expect(b.shows[0]).toMatchObject({ feedURL: 'https://example.org/signal.xml', favourite: true, speed: 1.3 })
    expect(JSON.stringify(b)).not.toContain('secret')
    expect(parseOPML(b.opml).map((x) => x.feedURL)).toEqual(['https://example.org/signal.xml'])
    expect(() => readBackup('<opml/>')).toThrow()
    expect(() => readBackup(JSON.stringify({ format: 'other' }))).toThrow()
  })
  it('restores into an empty browser and merges into a full one', async () => {
    const { library, settings } = await filled()
    const text = JSON.stringify(makeBackup(library, settings))
    const store = new MemoryStore(), fresh = new Library(store), s2 = new Settings(store)
    await fresh.load(); await s2.load()
    const follow = async (url) => fresh.subscribe(url, parseFeed(FEED))
    const n = await restoreBackup(readBackup(text), fresh, s2, follow)
    expect(n).toEqual({ added: 1, had: 0, failed: 0 })
    expect(fresh.show('https://example.org/signal.xml')).toMatchObject({ favourite: true, speed: 1.3 })
    expect(fresh.queueKeys).toHaveLength(1)
    expect(s2.get('skin')).toBe('light')
    expect(s2.get('gpodder').password || '').toBe('')
    const again = await restoreBackup(readBackup(text), fresh, s2, follow)
    expect(again).toEqual({ added: 0, had: 1, failed: 0 })
    expect(fresh.queueKeys).toHaveLength(1)
  })
})

describe('words', () => {
  it('every string exists in all five translations with the same placeholders', () => {
    const marks = (s) => ((typeof s === 'string' ? s : s.other || Object.values(s)[0]).match(/%(\d\$)?(@|lld|l?d)/g) || []).map((m) => m.replace(/\d\$/, '')).sort().join()
    for (const key of Object.keys(STRINGS)) for (const lang of ['el', 'es-MX', 'es', 'it', 'fr']) {
      expect(STRINGS[key][lang], `${lang}: ${key}`).toBeTruthy()
      expect(marks(STRINGS[key][lang]), `${lang}: ${key}`).toBe(marks(key))
    }
  })
  it('every page of the site exists in every language, with the company and contact', () => {
    for (const [lang] of LANGUAGES) for (const name of PAGES) {
      const p = pageText(name, lang)
      expect(p.title, `${lang} ${name}`).toBeTruthy()
      expect(p.description.length, `${lang} ${name}`).toBeGreaterThan(40)
      expect(p.html.length, `${lang} ${name}`).toBeGreaterThan(200)
    }
    for (const [lang] of LANGUAGES) {
      expect(pageText('privacy', lang).html).toContain('17618449')
      expect(pageText('terms', lang).html).toContain('17618449')
      expect(pageText('support', lang).html).toContain('support@meltemiapps.co.uk')
      expect(pageText('apps', lang).html).toContain('id6843207599')
      // CarPlay is in the iPhone app since 1.1.1: an App Store badge, no "coming" label.
      const carplay = pageText('apps', lang).html.split('<div class="platform card">').find((x) => x.includes('<h2>CarPlay</h2>'))
      expect(carplay, lang).not.toContain('class="soon"')
      expect(carplay, lang).toContain('badge-link')
      expect(pageText('source', lang).html).toContain('https://github.com/meltemiapps/Akroasi-Web')
    }
    // Wherever a page names CarPlay, it says it comes with the iPhone app (or it is the row's heading or Apple's trademark line).
    const INCLUDED = { en: 'comes with the iPhone app', el: 'περιλαμβάνεται στην εφαρμογή για iPhone', 'es-MX': 'incluido en la app para iPhone', es: 'incluido en la app para iPhone', it: 'incluso in Akroasi per iPhone', fr: 'inclus dans l’app pour iPhone' }
    for (const [lang] of LANGUAGES) for (const name of ['about', 'apps']) {
      const p = pageText(name, lang)
      for (const text of [p.description, ...p.html.split(/(?<=[.!?。])\s+/)]) {
        if (!text.includes('CarPlay') || text.includes('<h2>CarPlay</h2>') || text.includes('Apple Inc')) continue
        expect(text, `${lang} ${name}`).toContain(INCLUDED[lang])
      }
    }
    expect(pageText('support', 'es').title).toBe('Soporte')
    expect(pageText('support', 'it').title).toBe('Assistenza')
  })
})
