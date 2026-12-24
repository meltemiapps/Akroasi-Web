// The small server part of akroasi.online. Static files are served before this runs. It does four things: the right
// status (and link preview) for the player's page addresses; reading a public feed, chapter list, transcript or OPML
// list for a browser that the publisher doesn't allow to; signing Podcast Index searches with the site's key, which
// never reaches a browser; and, only for gPodder servers that don't allow web pages, passing sync requests on.
// It stores nothing and logs nothing. Audio never comes through here.
const PAGES = /^\/(?:search|library(?:\/(?:episodes|clips))?|stations|station\/[\w-]+|settings(?:\/[\w-]+)?|now|show\/[\w.-]+|episode\/[\w.-]+|about|apps|privacy|support|terms|licence|source|third-party)\/?$/i
const PRIVATE = /^\/(?:search|library|stations|station|settings|now)\b/
const MAX_BYTES = 6 * 1024 * 1024
const TIMEOUT = 15000
const AGENT = 'Akroasi/1.0 (+https://akroasi.online)'
const INDEX = 'https://api.podcastindex.org/api/1.0'

const NO_STORE = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox", 'x-robots-tag': 'noindex' }
const answer = (body, status = 200, type = 'text/plain; charset=utf-8', extra) => new Response(body, { status, headers: Object.assign({ 'content-type': type }, NO_STORE, extra) })
const json = (o, status = 200) => answer(JSON.stringify(o), status, 'application/json')

/** A public http(s) address, or null: no logins, no local names or numbers, not this site. */
export function publicURL(raw) {
  let u
  try { u = new URL(raw) } catch (e) { return null }
  if (testPublisher && u.origin === testPublisher) return u
  const host = u.hostname.toLowerCase().replace(/\.$/, '')
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || String(raw).length > 2000) return null
  if (u.port && !/^(80|443|8080|8443)$/.test(u.port)) return null
  if (!host.includes('.') || host.startsWith('[') || /\.(local|localhost|internal|lan|home|arpa|test|invalid|example)$/.test(host) || /(^|\.)akroasi\.online$/.test(host) || /\.workers\.dev$/.test(host)) return null
  const n = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(host)
  if (n) {
    const a = +n[1], b = +n[2]
    if (a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19))) return null
  }
  return u
}

// The end-to-end tests run a fictional publisher on this Mac. Only `wrangler dev` sets TEST_PUBLISHER (on the command line);
// the deployed Worker has no such variable, so it never reaches a private address.
let testPublisher = null

/** Only this site's own pages may ask. */
export function sameSite(request) {
  const site = request.headers.get('sec-fetch-site'), origin = request.headers.get('origin')
  return (!site || site === 'same-origin') && origin === new URL(request.url).origin
}

/** Follows redirects by hand, so that every step is checked. Returns the answer and the final address. */
async function open(url, headers, signal, init = {}) {
  for (let i = 0; i < 6; i++) {
    const r = await fetch(url, Object.assign({ headers: Object.assign({ 'user-agent': AGENT }, headers), redirect: 'manual', signal }, init))
    const to = r.status >= 300 && r.status < 400 && r.status !== 304 && r.headers.get('location')
    if (!to) return { r, url }
    if (r.body) r.body.cancel().catch(() => {})
    url = publicURL(new URL(to, url).href)
    if (!url) return null
  }
  return null
}

/** Text that is a feed, OPML list, chapter list or transcript. Never a web page or a program. */
export function isFeedText(text) {
  const s = text.replace(/^[\s\ufeff]+/, ''), head = s.slice(0, 3000)
  if (/^[{[]/.test(s)) return true
  if (/^WEBVTT/.test(s)) return true
  if (/^\d+\s*\r?\n\d{2}:\d{2}:\d{2}/.test(s)) return true
  return s[0] === '<' && /<(rss|feed|rdf:RDF|opml)[\s>]/i.test(head)
}

async function readAll(body, limit) {
  const reader = body.getReader(), parts = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > limit) { reader.cancel().catch(() => {}); return null }
    parts.push(value)
  }
  const bytes = new Uint8Array(size)
  let at = 0
  parts.forEach((p) => { bytes.set(p, at); at += p.length })
  return bytes
}

export function decode(bytes, contentType) {
  const start = new TextDecoder('latin1').decode(bytes.slice(0, 300))
  const charset = (/<\?xml[^>]*encoding=["']([\w-]+)["']/i.exec(start) || /charset=["']?([\w-]+)/i.exec(contentType || '') || [0, 'utf-8'])[1]
  try { return new TextDecoder(charset).decode(bytes) } catch (e) { return new TextDecoder().decode(bytes) }
}

/** The publisher's bytes, unchanged, with its status, validators and final address in our own headers. */
export async function readFeed(url, signal, validators = {}) {
  const ask = { accept: 'application/rss+xml, application/atom+xml, application/xml, application/json, text/vtt, application/x-subrip, text/plain, */*;q=0.5' }
  if (validators.etag) ask['if-none-match'] = String(validators.etag).slice(0, 200)
  if (validators.lastModified) ask['if-modified-since'] = String(validators.lastModified).slice(0, 100)
  const got = await open(url, ask, signal)
  if (!got) return answer('refused', 400)
  const { r } = got
  const meta = { 'x-status': String(r.status), 'x-url': got.url.href, 'x-etag': r.headers.get('etag') || '', 'x-last-modified': r.headers.get('last-modified') || '', 'x-content-type': r.headers.get('content-type') || '' }
  if (r.status === 304) return answer('', 200, undefined, meta)
  if (!r.ok || !r.body) { if (r.body) r.body.cancel().catch(() => {}); return answer('unavailable', 502, undefined, { 'x-status': String(r.status) }) }
  if (/^(audio|video|image)\//i.test(r.headers.get('content-type') || '')) { r.body.cancel().catch(() => {}); return answer('not a feed', 415) }
  const bytes = await readAll(r.body, MAX_BYTES)
  if (!bytes) return answer('too large', 413)
  if (!isFeedText(decode(bytes, r.headers.get('content-type')))) return answer('not a feed', 415)
  return new Response(bytes, { status: 200, headers: Object.assign({ 'content-type': 'application/octet-stream' }, NO_STORE, meta) })
}

// Podcast Index, signed here so that the key stays a secret of this Worker.

async function sha1(text) {
  const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text))
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function indexGet(env, path, params, signal) {
  if (!env.PODCASTINDEX_API_KEY || !env.PODCASTINDEX_API_SECRET) return null
  const time = String(Math.floor(Date.now() / 1000))
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString()
  const r = await fetch(`${INDEX}/${path}?${q}`, { headers: { 'user-agent': AGENT, 'x-auth-key': env.PODCASTINDEX_API_KEY, 'x-auth-date': time, authorization: await sha1(env.PODCASTINDEX_API_KEY + env.PODCASTINDEX_API_SECRET + time) }, signal })
  if (!r.ok) return null
  return r.json()
}

const clean = (s, n = 200) => String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n)

/** One question to the index. Only the words typed (or the id or address asked about) are sent. */
export async function search(env, ask, signal) {
  const q = clean(ask.q), val = ask.val ? 'lightning' : undefined
  switch (ask.kind) {
    case 'term': return q ? indexGet(env, 'search/byterm', { q, max: 30, val }, signal) : null
    case 'title': return q ? indexGet(env, 'search/bytitle', { q, max: 20, similar: '', val }, signal) : null
    case 'person': return q ? indexGet(env, 'search/byperson', { q, max: 40 }, signal) : null
    case 'feedid': return /^\d{1,12}$/.test(String(ask.id)) ? indexGet(env, 'podcasts/byfeedid', { id: ask.id }, signal) : null
    case 'feedurl': { const u = publicURL(ask.url); return u ? indexGet(env, 'podcasts/byfeedurl', { url: u.href }, signal) : null }
    case 'episodeid': return /^\d{1,14}$/.test(String(ask.id)) ? indexGet(env, 'episodes/byid', { id: ask.id }, signal) : null
    case 'episodeguid': { const u = publicURL(ask.url); return u && ask.guid ? indexGet(env, 'episodes/byguid', { guid: clean(ask.guid, 500), feedurl: u.href }, signal) : null }
    default: return null
  }
}

/** gPodder API calls only, to an https server, passed on as they are. The password is not kept. */
export async function relaySync(ask, signal) {
  const u = publicURL(ask.url)
  if (!u || u.protocol !== 'https:' || !/\/api\/2\/(auth|subscriptions|episodes|devices)\//.test(u.pathname) || !/^(GET|POST)$/.test(ask.method || 'GET')) return answer('refused', 400)
  const headers = { 'user-agent': AGENT, accept: 'application/json' }
  if (ask.authorization && /^Basic [A-Za-z0-9+/=]{1,500}$/.test(ask.authorization)) headers.authorization = ask.authorization
  const init = { method: ask.method || 'GET', headers, redirect: 'manual', signal }
  if (ask.body !== undefined && init.method === 'POST') { headers['content-type'] = 'application/json'; init.body = JSON.stringify(ask.body).slice(0, 2 * 1024 * 1024) }
  const r = await fetch(u.href, init)
  const bytes = r.body ? await readAll(r.body, MAX_BYTES) : new Uint8Array()
  return new Response(bytes, { status: 200, headers: Object.assign({ 'content-type': 'application/octet-stream', 'x-status': String(r.status) }, NO_STORE) })
}

// Link previews for /show/… and /episode/…

const fromBase64URL = (s) => {
  if (!/^[A-Za-z0-9_-]+$/.test(s || '')) return null
  try { return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0))) } catch (e) { return null }
}
const entity = (s) => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]*>/g, ' ').replace(/&(amp|lt|gt|quot|apos|#39|#x27);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", '#x27': "'" })[k]).replace(/\s+/g, ' ').trim()
/** Title, description and picture from the top of a feed, read with patterns: a preview needs no more. */
export function feedSummary(text, guid) {
  const tag = (src, name) => { const m = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i').exec(src); return m ? entity(m[1]) : '' }
  const image = (src) => { const m = /<itunes:image[^>]*href=["']([^"']+)["']/i.exec(src) || /<image>[\s\S]*?<url>([^<]+)<\/url>/i.exec(src); return m ? entity(m[1]) : '' }
  const channel = text.split(/<item[\s>]/i)[0]
  const out = { title: tag(channel, 'title'), description: tag(channel, 'description') || tag(channel, 'itunes:summary'), image: image(channel), show: '' }
  if (guid) {
    const item = text.split(/<item[\s>]/i).slice(1).find((x) => entity(tag(x, 'guid')) === guid || x.includes(guid))
    if (item) Object.assign(out, { show: out.title, title: tag(item, 'title'), description: tag(item, 'description') || tag(item, 'itunes:summary') || out.description, image: image(item) || out.image })
  }
  return out
}

async function preview(env, kind, id, signal) {
  if (/^\d+$/.test(id)) {
    const j = await search(env, { kind: kind === 'show' ? 'feedid' : 'episodeid', id }, signal).catch(() => null)
    const f = j && (kind === 'show' ? j.feed : j.episode)
    if (!f || !f.title) return null
    return kind === 'show' ? { title: f.title, description: f.description, image: f.artwork || f.image } : { title: f.title, show: f.feedTitle, description: f.description, image: f.image || f.feedImage }
  }
  const [a, b] = id.split('.'), url = publicURL(fromBase64URL(a)), guid = kind === 'episode' ? fromBase64URL(b) : null
  if (!url || (kind === 'episode' && !guid)) return null
  const got = await open(url, { accept: 'application/rss+xml, application/xml' }, signal).catch(() => null)
  if (!got || !got.r.ok || !got.r.body) return null
  const bytes = await readAll(got.r.body, MAX_BYTES).catch(() => null)
  if (!bytes) return null
  const text = decode(bytes, got.r.headers.get('content-type'))
  return isFeedText(text) ? feedSummary(text, guid) : null
}

class Meta {
  constructor(p, url) { this.p = p; this.url = url }
  element(el) {
    const { p } = this, prop = el.getAttribute('property') || el.getAttribute('name')
    const title = p.show ? `${p.title} · ${p.show}` : p.title, description = entity(p.description).slice(0, 280)
    if (el.tagName === 'title') el.setInnerContent(`${title} · Akroasi`)
    else if (prop === 'description' || prop === 'og:description') el.setAttribute('content', description || 'Listen in your browser with Akroasi.')
    else if (prop === 'og:title') el.setAttribute('content', title)
    else if (prop === 'og:type') el.setAttribute('content', p.show ? 'music.song' : 'website')
    else if (prop === 'og:url') el.setAttribute('content', this.url)
    else if (prop === 'og:image' && /^https:\/\//.test(p.image || '')) el.setAttribute('content', p.image)
    else if (prop === 'twitter:card' && /^https:\/\//.test(p.image || '')) el.setAttribute('content', 'summary')
    else if ((prop === 'og:image:width' || prop === 'og:image:height') && /^https:\/\//.test(p.image || '')) el.remove()
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    testPublisher = env.TEST_PUBLISHER && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(env.TEST_PUBLISHER) ? env.TEST_PUBLISHER : null
    if (url.pathname === '/license' || url.pathname === '/license.html') return Response.redirect(url.origin + '/licence' + url.search, 301)
    if (url.pathname.startsWith('/api/')) {
      if (!/^\/api\/(feed|search|sync)$/.test(url.pathname)) return answer('not found', 404)
      if (request.method !== 'POST') return answer('use POST', 405)
      if (!sameSite(request)) return answer('refused', 403)
      let ask = null
      try { ask = await request.json() } catch (e) { /* nothing asked */ }
      if (!ask || typeof ask !== 'object') return answer('refused', 400)
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), TIMEOUT)
      try {
        if (url.pathname === '/api/feed') {
          const target = publicURL(ask.url)
          return target ? await readFeed(target, stop.signal, ask) : answer('refused', 400)
        }
        if (url.pathname === '/api/sync') return await relaySync(ask, stop.signal)
        if (!env.PODCASTINDEX_API_KEY) return answer('no key', 503)
        const found = await search(env, ask, stop.signal)
        return found ? json(found) : answer('unavailable', 502)
      } catch (e) { return answer('unavailable', 502) } finally { clearTimeout(timer); stop.abort() }
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return answer('not allowed', 405)
    if (/\.\w{1,8}$/.test(url.pathname)) return answer('not found', 404)
    // The player draws its own pages; an address it doesn't know still gets the player, with a 404.
    const page = await env.ASSETS.fetch(new Request(new URL('/', url), { headers: request.headers }))
    const headers = new Headers(page.headers)
    if (PRIVATE.test(url.pathname)) headers.set('x-robots-tag', 'noindex')
    const known = PAGES.test(url.pathname)
    const out = new Response(page.body, { status: known ? page.status : 404, headers })
    const shared = /^\/(show|episode)\/([\w.-]+)\/?$/.exec(url.pathname)
    if (!known || !shared || request.method === 'HEAD') return out
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 5000)
    try {
      const p = await preview(env, shared[1], shared[2], stop.signal)
      if (!p || !p.title) return out
      headers.set('cache-control', 'public, max-age=600')
      return new HTMLRewriter().on('title, meta', new Meta(p, url.origin + url.pathname)).transform(new Response(out.body, { status: out.status, headers }))
    } catch (e) { return out } finally { clearTimeout(timer) }
  }
}
