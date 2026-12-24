// Sends the player's directory requests to the fictional catalogue, and records every host the page talks to.
import { directory } from './publisher.mjs'

export const SITE = 'http://localhost:8788', PUBLISHER = 'http://127.0.0.1:8790'
const DIRECTORIES = /^https:\/\/(itunes\.apple\.com|api\.podcastindex\.org|rss\.marketingtools\.apple\.com)\//

export async function mock(page, o = {}) {
  const hosts = new Set(), errors = []
  page.on('request', (r) => { const u = new URL(r.url()); if (/^https?:$/.test(u.protocol)) hosts.add(u.origin) })
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.route(DIRECTORIES, (route) => {
    const body = directory(route.request().url(), o.lang || 'en', o.long)
    return body ? route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body }) : route.fulfill({ status: 404, body: '' })
  })
  // The Worker's own directory requests (search with the site's key, the Apple chart) go to the fictional catalogue too.
  await page.route(`${SITE}/api/search`, async (route) => {
    const ask = JSON.parse(route.request().postData() || '{}'), term = encodeURIComponent(ask.q || '')
    const path = ask.kind === 'person' ? `/search/byperson?q=${term}` : ask.kind === 'feedurl' || ask.kind === 'feedid' ? null : `/search/byterm?q=${term}${ask.val ? '&val=lightning' : ''}`
    if (!path) return route.fulfill({ status: 200, headers: { 'x-status': '404' }, body: '' })
    return route.fulfill({ status: 200, headers: { 'x-status': '200', 'content-type': 'application/json' }, body: directory('https://api.podcastindex.org/api/1.0' + path, o.lang || 'en', o.long) })
  })
  await page.route(`${SITE}/api/feed`, async (route) => {
    const ask = JSON.parse(route.request().postData() || '{}')
    if (!/marketingtools/.test(ask.url || '')) return route.continue()
    return route.fulfill({ status: 200, headers: { 'x-status': '200', 'x-content-type': 'application/json', 'x-url': ask.url }, body: directory(ask.url, o.lang || 'en', o.long) })
  })
  return { hosts, errors }
}
