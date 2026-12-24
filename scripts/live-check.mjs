// Checks the live site in a real browser, muted: popular shows, a Greek search, follow, play a real episode, a share link.
// node scripts/live-check.mjs [https://akroasi.online]
import { chromium, webkit, firefox } from 'playwright'
const SITE = process.argv[2] || 'https://akroasi.online'
const results = []
for (const [name, type, opts] of [['chrome', chromium, { channel: 'chrome', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] }], ['webkit', webkit, {}], ['firefox', firefox, { firefoxUserPrefs: { 'media.volume_scale': '0.0' } }]]) {
  const browser = await type.launch(opts)
  const page = await browser.newPage({ locale: 'en-GB', timezoneId: 'Europe/Athens' })
  const errors = [], hosts = new Set()
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('request', (r) => hosts.add(new URL(r.url()).host))
  const step = async (label, fn) => { try { await fn(); results.push(`${name}: ${label}: ok`) } catch (e) { results.push(`${name}: ${label}: FAILED ${String(e.message).split('\n')[0]}`) } }
  await step('Listen Now with popular Greek shows', async () => { await page.goto(SITE + '/'); await page.getByRole('heading', { name: /Popular podcasts/ }).waitFor({ timeout: 20000 }) })
  await step('Greek search', async () => { await page.goto(SITE + '/search'); await page.getByRole('searchbox').fill('ιστορία'); await page.locator('.result').first().waitFor({ timeout: 20000 }) })
  await step('preview and follow', async () => { await page.locator('.result a').first().click(); await page.locator('[data-key="follow"]').click(); await page.locator('[data-key="follow"][aria-pressed="true"]').waitFor({ timeout: 15000 }) })
  await step('play the newest episode of a popular show', async () => {
    await page.goto(SITE + '/')
    await page.locator('.popular .play-circle').first().click({ timeout: 20000 })
    // Safari may want a second tap on a page that hasn't played yet.
    await page.waitForTimeout(4000)
    if (await page.locator('.mini').getAttribute('data-state') !== 'playing') await page.locator('[data-key="mini-play"]').click().catch(() => {})
    await page.waitForFunction(() => window.akroasi.player.position > 3, null, { timeout: 30000 })
    await page.locator('[data-key="mini-play"]').click()
  })
  await step('share link with preview', async () => {
    const link = await page.evaluate(() => window.akroasi.service.showLink(window.akroasi.library.allShows()[0]))
    const html = await (await page.request.get(link)).text()
    if (!/og:title" content="[^"]+/.test(html) || /<title>Akroasi: Podcast Player<\/title>/.test(html)) throw new Error('no preview in ' + link)
    results.push(`${name}: share link ${link}`)
  })
  results.push(`${name}: hosts ${[...hosts].sort().join(' ')}`)
  results.push(`${name}: console errors ${errors.length ? errors.join(' | ').slice(0, 400) : 'none'}`)
  await browser.close()
}
console.log(results.join('\n'))
