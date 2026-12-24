// Puts each web screen beside the Apple app's (PodcastApp/build/screens, iPhone, English) in qa/compare.
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
const root = path.resolve(import.meta.dirname, '..'), ios = path.resolve(root, '../PodcastApp/build/screens'), web = path.join(root, 'qa/screens/phone')
const H = 1400
for (const f of fs.readdirSync(web).filter((x) => /^\d\d-/.test(x))) {
  const a = path.join(ios, 'iphone-l10n-en-' + f.replace('20-privacy-policy', '20-settings-privacy-policy'))
  if (!fs.existsSync(a)) continue
  const [l, r] = await Promise.all([a, path.join(web, f)].map((p) => sharp(p).resize({ height: H }).png().toBuffer({ resolveWithObject: true })))
  await sharp({ create: { width: l.info.width + r.info.width + 40, height: H, channels: 3, background: '#000' } }).composite([{ input: l.data, left: 0, top: 0 }, { input: r.data, left: l.info.width + 40, top: 0 }]).jpeg({ quality: 70 }).toFile(path.join(root, 'qa/compare', f.replace('.png', '.jpg')))
}
console.log(fs.readdirSync(path.join(root, 'qa/compare')).join(' '))
