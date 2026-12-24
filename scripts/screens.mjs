// Screenshots of every player screen, the same set as the Apple app's (PodcastApp/build/screens/iphone-l10n-en-NN-*.png),
// with the fictional publisher and its long, silent episodes. Needs `npm run dev` and the publisher (tests/e2e/publisher.mjs)
// running. Writes qa/screens/<size>/NN-name.png, and the four pictures for the About page to assets/screens/*.webp.
//   node scripts/screens.mjs [phone|desktop|both] [--light]
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { mock, SITE, PUBLISHER } from '../tests/e2e/mock.mjs'

const root = path.resolve(import.meta.dirname, '..'), arg = process.argv[2] || 'both', light = process.argv.includes('--light')
const long = path.join(root, '.cache/long.mp3')
if (!fs.existsSync(long)) { fs.mkdirSync(path.dirname(long), { recursive: true }); execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=8000:cl=mono', '-t', '3154', '-b:a', '8k', long]) }
const SIZES = { phone: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 } }
const FOLLOW = ['signal-garden', 'open-source-hour', 'island-stories', 'old-maps', 'quiet-orbit', 'salt-and-thyme', 'morning-dispatch', 'night-ferry']
const feed = (id) => `${PUBLISHER}/en/feeds-long/${id}.xml`

const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
const problems = []
for (const size of arg === 'both' ? ['phone', 'desktop'] : [arg]) {
  const dir = path.join(root, 'qa/screens', size + (light ? '-light' : ''))
  fs.mkdirSync(dir, { recursive: true })
  const context = await browser.newContext({ ...SIZES[size], locale: 'en-GB', timezoneId: 'Europe/London', serviceWorkers: 'block', colorScheme: light ? 'light' : 'dark' })
  const page = await context.newPage()
  const { errors } = await mock(page, { long: true })
  const shot = async (name, settle = 700) => { await page.waitForTimeout(settle); await page.screenshot({ path: path.join(dir, name + '.png') }) }
  const go = async (p) => { await page.evaluate((x) => window.akroasi.go(x), p); await page.waitForTimeout(400) }

  await page.goto(SITE + '/')
  await page.waitForFunction(() => window.akroasi && window.akroasi.service && window.akroasi.library)
  await page.evaluate(() => localStorage.setItem('akroasi:welcomed', '1'))
  if (light) await page.evaluate(() => window.akroasi.settings.set('skin', 'light'))
  // A library like the Apple app's sample: eight shows, two favourites, one in progress, a queue, a station and a clip.
  await page.evaluate(async ({ urls }) => {
    const a = window.akroasi
    for (const u of urls) a.service.follow(await a.service.openFeed(u))
    const shows = a.library.allShows()
    a.library.updateShow(shows[0], { favourite: true }); a.library.updateShow(shows[2], { favourite: true })
    const eps = a.library.episodes('all', 40)
    a.library.savePosition(eps[3], 840, eps[3].duration || 2400)
    a.library.setPlayed(eps[6], true)
    a.library.enqueue(eps[1]); a.library.enqueue(eps[4]); a.library.enqueue(eps[8])
    a.library.saveStation({ id: 'st1', name: 'Morning walk', feedURLs: shows.slice(0, 3).map((s) => s.feedURL), showFeedURLs: shows.slice(0, 3).map((s) => s.feedURL), includePlayed: false, favourite: true })
    a.library.addClip({ id: 'c1', title: 'What a feed really is', feedURL: shows[0].feedURL, episodeKey: shows[0].episodes[0].key, start: 410, duration: 30, created: Date.now() })
  }, { urls: FOLLOW.map(feed) })
  await page.goto(SITE + '/')
  await shot('01-listen-now', 1500)
  await go('/library'); await shot('02-library-podcasts')
  await go('/library/episodes'); await shot('03-library-episodes')
  await go('/library/clips'); await shot('04-library-clips')
  await go('/show/' + Buffer.from(feed('signal-garden')).toString('base64url')); await shot('06-show', 1200)
  await page.mouse.wheel(0, 700); await shot('07-show-episodes')
  await page.getByRole('button', { name: 'Play Owning your feed' }).click()
  await page.waitForTimeout(800)
  await page.evaluate(() => window.akroasi.player.seek(1004))
  await page.locator('[data-key="mini-play"]').click()
  await page.locator('[data-key="mini-open"]').click()
  const now = page.getByRole('dialog', { name: 'Now Playing' })
  await now.getByRole('tab', { name: 'Chapters' }).click(); await shot('08-now-playing-chapters', 1000)
  await now.getByRole('tab', { name: 'Transcript' }).click(); await shot('09-now-playing-transcript', 1200)
  await now.getByRole('tab', { name: 'People' }).click(); await shot('10-now-playing-people')
  await now.getByRole('tab', { name: 'Value' }).click(); await shot('11-now-playing-value')
  await now.locator('[data-key="now-boost"]').click(); await shot('12-boost')
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
  await now.getByRole('tab', { name: 'Transcript' }).click(); await page.waitForTimeout(800)
  if (size === 'phone' && !light) {
    // The About page's pictures, from the phone.
    const out = path.join(root, 'assets/screens'); fs.mkdirSync(out, { recursive: true })
    const save = async (name) => sharp(await page.screenshot()).resize(390 * 2).webp({ quality: 82 }).toFile(path.join(out, name + '.webp'))
    await now.getByRole('tab', { name: 'Chapters' }).click(); await page.waitForTimeout(600); await page.evaluate(() => document.querySelector('.now-body').scrollTo(0, 0)); await save('now')
    await now.getByRole('tab', { name: 'Transcript' }).click(); await page.waitForTimeout(900); await save('transcript')
    await now.getByRole('button', { name: 'Close' }).click(); await page.waitForTimeout(400)
    await go('/'); await page.waitForTimeout(1000); await save('listen')
    await go('/show/' + Buffer.from(feed('island-stories')).toString('base64url')); await page.waitForTimeout(1200); await save('show')
  } else await now.getByRole('button', { name: 'Close' }).click()
  await page.locator('[data-key="mini-play"]').click()
  await go('/stations'); await shot('13-stations')
  await go('/search'); await shot('14-search', 1200)
  await page.getByRole('searchbox').fill('stories'); await shot('15-search-results', 1500)
  await go('/settings'); await shot('16-settings')
  await page.mouse.wheel(0, 900); await shot('17-settings-2')
  await go('/settings/playback'); await shot('18-settings-playback')
  await go('/settings/privacy'); await shot('19-settings-privacy')
  await go('/privacy'); await shot('20-privacy-policy')
  for (const p of ['/about', '/apps', '/support']) { await go(p); await shot('site' + p.replace('/', '-')) }
  problems.push(...errors.map((e) => `${size}: ${e}`))
  await context.close()
}
await browser.close()
if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1 } else console.log('screens done')
