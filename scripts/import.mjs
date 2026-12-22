// Imports CSV files downloaded from Google Sheets (File > Download > Comma-separated values).
//
//   npm run import -- ~/Downloads/file.csv [more.csv] [--year 2027] [--all] [--force]
//
// A prospect list (columns Name, Position, Image URL) adds new players and fills in blanks.
// A scouting report sheet fills in one player's page. Existing report text is kept unless --force.
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { clean, cleanUrl, normalizeHeight, normalizePosition, slugify } from '../lib/rules.mjs'

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const yearAt = args.indexOf('--year')
const years = fs.readdirSync('content/prospects').filter((d) => /^\d{4}$/.test(d)).sort()
const year = yearAt >= 0 ? args[yearAt + 1] : years.at(-1)
const inputs = args.filter((a, i) => !a.startsWith('--') && (yearAt < 0 || i !== yearAt + 1))
if (!inputs.length || !/^\d{4}$/.test(year ?? '')) {
  console.error('Usage: npm run import -- <file.csv> [more.csv] [--year 2027] [--all] [--force]')
  process.exit(1)
}

function parseCsv(text) {
  const rows = [[]]
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') { rows.at(-1).push(cell.trim()); cell = '' }
    else if (c === '\n') { rows.at(-1).push(cell.trim()); cell = ''; rows.push([]) }
    else if (c !== '\r' && c !== '\uFEFF') cell += c
  }
  rows.at(-1).push(cell.trim())
  return rows
}

const isBlank = (v) => v === undefined || v === null || v === '' || v === 0 || (Array.isArray(v) && !v.length)

/** Adds values to a player's file without overwriting anything already there (unless --force). */
function save(name, fields, body = '') {
  const file = path.join('content/prospects', year, `${slugify(name)}.mdx`)
  const existed = fs.existsSync(file)
  const old = existed
    ? matter(fs.readFileSync(file, 'utf-8'), {})
    : { data: { name, position: '', school: '', draftYear: Number(year), grade: 0 }, content: '' }
  const data = { ...old.data }
  let changed = !existed
  for (const [key, value] of Object.entries(fields)) {
    if (isBlank(value) || (!isBlank(data[key]) && !flag('force'))) continue
    if (JSON.stringify(data[key]) !== JSON.stringify(value)) changed = true
    data[key] = value
  }
  let content = old.content.trim()
  if (body && body !== content) {
    if (!content || flag('force')) { content = body; changed = true }
    else console.log(`  kept the existing report text for ${name} (use --force to replace it)`)
  }
  if (!changed) return 'unchanged'
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, matter.stringify(content ? `\n${content}\n` : '', data, { lineWidth: -1 }))
  console.log(`  ${existed ? 'updated' : 'added'} ${file}`)
  return existed ? 'updated' : 'added'
}

function importList(rows, header) {
  const columns = rows[header].map((c) => c.toLowerCase())
  const col = (re) => columns.findIndex((c) => re.test(c))
  const [name, position, image, school] = [col(/^name|^player/), col(/^pos/), col(/image|photo|headshot/), col(/school|team|college/)]
  let skipped = 0
  for (const row of rows.slice(header + 1)) {
    if (!row[name]) continue
    const slug = slugify(row[name])
    const exists = fs.existsSync(path.join('content/prospects', year, `${slug}.mdx`))
    if (!exists && !row[image] && !flag('all')) { skipped++; continue }
    save(row[name], {
      position: normalizePosition(row[position]),
      school: row[school],
      imageUrl: cleanUrl(row[image]),
    })
  }
  if (skipped) console.log(`  skipped ${skipped} player(s) with no photo yet (add --all to include them)`)
}

const num = (s) => (s === undefined ? undefined : Number(String(s).replace(/,/g, '')))

/** Reads lines like "2,844yds, 19 TD, 9 INT, 62.9%, 182ryds, 4 TD" and "14 G | 834 Rec Yds | 9 TD". */
function parseSeason(season, line, school, position) {
  const s = { season, team: school }
  const parts = line.split(line.includes('|') ? '|' : /,\s+/).map((p) => p.trim())
  let mode = position === 'QB' ? 'passing' : position === 'RB' ? 'rush' : 'receiving'
  for (const part of parts) {
    const m = part.match(/^(-?[\d,.]+)\s*(.*)$/)
    if (!m) continue
    const [value, unit] = [num(m[1]), m[2].toLowerCase()]
    if (unit === 'g') s.gamesPlayed = value
    else if (unit === '%') s.completionPct = value
    else if (unit === 'int') s[mode === 'passing' ? 'interceptions' : 'interceptionsCB'] = value
    else if (/^(ryds|rush yds)$/.test(unit)) { mode = 'rush'; s.rushYards = value }
    else if (unit === 'rec yds') { mode = 'receiving'; s.receivingYards = value }
    else if (unit === 'yds') s[{ passing: 'passingYards', rush: 'rushYards', receiving: 'receivingYards' }[mode]] = value
    else if (/^tds?$/.test(unit)) s[{ passing: 'passingTDs', rush: 'rushTDs', receiving: 'receivingTDs' }[mode]] = value
    else if (unit === 'rec') s.receptions = value
    else if (/^(ypc|ypr)$/.test(unit)) s[mode === 'rush' ? 'yardsPerCarry' : 'yardsPerReception'] = value
    else if (unit === 'avg' && mode === 'rush') s.yardsPerCarry = value
    else if (/^(tkl|tackles?)$/.test(unit)) s.tackles = value
    else if (unit === 'tfl') s.tacklesForLoss = value
    else if (/^sacks?$/.test(unit) && position !== 'QB') s.sacks = value
    else if (unit === 'ff') s.forcedFumbles = value
    else if (unit === 'pd') s.passDeflections = value
    else if (/^fum/.test(unit)) s.fumbles = value
  }
  return Object.keys(s).length > 2 ? s : null
}

const SEASON = /^((redshirt |rs )?(freshman|sophomore|junior|senior)|(first|second|third|fourth|fifth|sixth|seventh)\b.*year.*|(first|last) \w+ years.*|20\d\d.*|total|career)$/i
const TRAIT = /^(?:Trait\s*\d+\s*)?\(?([^()]+?)\)?\s*\(([\d.]+|_*)\s*\/\s*(\d+)\)$/i
const FINAL = /^(final ratings?|round:|grade:|games watched:|best fits:|summary:)/i

function importReport(rows) {
  const at = (r, c) => rows[r]?.[c] ?? ''
  const cells = rows.flatMap((row, r) => row.map((value, c) => ({ value, r, c }))).filter((x) => x.value)
  const labelled = (re) => {
    for (const { value } of cells) {
      const m = value.match(re)
      if (m) return clean(m[1])
    }
  }
  const name = at(0, 0)
  const school = rows[0].slice(1).find((c) => c && !TRAIT.test(c)) ?? ''
  if (!name || /^name$/i.test(name)) throw new Error('this looks like a blank report template')

  const position = normalizePosition(labelled(/^Position:\s*(.+)$/i))
  const traits = cells
    .map(({ value, r, c }) => {
      const m = value.match(TRAIT)
      if (!m || !/\d/.test(m[2])) return null
      let text = ''
      for (let i = r + 1; i < rows.length; i++) {
        const below = at(i, c)
        if (TRAIT.test(below) || FINAL.test(below)) break
        if (below) { text = below; break }
      }
      return { name: m[1].replace(/^PP\b/, 'Pocket Presence'), score: m[2], max: m[3], text, r, c }
    })
    .filter(Boolean)
    .sort((a, b) => a.c - b.c || a.r - b.r)

  const notesAt = cells.find((x) => /^special and hs notes/i.test(x.value))
  const bioCell = notesAt && cells.find((x) => x.c === notesAt.c && x.r > notesAt.r)
  const bio = bioCell && !/^combine$/i.test(bioCell.value) ? bioCell.value : ''

  const stats = []
  const statsAt = cells.find((x) => /^college stats$/i.test(x.value))
  for (const { value, r, c } of cells) {
    if (!statsAt || r <= statsAt.r || c !== statsAt.c || !SEASON.test(value)) continue
    const season = parseSeason(value, at(r, c + 1), school, position)
    if (season) stats.push(season)
  }
  // "First Two Years (TA&M)" names another school, so the unlabelled seasons can't be assumed to be here.
  const transferred = stats.some((s) => /\(.+\)/.test(s.season))
  for (const s of stats) {
    const other = s.season.match(/^(.*?)\s*\((.+)\)$/)
    if (other) [, s.season, s.team] = other
    else if (transferred || /^(total|career)$/i.test(s.season)) s.team = ''
  }
  if (transferred) console.log(`  check: ${name} played at more than one school. Fill in "team" for the seasons left blank.`)

  const gradeText = labelled(/^Grade:\s*(.+)$/i) ?? ''
  const fraction = gradeText.match(/([\d.]+)\s*\/\s*([\d.]+)/)
  const grade = fraction ? Math.round((Number(fraction[1]) / Number(fraction[2])) * 1000) / 100 : Number(gradeText) || 0
  const broad = labelled(/^Broad(?: Jump)?:\s*(.+)$/i)
  const feet = broad?.match(/^(\d+)'\s*([\d.]+)?/)

  const summary = clean(labelled(/^Summary:\s*([\s\S]+)$/i))
  const games = clean(labelled(/^Games Watched:\s*(.+)$/i))
  const body = [
    summary && `## Summary\n\n${summary}`,
    traits.length && `## Trait Ratings\n\n${traits.map((t, i) => `**Trait ${i + 1} — ${t.name} (${t.score}/${t.max})**\n\n${t.text}`.trim()).join('\n\n')}`,
    grade && `## Final Rating\n\n**Grade: ${grade}**${games ? ` | Games Watched: ${games}` : ''}`,
  ].filter(Boolean).join('\n\n')

  const result = save(name, {
    school, position, grade, bio, stats,
    classYear: labelled(/^Year:\s*(.+)$/i),
    age: num(labelled(/^Age:\s*(\d+)/i)),
    height: normalizeHeight(labelled(/(?:^|\|\s*)(?:Height|Ht):\s*([^|]+)/i)),
    weight: num(labelled(/(?:^|\|\s*)(?:Weight|Wt):\s*(\d+)/i)),
    armLength: labelled(/(?:^|\|\s*)Arm:\s*([\d./ ]+)/i),
    handSize: labelled(/Hand:\s*([\d./ ]+)/i),
    fortyTime: labelled(/^40-yd:\s*(.+)$/i),
    bench: labelled(/^Bench:\s*(.+)$/i),
    threeCone: labelled(/^3-Cone:\s*(.+)$/i),
    shuttle: labelled(/^20-yd Shuttle:\s*(.+)$/i) ?? labelled(/\|\s*Shuttle:\s*([\d.]+)/i),
    vertical: labelled(/^Vertical:\s*(.+)$/i),
    broadJump: feet ? String(Number(feet[1]) * 12 + Number(feet[2] ?? 0)) : broad,
  }, body)
  if (result === 'unchanged') console.log(`  ${name}: nothing new`)
  if (!traits.length) console.log(`  note: no scored traits in this sheet yet`)
}

let failed = false
for (const input of inputs) {
  console.log(path.basename(input))
  try {
    const rows = parseCsv(fs.readFileSync(input, 'utf-8'))
    const header = rows.findIndex((r) => r.some((c) => /^(name|player)$/i.test(c)) && r.some((c) => /^pos/i.test(c)))
    if (header >= 0) importList(rows, header)
    else importReport(rows)
  } catch (e) {
    failed = true
    console.error(`  could not import: ${e.message}`)
  }
}
if (failed) process.exit(1)
