import fs from 'fs'
import path from 'path'
import type { BlogPost, Story } from './types'
import { clean } from './rules.mjs'
import { findPhoto, resolvePhoto } from './images'
import { readMatter, toDateString } from './prospects'
import { excerpt, stripComments } from './report'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'blog')

/** Published posts, newest first. Files starting with "_" and posts marked `draft: true` are skipped. */
export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(CONTENT_DIR)) return []
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => /\.mdx?$/.test(f) && !f.startsWith('_'))
    .map((file) => ({ file, ...readMatter(path.join(CONTENT_DIR, file)) }))
    .filter(({ data }) => data.draft !== true)
    .map(({ file, data, content }) => {
      const slug = file.replace(/\.mdx?$/, '')
      const body = stripComments(content)
      return {
        slug,
        href: `/blog/${slug}`,
        title: clean(data.title) ?? slug,
        date: toDateString(data.date),
        author: clean(data.author),
        excerpt: clean(data.excerpt) ?? excerpt(body) ?? '',
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        body,
        photo: resolvePhoto(data.coverImage) ?? findPhoto(slug),
        photoCaption: clean(data.coverCaption),
      }
    })
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
}

export function getPost(slug: string): BlogPost | undefined {
  return getAllPosts().find((p) => p.slug === slug)
}

export function postToStory(p: BlogPost): Story {
  return { href: p.href, headline: p.title, dek: p.excerpt, byline: p.author, date: p.date, photo: p.photo }
}
