import type { Trait } from './types'

const TRAIT = /^\*\*(?:Trait\s*\d+\s*[—–:-]\s*)?(.+?)\s*\((\d+(?:\.\d+)?)\s*\/\s*(\d+)\)\*\*\s*$/

/** HTML comments are fine in Markdown but crash MDX. */
export function stripComments(source: string): string {
  return source.replace(/<!--[\s\S]*?-->/g, '').trim()
}

function parseTraits(section: string): Trait[] | null {
  const traits: Trait[] = []
  for (const line of section.split('\n')) {
    const m = line.trim().match(TRAIT)
    if (m) traits.push({ name: m[1], score: Number(m[2]), max: Number(m[3]), text: '' })
    else if (traits.length) traits[traits.length - 1].text += line + '\n'
    else if (line.trim()) return null // Not the usual layout: leave the section as written.
  }
  traits.forEach((t) => (t.text = t.text.trim()))
  return traits.length ? traits : null
}

/**
 * Pulls the trait scores and games watched out of a report so they can be laid out as a scorecard.
 * Sections that don't match the expected format stay in the body untouched.
 */
export function parseReport(source: string) {
  const sections = stripComments(source).split(/^(?=##\s)/m)
  const body: string[] = []
  let traits: Trait[] = []
  let gamesWatched: string | undefined
  let summary: string | undefined

  for (const section of sections) {
    const [, heading = '', text = ''] = section.match(/^##\s+(.+)\n?([\s\S]*)$/) ?? []
    const title = heading.trim().toLowerCase()
    if (/^trait/.test(title)) {
      const parsed = parseTraits(text)
      if (parsed) {
        traits = parsed
        continue
      }
    }
    if (/^final rating/.test(title)) {
      const m = text.trim().match(/^\*\*Grade:[^*]*\*\*(?:\s*\|\s*Games Watched:\s*(.+))?$/)
      if (m) {
        gamesWatched = m[1]?.trim()
        continue
      }
    }
    if (/^(summary|overview)$/.test(title)) {
      summary ??= text.trim()
      // The summary opens the story, so it needs no heading of its own.
      body.unshift(text.trim())
      continue
    }
    if (section.trim()) body.push(section.trim())
  }
  return { body: body.join('\n\n'), traits, gamesWatched, summary }
}

/** The opening sentences of a passage, up to roughly `max` characters. */
export function excerpt(text = '', max = 170): string | undefined {
  const plain = text.split(/\n\s*\n/)[0].replace(/[*_`#>]|\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim()
  if (!plain) return undefined
  let out = ''
  for (const sentence of plain.match(/[^.!?]+[.!?]*(\s|$)|.+/g) ?? []) {
    if (out && out.length + sentence.trim().length > max) break
    out += sentence
  }
  return out.trim()
}
