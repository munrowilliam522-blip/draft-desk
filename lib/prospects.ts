import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { Prospect, ProspectSummary, Story } from './types'
import { POSITIONS, clean, normalizeHeight, normalizePosition, profilePhotoNames } from './rules.mjs'
import { findPhoto, resolvePhoto } from './images'
import { excerpt, parseReport } from './report'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'prospects')

/** Reads front matter, naming the file if it's malformed so a failed deploy is easy to fix. */
export function readMatter(file: string) {
  try {
    return matter(fs.readFileSync(file, 'utf-8'), {})
  } catch (e) {
    throw new Error(`${path.relative(process.cwd(), file)}: ${(e as Error).message}`)
  }
}

export function toDateString(value: unknown): string | undefined {
  return value instanceof Date ? value.toISOString() : clean(value)
}

function load(year: string, file: string): Prospect {
  const slug = file.replace(/\.mdx?$/, '')
  const { data, content } = readMatter(path.join(CONTENT_DIR, year, file))
  const { body, traits, gamesWatched, summary } = parseReport(content)
  const draftYear = Number(data.draftYear) || Number(year)
  const text = (key: string) => clean(data[key])

  return {
    slug,
    href: `/prospects/${draftYear}/${slug}`,
    name: text('name') ?? slug,
    school: text('school') ?? '',
    position: normalizePosition(data.position),
    draftYear,
    rank: 0,
    positionalRank: 0,
    grade: Number(data.grade) || 0,
    height: normalizeHeight(data.height),
    weight: parseInt(String(data.weight), 10) || 0,
    age: Number(data.age) || undefined,
    hometown: text('hometown'),
    classYear: text('classYear'),
    fortyTime: text('fortyTime'),
    tenYardSplit: text('tenYardSplit'),
    vertical: text('vertical'),
    broadJump: text('broadJump'),
    threeCone: text('threeCone'),
    shuttle: text('shuttle'),
    bench: text('bench'),
    armLength: text('armLength'),
    handSize: text('handSize'),
    wingspan: text('wingspan'),
    bio: text('bio') ?? '',
    headline: text('headline'),
    dek: text('dek') ?? excerpt(summary),
    date: toDateString(data.date),
    author: text('author'),
    stats: Array.isArray(data.stats) ? data.stats : [],
    headshot: resolvePhoto(data.imageUrl) ?? findPhoto(...profilePhotoNames(text('name') ?? slug)),
    photo: resolvePhoto(data.cardImageUrl) ?? findPhoto(`${slug}-2`, `${slug}-action`),
    photoCaption: text('photoCaption'),
    hasReport: Boolean(body || traits.length),
    body,
    traits,
    gamesWatched,
  }
}

const byGradeThenName = (a: Prospect, b: Prospect) => b.grade - a.grade || a.name.localeCompare(b.name)

let cache: Prospect[] | undefined

export function getAllProspects(): Prospect[] {
  if (cache && process.env.NODE_ENV === 'production') return cache
  const years = fs.existsSync(CONTENT_DIR)
    ? fs.readdirSync(CONTENT_DIR).filter((d) => /^\d{4}$/.test(d))
    : []
  const all = years.flatMap((year) =>
    fs
      .readdirSync(path.join(CONTENT_DIR, year))
      .filter((f) => /\.mdx?$/.test(f) && !f.startsWith('_'))
      .map((f) => load(year, f))
  )
  all.sort((a, b) => b.draftYear - a.draftYear || byGradeThenName(a, b))

  // Only graded players are ranked. Everyone else is on the board without a number.
  const counts = new Map<string, number>()
  const next = (key: string) => {
    counts.set(key, (counts.get(key) ?? 0) + 1)
    return counts.get(key)!
  }
  for (const p of all) {
    if (!p.grade) continue
    p.rank = next(`${p.draftYear}`)
    p.positionalRank = next(`${p.draftYear}-${p.position}`)
  }
  return (cache = all)
}

export function getAvailableYears(): number[] {
  return [...new Set(getAllProspects().map((p) => p.draftYear))]
}

export function getCurrentYear(): number {
  return getAvailableYears()[0]
}

export function getProspectsByYear(year: number): Prospect[] {
  return getAllProspects().filter((p) => p.draftYear === year)
}

export function getProspect(year: string, slug: string): Prospect | undefined {
  return getProspectsByYear(Number(year)).find((p) => p.slug === slug)
}

/** Prospects in the usual depth-chart order, skipping empty positions. */
export function groupByPosition<T extends { position: string }>(prospects: T[]): Array<[string, T[]]> {
  const known: string[] = POSITIONS
  const extra = [...new Set(prospects.map((p) => p.position))].filter((p) => !known.includes(p))
  return [...known, ...extra]
    .map((pos): [string, T[]] => [pos, prospects.filter((p) => p.position === pos)])
    .filter(([, group]) => group.length > 0)
}

/** Drops report text and stats so lists stay small in the browser. */
export function summarize(p: Prospect): ProspectSummary {
  const { slug, href, name, school, position, draftYear, rank, positionalRank, grade } = p
  const { height, weight, fortyTime, hasReport, headshot } = p
  return {
    slug, href, name, school, position, draftYear, rank, positionalRank, grade,
    height, weight, fortyTime, hasReport, headshot,
  }
}

export function reportToStory(p: Prospect): Story {
  return {
    href: p.href,
    headline: p.headline ?? `${[p.name, p.position, p.school].filter(Boolean).join(', ')}`,
    dek: p.dek ?? (p.bio || undefined),
    byline: p.author,
    date: p.date,
    photo: p.photo,
    headshot: p.headshot,
  }
}
