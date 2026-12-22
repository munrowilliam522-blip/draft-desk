import fs from 'fs'
import path from 'path'
import type { Photo } from './types'
import { cleanUrl } from './rules.mjs'

// Written by scripts/images.mjs before every dev start and build.
const MANIFEST = path.join(process.cwd(), '.cache', 'images.json')
let manifest: Record<string, Photo> | undefined

function localImages(): Record<string, Photo> {
  if (!manifest || process.env.NODE_ENV === 'development') {
    manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf-8')) : {}
  }
  return manifest!
}

// ESPN resizes its own headshots on request, so phones never download the full file.
const ESPN_WIDTHS = [96, 160, 320, 480, 600]
const ESPN_RATIO = 436 / 600

function espnPhoto(url: string): Photo | undefined {
  const file = url.match(/espncdn\.com\/.*?(\/i\/headshots\/[^?&]+\.png)/)?.[1]
  if (!file) return undefined
  const at = (w: number) =>
    `https://a.espncdn.com/combiner/i?img=${file}&w=${w}&h=${Math.round(w * ESPN_RATIO)}`
  return {
    src: at(320),
    srcSet: ESPN_WIDTHS.map((w) => `${at(w)} ${w}w`).join(', '),
    width: 600,
    height: 436,
  }
}

/** Turns whatever was typed in front matter into a responsive image. */
export function resolvePhoto(value: unknown): Photo | undefined {
  const url = cleanUrl(value)
  if (!url) return undefined
  if (/^https?:/.test(url)) return espnPhoto(url) ?? { src: url }
  const local = url.startsWith('/') ? url : `/images/${url}`
  return localImages()[local] ?? { src: local }
}

/** Finds public/images/<name>.<any extension>, so a photo named after a player needs no front matter. */
export function findPhoto(...names: string[]): Photo | undefined {
  const images = localImages()
  for (const name of names) {
    const key = Object.keys(images).find((k) => k.replace(/\.\w+$/, '') === `/images/${name}`)
    if (key) return images[key]
  }
  return undefined
}
