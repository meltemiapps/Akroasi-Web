import { defineConfig, devices } from '@playwright/test'

// Every flow on Chromium, WebKit and Firefox, at phone, tablet and computer sizes. Sound is muted (and the Mac's volume is
// set to zero before a run). The fictional publisher and directory run on this Mac: no real podcast is touched.
const muted = { chromium: { args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] }, firefox: { firefoxUserPrefs: { 'media.volume_scale': '0.0', 'media.autoplay.default': 0 } }, webkit: {} }
const SIZES = { phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, tablet: { viewport: { width: 820, height: 1180 }, hasTouch: true }, desktop: { viewport: { width: 1366, height: 900 } } }
const BASE = { chromium: devices['Desktop Chrome'], firefox: devices['Desktop Firefox'], webkit: devices['Desktop Safari'] }

export default defineConfig({
  testDir: 'tests/e2e', timeout: 45000, reporter: [['line'], ['json', { outputFile: 'test-results/e2e.json' }]], workers: 4, retries: 1,
  use: { baseURL: 'http://localhost:8788', serviceWorkers: 'block', locale: 'en-GB', timezoneId: 'Europe/London', trace: 'retain-on-failure' },
  webServer: [
    { command: 'node tests/e2e/publisher.mjs', url: 'http://127.0.0.1:8790/en/feeds/signal-garden.xml', reuseExistingServer: true, timeout: 20000 },
    { command: 'npm run dev', url: 'http://localhost:8788', reuseExistingServer: true, timeout: 90000 }
  ],
  projects: Object.entries(BASE).flatMap(([browser, device]) => Object.entries(SIZES).map(([size, s]) => ({
    name: `${browser}-${size}`,
    use: { ...device, ...s, isMobile: browser === 'firefox' ? undefined : s.isMobile, deviceScaleFactor: size === 'desktop' ? 1 : 2, launchOptions: muted[browser], browserName: browser }
  })))
})
