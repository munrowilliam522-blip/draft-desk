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

/** Turns whatever was typed in front matter into a responsive image. */
export function resolvePhoto(value: unknown): Photo | undefined {
  const url = cleanUrl(value)
  if (!url) return undefined
  if (/^https?:/.test(url)) return { src: url }
  const local = url.startsWith('/') ? url : `/images/${url}`
  return localImages()[local] ?? { src: local }
}

/** Finds public/images/<name>.<any extension>, so a photo named after a player needs no front matter. */
export function findPhoto(...names: string[]): Photo | undefined {
  const images = localImages()
  for (const name of names) {
    const key = Object.keys(images).find((k) => k.replace(/\.\w+$/, '').toLowerCase() === `/images/${name}`)
    if (key) return images[key]
  }
  return undefined
}
