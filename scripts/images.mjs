// Makes small WebP copies of everything in public/images and records them in .cache/images.json.
// Runs automatically before `npm run dev` and `npm run build`.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import sharp from 'sharp'

const SRC = 'public/images'
const OUT = 'public/_img'
const MANIFEST = '.cache/images.json'
const WIDTHS = [160, 320, 640, 960, 1280, 1920]

fs.mkdirSync(OUT, { recursive: true })
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true })

const files = fs.existsSync(SRC)
  ? fs.readdirSync(SRC, { recursive: true }).map(String).filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f))
  : []
const manifest = {}
const keep = new Set()

for (const file of files) {
  const input = fs.readFileSync(path.join(SRC, file))
  const hash = crypto.createHash('sha1').update(input).digest('hex').slice(0, 10)
  const name = file.replace(/\.\w+$/, '').replace(/[^\w-]+/g, '-')
  try {
    const { width: w, height: h, orientation = 1 } = await sharp(input).metadata()
    const [width, height] = orientation >= 5 ? [h, w] : [w, h]
    const largest = Math.min(width, WIDTHS.at(-1))
    const widths = [...WIDTHS.filter((x) => x < largest), largest]
    const variants = await Promise.all(
      widths.map(async (x) => {
        const out = `${name}-${hash}-${x}.webp`
        keep.add(out)
        const dest = path.join(OUT, out)
        if (!fs.existsSync(dest)) {
          await sharp(input).rotate().resize({ width: x }).webp({ quality: 78 }).toFile(dest)
        }
        return [`/_img/${out}`, x]
      })
    )
    const blur = await sharp(input).rotate().resize({ width: 16 }).webp({ quality: 40 }).toBuffer()
    manifest[`/images/${file.split(path.sep).join('/')}`] = {
      src: (variants.find(([, x]) => x >= 640) ?? variants.at(-1))[0],
      srcSet: variants.map(([url, x]) => `${url} ${x}w`).join(', '),
      width,
      height,
      blur: `data:image/webp;base64,${blur.toString('base64')}`,
    }
  } catch (e) {
    console.warn(`images: skipped ${file} (${e.message}). The original will be used.`)
  }
}

for (const f of fs.readdirSync(OUT)) if (!keep.has(f)) fs.rmSync(path.join(OUT, f))
fs.writeFileSync(MANIFEST, JSON.stringify(manifest))
console.log(`images: ${files.length} source photo(s), ${keep.size} web-sized copies`)
