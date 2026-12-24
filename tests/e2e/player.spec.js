// The whole player in a browser, with the fictional publisher and directory on this Mac. Sound is muted.
import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { mock, SITE, PUBLISHER } from './mock.mjs'
import { pageText } from '../../src/core/pages.js'

const ALLOWED = new Set([SITE, PUBLISHER, 'https://itunes.apple.com', 'https://api.podcastindex.org', 'https://rss.marketingtools.apple.com'])
let seen
test.beforeEach(async ({ page }) => { seen = await mock(page) })
test.afterEach(async () => {
  expect(seen.errors.filter((e) => !/Failed to load resource|NotAllowedError|AbortError|interrupted by a (call|new load)|The operation was aborted|NS_BINDING_ABORTED|blocked by CORS policy|Cross-Origin Request Blocked|Origin .* is not allowed by Access-Control-Allow-Origin|due to access control checks/.test(e))).toEqual([])
  expect([...seen.hosts].filter((h) => !ALLOWED.has(h))).toEqual([])
})

const phone = (page) => page.viewportSize().width < 900
const mini = (page) => page.locator('.mini')
const nav = (page, path) => page.evaluate((p) => window.akroasi.go(p), path)
const feed = (id) => `${PUBLISHER}/en/feeds/${id}.xml`
const b64 = (s) => Buffer.from(s).toString('base64url')
async function follow(page, id = 'signal-garden') {
  await page.goto('/show/' + b64(feed(id)))
  await page.locator('[data-key="follow"]').click()
  await expect(page.locator('[data-key="follow"]')).toHaveAttribute('aria-pressed', 'true')
}
async function position(page) { return page.evaluate(() => window.akroasi.player.position) }

test('first visit: welcome, popular shows, and a first episode in two taps', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('complementary', { name: 'Welcome to Akroasi' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Find your first podcast' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Popular podcasts' })).toBeVisible()
  // Tap one: the play button on a popular show. Tap two is not needed: it plays its newest episode.
  await page.getByRole('button', { name: 'Play Signal Garden' }).first().click()
  await expect(mini(page)).toHaveAttribute('data-state', 'playing')
  await page.getByRole('button', { name: 'Close' }).first().click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Popular podcasts' })).toBeVisible()
  await expect(page.getByRole('complementary', { name: 'Welcome to Akroasi' })).toHaveCount(0)
})

test('search, preview, and follow in one tap', async ({ page }) => {
  await page.goto('/search')
  const box = page.getByRole('searchbox')
  await box.fill('island')
  const row = page.locator('.result', { hasText: 'Island Stories' })
  await expect(row).toBeVisible()
  await row.locator('a').first().click()
  await expect(page.getByRole('heading', { level: 1, name: 'Island Stories' })).toBeVisible()
  await expect(page.getByText('Preview: nothing is saved until you follow.')).toBeVisible()
  await page.locator('[data-key="follow"]').click()
  await expect(page.getByText('Preview: nothing is saved until you follow.')).toHaveCount(0)
  await nav(page, '/library')
  await expect(page.locator('main').getByText('Island Stories').first()).toBeVisible()
  // The Value filter and a search for a person.
  await nav(page, '/search')
  await page.getByRole('searchbox').fill('signal')
  await page.getByRole('button', { name: 'Value enabled' }).click()
  await expect(page.locator('.result', { hasText: 'Signal Garden' })).toBeVisible()
  await page.getByRole('button', { name: 'Value enabled' }).click()
  await page.getByRole('searchbox').fill('Theo')
  await expect(page.getByText(/Episodes with Theo/)).toBeVisible()
})

test('adds a show by a podcast:// link, and one whose publisher refuses web pages', async ({ page }) => {
  await page.goto('/settings/add')
  const input = page.locator('main input').first()
  await input.fill(feed('night-ferry'))
  await page.getByRole('button', { name: 'Look up' }).click()
  await expect(page.getByText('Night Ferry').first()).toBeVisible()
  await input.fill(`${PUBLISHER}/closed/feed.xml`)
  await page.getByRole('button', { name: 'Look up' }).click()
  await expect(page.locator('main').getByText('Quiet Orbit').first()).toBeVisible()
})

test('plays, pauses, and a reload keeps the position', async ({ page }) => {
  await follow(page)
  await page.getByRole('button', { name: 'Play Owning your feed' }).click()
  await expect(mini(page)).toHaveAttribute('data-state', 'playing')
  await page.evaluate(() => window.akroasi.player.seek(42))
  await page.locator('.mini').getByRole('button', { name: 'Pause' }).click()
  await expect(mini(page)).toHaveAttribute('data-state', 'paused')
  await page.reload()
  await expect(mini(page)).toBeVisible()
  await expect.poll(() => position(page)).toBeGreaterThan(40)
  expect(await position(page)).toBeLessThan(46)
})

test('Now Playing: chapters, transcript, speed, sleep timer and the keyboard', async ({ page }) => {
  await follow(page)
  await page.getByRole('button', { name: 'Play Owning your feed' }).click()
  await page.locator('[data-key="mini-open"]').click()
  const now = page.getByRole('dialog', { name: 'Now Playing' })
  await expect(now.getByRole('heading', { name: 'Owning your feed' })).toBeVisible()
  // Chapters
  await now.getByRole('tab', { name: 'Chapters' }).click()
  await now.locator('.chapter-row').nth(3).click()
  await expect.poll(() => position(page)).toBeGreaterThanOrEqual(60)
  await expect(now.locator('.ch-badge')).toHaveText('CH 4')
  // Transcript: tap a line to go there; search
  await now.getByRole('tab', { name: 'Transcript' }).click()
  await now.locator('button.cue').nth(5).click()
  await expect.poll(() => position(page)).toBeLessThan(24)
  expect(await position(page)).toBeGreaterThanOrEqual(19)
  // Speed
  await now.locator('[data-key="now-speed"]').click()
  await page.getByRole('menuitemradio', { name: '1.5×' }).click()
  await expect.poll(() => page.evaluate(() => window.akroasi.player.rate)).toBe(1.5)
  // Sleep timer
  await now.locator('[data-key="now-sleep"]').click()
  await page.getByRole('menuitemradio', { name: '15 minutes' }).click()
  await expect(now.locator('[data-key="now-sleep"]')).toHaveClass(/on/)
  // Keyboard: Space pauses, the arrow skips.
  await now.locator('.ep-title').click()
  await page.keyboard.press('Space')
  await expect(mini(page)).toHaveAttribute('data-state', 'paused')
  const at = await position(page)
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => position(page)).toBeGreaterThan(at + 20)
  await now.getByRole('button', { name: 'Close' }).click()
  await expect(now).toBeHidden()
})

test('favourites, Up Next, a station and a clip', async ({ page }) => {
  await follow(page, 'old-maps')
  await follow(page)
  await page.locator('[data-key="favourite"]').click()
  await expect(page.locator('[data-key="favourite"]')).toHaveAttribute('aria-pressed', 'true')
  await nav(page, '/library')
  await expect(page.getByRole('heading', { name: 'Favourites' })).toBeVisible()
  // Station
  await nav(page, '/stations')
  await page.locator('[data-key^="new-station"]').first().click()
  const sheet = page.getByRole('dialog')
  await sheet.getByLabel('Name').fill('Evenings')
  await sheet.getByText('Old Maps').click()
  await sheet.getByRole('button', { name: 'Save' }).click()
  await expect(page.locator('main').getByText('Evenings').first()).toBeVisible()
  await page.locator('main').getByText('Evenings').first().click()
  await page.getByRole('button', { name: 'Play All' }).click()
  await expect(mini(page)).toHaveAttribute('data-state', 'playing')
  // A clip from Now Playing
  await page.locator('[data-key="mini-open"]').click()
  await page.locator('[data-key="now-clip"]').click()
  await page.getByRole('dialog').last().getByRole('button', { name: 'Save' }).click()
  await page.getByRole('dialog', { name: 'Now Playing' }).getByRole('button', { name: 'Close' }).click()
  await nav(page, '/library/clips')
  await expect(page.locator('main .row').first()).toBeVisible()
})

test('a share link opens the episode and starts at its time', async ({ page }) => {
  await follow(page)
  const link = await page.evaluate(() => { const a = window.akroasi, ep = a.library.episodes('all', 1)[0]; return a.service.episodeLink(ep, 30) })
  expect(link).toMatch(/\/episode\/[\w-]+\.[\w-]+\?t=30$/)
  await page.goto(new URL(link).pathname + new URL(link).search)
  await expect(mini(page)).toBeVisible()
  await expect.poll(() => position(page)).toBeGreaterThanOrEqual(29)
  // Safari may refuse to start sound on a page nobody has touched yet: then one tap plays from the shared time.
  if (await mini(page).getAttribute('data-state') !== 'playing') await mini(page).getByRole('button', { name: 'Play', exact: true }).click()
  await expect(mini(page)).toHaveAttribute('data-state', 'playing')
  expect(await position(page)).toBeGreaterThanOrEqual(29)
})

test('backup round trip and OPML', async ({ page, browser }, info) => {
  await follow(page)
  await follow(page, 'touchline')
  await page.goto('/settings/advanced')
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-key="export-backup"]').click()])
  const file = info.outputPath('backup.json')
  await download.saveAs(file)
  const backup = JSON.parse(readFileSync(file, 'utf8'))
  expect(backup.format).toBe('akroasi-web-backup')
  expect(backup.opml).toContain('Touchline')
  // A fresh browser: import it.
  page = await (await browser.newContext()).newPage()
  seen = await mock(page)
  await page.goto('/settings/import')
  await page.locator('[data-key="import-file"]').setInputFiles(file)
  await expect(page.locator('main').getByText('Imported 2 shows')).toBeVisible({ timeout: 20000 })
  await nav(page, '/library')
  await expect(page.locator('main').getByText('Touchline').first()).toBeVisible()
})

test('the Support link and page say help in Spanish, not supporting creators', async ({ page }) => {
  await page.goto('/support?lang=es')
  await expect(page.getByRole('heading', { level: 1, name: 'Soporte' })).toBeVisible()
  await expect(page.locator('header.site').getByRole('link', { name: 'Soporte' })).toBeVisible()
})

test('site pages open in the first browser language Akroasi speaks, unless ?lang or a saved choice says otherwise', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'languages', { get: () => ['de-DE', 'el-GR', 'fr-FR'] }))
  for (const name of ['about', 'apps', 'support', 'privacy', 'terms', 'licence']) {
    await page.goto('/' + name)
    await expect(page.getByRole('heading', { level: 1, name: pageText(name, 'el').title })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'el')
  }
  await page.goto('/about?lang=it')
  await expect(page.getByRole('heading', { level: 1, name: pageText('about', 'it').title })).toBeVisible()
  await expect(page).toHaveURL(/\/about$/)
  // The choice is kept, like one made in Settings.
  await page.goto('/terms')
  await expect(page.getByRole('heading', { level: 1, name: pageText('terms', 'it').title })).toBeVisible()
  await page.goto('/terms?lang=auto')
  await expect(page.getByRole('heading', { level: 1, name: pageText('terms', 'el').title })).toBeVisible()
})

test('settings: look, language and the privacy page', async ({ page }) => {
  await page.goto('/settings')
  await page.getByLabel('Look').selectOption({ label: 'Light' })
  await expect(page.locator('html')).toHaveAttribute('data-look', 'light')
  await page.getByLabel('Language').selectOption('el')
  await expect(page.locator('html')).toHaveAttribute('lang', 'el')
  await expect(page.getByRole('heading', { level: 1, name: 'Ρυθμίσεις' })).toBeVisible()
  await page.getByLabel('Γλώσσα').selectOption('auto')
  await page.goto('/settings/privacy')
  await expect(page.getByText('Episode audio')).toBeVisible()
})

test('every page of the site renders', async ({ page }) => {
  for (const [path, title] of [['/about', 'About Akroasi'], ['/apps', 'Get Akroasi'], ['/privacy', 'Privacy Policy'], ['/support', 'Support'], ['/terms', 'Terms of Service'], ['/licence', 'Licence'], ['/source', 'Source code'], ['/third-party', 'Credits'], ['/library', 'Library'], ['/stations', 'Stations'], ['/settings', 'Settings'], ['/search', 'Search']]) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.locator('footer')).toContainText('Meltemi Apps Ltd')
  }
  await page.goto('/apps')
  const carplay = page.locator('.platform', { has: page.getByRole('heading', { name: 'CarPlay' }) })
  await expect(carplay).toContainText('Coming with the next iPhone update')
  await expect(carplay.locator('.badge-link')).toHaveCount(0)
  await page.goto('/source')
  await expect(page.locator('main').getByRole('link', { name: 'This website and web player on GitHub' })).toHaveAttribute('href', 'https://github.com/meltemiapps/Akroasi-Web')
  await expect(page.locator('footer').getByRole('link', { name: 'GitHub' })).toBeVisible()
  await page.goto('/license')
  await expect(page).toHaveURL(/\/licence$/)
  await page.goto('/no-such-page')
  await expect(page.getByRole('heading', { level: 1, name: 'This page doesn’t exist' })).toBeVisible()
  if (phone(page)) await expect(page.locator('.tabs')).toBeVisible()
})

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' })
  test('opens without a network, with the library', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Playwright can take only Chromium offline with a service worker answering')
    await follow(page)
    await page.evaluate(() => navigator.serviceWorker.ready)
    await page.reload()
    await page.evaluate(() => navigator.serviceWorker.ready)
    await context.setOffline(true)
    await page.goto('/library')
    await expect(page.locator('main').getByText('Signal Garden').first()).toBeVisible()
    await context.setOffline(false)
  })
})

test('share links carry a link preview made by the Worker', async ({ request }) => {
  const show = await (await request.get('/show/' + b64(feed('island-stories')))).text()
  expect(show).toContain('<title>Island Stories · Akroasi</title>')
  expect(show).toMatch(/property="og:title" content="Island Stories"/)
  const episode = await (await request.get('/episode/' + b64(feed('island-stories')) + '.' + b64('island-stories-1'))).text()
  expect(episode).toMatch(/<title>Sponge divers of the south · Island Stories · Akroasi<\/title>/)
  expect((await request.get('/nothing-here')).status()).toBe(404)
})
