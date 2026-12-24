// Builds the site into dist/site, or with "test" into dist/test (source maps, no service worker, local publishers allowed).
import { build } from 'esbuild'
import sharp from 'sharp'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PAGES, pageText, companyLine } from '../src/core/pages.js'

const root = fileURLToPath(new URL('..', import.meta.url)), test = process.argv[2] === 'test', out = join(root, 'dist', test ? 'test' : 'site')
const at = (...p) => join(root, ...p), write = (name, text) => writeFileSync(join(out, name), text)
rmSync(out, { recursive: true, force: true })
mkdirSync(join(out, 'icons'), { recursive: true })

const result = await build({
  entryPoints: [at('src/main.js')], bundle: true, splitting: true, format: 'esm', minify: !test, sourcemap: test, metafile: true, outdir: join(out, 'assets'), entryNames: '[name]-[hash]', chunkNames: '[name]-[hash]',
  target: ['chrome111', 'safari16.4', 'firefox114'], define: { __TEST__: String(test) }, legalComments: 'none', treeShaking: true, loader: { '.css': 'css' }
})
const outputs = Object.keys(result.metafile.outputs).map((f) => '/assets/' + f.split('/assets/')[1])
const js = outputs.find((f) => /\/main-[^/]+\.js$/.test(f)), css = outputs.find((f) => f.endsWith('.css'))

// Icons from the iOS 1.1 app icon.
const icon = sharp(at('assets/icon-1024.png'))
for (const size of [32, 192, 512]) await icon.clone().resize(size).png({ compressionLevel: 9 }).toFile(join(out, 'icons', `icon-${size}.png`))
await icon.clone().resize(180).flatten({ background: '#1A2D3C' }).png().toFile(join(out, 'icons/apple-touch-icon.png'))
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#1A2D3C' } }).composite([{ input: await icon.clone().resize(360).png().toBuffer(), left: 76, top: 76 }]).png().toFile(join(out, 'icons/maskable-512.png'))
const card = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A2D3C"/><stop offset="1" stop-color="#0F1A24"/></linearGradient><radialGradient id="r" cx="0.2" cy="0" r="0.9"><stop offset="0" stop-color="#2E5A6A"/><stop offset="1" stop-color="#2E5A6A" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="630" fill="url(#g)"/><rect width="1200" height="630" fill="url(#r)"/><text x="470" y="300" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="96" font-weight="700" fill="#FFFFFF">Akroasi</text><text x="474" y="372" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="38" fill="#A6B7C3">Open, private Podcasting 2.0</text><text x="474" y="424" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="30" fill="#5CC8C8">akroasi.online</text></svg>`
await sharp(Buffer.from(card)).composite([{ input: await icon.clone().resize(300).png().toBuffer(), left: 120, top: 165 }]).png().toFile(join(out, 'icons/share.png'))
cpSync(at('assets/badges'), join(out, 'badges'), { recursive: true })
if (existsSync(at('assets/screens'))) cpSync(at('assets/screens'), join(out, 'screens'), { recursive: true })

const SITE = 'https://akroasi.online', template = readFileSync(at('src/index.html'), 'utf8')
const attribute = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const page = (o) => template.replace(/{{(\w+)}}/g, (m, k) => ({
  js, css, lang: 'en-GB', company: companyLine('en'), title: attribute(o.title), description: attribute(o.description), content: o.content, url: SITE + (o.path || '/'),
  canonical: `<link rel="canonical" href="${SITE}${o.path || '/'}">`
}[k]))
const DESCRIPTION = 'Listen to any podcast in your browser. Search the Podcast Index and Apple\'s directory, follow shows, read along with transcripts and jump between chapters. Free and open source, with no account, ads or tracking.'
write('index.html', page({ title: 'Akroasi: Podcast Player', description: DESCRIPTION, content: '<article class="narrow"><h1>Akroasi</h1><p class="lead">Open, private Podcasting 2.0: a free podcast player in your browser, with no account, no ads and no tracking.</p><p><a href="/about">About Akroasi</a> · <a href="/apps">Get the apps</a></p></article>' }))
for (const name of PAGES) {
  const p = pageText(name, 'en')
  write(name + '.html', page({ title: `${p.title} · Akroasi`, description: p.description, path: '/' + name, content: `<article class="narrow"><h1>${p.title}</h1><div class="prose">${p.html}</div></article>` }))
}

write('manifest.webmanifest', JSON.stringify({
  id: '/', name: 'Akroasi', short_name: 'Akroasi', description: 'Open, private Podcasting 2.0', start_url: '/', scope: '/', display: 'standalone', background_color: '#0F1A24', theme_color: '#1A2D3C', categories: ['entertainment', 'music', 'news'], lang: 'en-GB',
  icons: [...[192, 512].map((n) => ({ src: `/icons/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any' })), { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
  related_applications: [{ platform: 'itunes', url: 'https://apps.apple.com/app/akroasi-podcast-player/id6843207599' }],
  shortcuts: [['Search', '/search'], ['Library', '/library'], ['Now Playing', '/now']].map(([name, url]) => ({ name, url, icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] }))
}))
write('robots.txt', `User-agent: *\nDisallow: /api/\nDisallow: /settings\nDisallow: /search\n\nSitemap: ${SITE}/sitemap.xml\n`)
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...PAGES.map((p) => '/' + p)].map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`)
mkdirSync(join(out, '.well-known'))
write('.well-known/security.txt', `Contact: mailto:support@meltemiapps.co.uk\nExpires: 2027-12-01T00:00:00Z\nPreferred-Languages: en, el, es, it, fr\nCanonical: ${SITE}/.well-known/security.txt\n`)
// Test builds also allow the local fictional publisher (http://localhost).
const local = test ? ' http://localhost:* http://127.0.0.1:*' : ''
write('_headers', `/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' https: data: blob:${local}; media-src 'self' https: blob:${local}; connect-src 'self' https:${local}; font-src 'self'; manifest-src 'self'; worker-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; upgrade-insecure-requests
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  Permissions-Policy: autoplay=(self), camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: credentialless
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/icons/*
  Cache-Control: public, max-age=86400
/badges/*
  Cache-Control: public, max-age=604800
/screens/*
  Cache-Control: public, max-age=86400
/sw.js
  Cache-Control: no-cache
`.replace(test ? '; upgrade-insecure-requests' : '\u0000', ''))

const kept = ['/', '/manifest.webmanifest', '/icons/icon-32.png', '/icons/icon-192.png', '/icons/icon-512.png', ...PAGES.map((p) => '/' + p), ...outputs.filter((f) => !f.endsWith('.map'))]
const stamp = createHash('sha256').update(kept.join() + readFileSync(join(out, 'index.html')) + readFileSync(at('src/sw.js'))).digest('hex').slice(0, 12)
await build({ entryPoints: [at('src/sw.js')], minify: true, outfile: join(out, 'sw.js'), define: { __FILES__: JSON.stringify(kept), __BUILD__: JSON.stringify(stamp) } })

cpSync(at('LICENSE'), join(out, 'license.txt'))
cpSync(at('APPSTORE-EXCEPTION.md'), join(out, 'appstore-exception.txt'))
if (existsSync(at('THIRD-PARTY.md'))) cpSync(at('THIRD-PARTY.md'), join(out, 'third-party.txt'))
if (!test) {
  // The GPL asks for the source beside the program. The keys folder is never in it.
  mkdirSync(join(out, 'source'))
  const files = ['LICENSE', 'APPSTORE-EXCEPTION.md', 'README.md', 'DECISIONS.md', 'PARITY.md', 'THIRD-PARTY.md', 'package.json', 'package-lock.json', 'eslint.config.js', 'playwright.config.js', 'vitest.config.js', 'wrangler.jsonc', 'wrangler.www.jsonc', 'assets', 'scripts', 'src', 'tests', 'worker'].filter((f) => existsSync(at(f)))
  execFileSync('zip', ['-qrX', join(out, 'source/akroasi-web.zip'), ...files, '-x', '*.DS_Store', '*/._*', 'keys/*'], { cwd: root })
}
for (const f of readdirSync(join(out, 'assets'))) if (f.endsWith('.js') || f.endsWith('.css')) console.log(f, Math.round(readFileSync(join(out, 'assets', f)).length / 1024) + ' KB')
