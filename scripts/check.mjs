// `npm run check`: finds mistakes in content and lists what each prospect is still missing.
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { POSITIONS, cleanUrl, normalizeHeight, normalizePosition, profilePhotoNames } from '../lib/rules.mjs'

const errors = []
const gaps = []
const imageFile = (url) => path.join('public', url.startsWith('/') ? url : `images/${url}`)
const hasImage = (names) =>
  fs.existsSync('public/images') && fs.readdirSync('public/images').some((f) => names.includes(f.replace(/\.\w+$/, '').toLowerCase()))

function read(file) {
  try {
    return matter(fs.readFileSync(file, 'utf-8'), {})
  } catch (e) {
    errors.push(`${file}: front matter can't be read. ${e.message.split('\n')[0]}`)
  }
}

function checkImage(file, key, value) {
  const url = cleanUrl(value)
  if (url && !/^https?:/.test(url) && !fs.existsSync(imageFile(url))) {
    errors.push(`${file}: ${key} points to ${imageFile(url)}, which doesn't exist`)
  }
}

const list = (dir) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.mdx?$/.test(f) && !f.startsWith('_')) : []

let total = 0
for (const year of fs.readdirSync('content/prospects').filter((d) => /^\d{4}$/.test(d))) {
  for (const f of list(`content/prospects/${year}`)) {
    total++
    const file = `content/prospects/${year}/${f}`
    const doc = read(file)
    if (!doc) continue
    const { data, content } = doc
    const slug = f.replace(/\.mdx?$/, '')
    if (!data.name) errors.push(`${file}: name is missing`)
    if (!POSITIONS.includes(normalizePosition(data.position))) errors.push(`${file}: unknown position "${data.position ?? ''}"`)
    if (data.grade && !(Number(data.grade) > 0 && Number(data.grade) <= 10)) errors.push(`${file}: grade "${data.grade}" should be between 0 and 10`)
    if (data.height && !normalizeHeight(data.height)) errors.push(`${file}: height "${data.height}" should look like 6-2`)
    checkImage(file, 'imageUrl', data.imageUrl)
    checkImage(file, 'cardImageUrl', data.cardImageUrl)
    const missing = [
      !data.school && 'school', !data.grade && 'grade', !data.height && 'height', !data.weight && 'weight',
      !data.bio && 'bio', !data.stats?.length && 'stats', !content.trim() && 'report',
      !data.imageUrl && !hasImage(profilePhotoNames(String(data.name ?? slug))) && 'headshot',
    ].filter(Boolean)
    if (missing.length) gaps.push(`  ${String(data.name ?? slug).padEnd(26)} ${missing.join(', ')}`)
  }
}
for (const f of list('content/blog')) {
  const file = `content/blog/${f}`
  const doc = read(file)
  if (!doc) continue
  if (!doc.data.title) errors.push(`${file}: title is missing`)
  if (!doc.data.date || isNaN(new Date(doc.data.date))) errors.push(`${file}: date is missing or not a real date`)
  checkImage(file, 'coverImage', doc.data.coverImage)
}

if (gaps.length) console.log(`Still to fill in (${gaps.length} of ${total} prospects):\n${gaps.join('\n')}\n`)
if (errors.length) {
  console.error(`Problems to fix:\n${errors.map((e) => `  ${e}`).join('\n')}`)
  process.exit(1)
}
console.log('No mistakes found.')
