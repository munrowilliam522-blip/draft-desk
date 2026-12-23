// Shared by the site and by the scripts in /scripts, so both read content the same way.

export const POSITIONS = ['QB', 'RB', 'WR', 'TE', 'OL', 'EDGE', 'DL', 'LB', 'CB', 'S']

/** @type {Record<string, string>} */
const ALIASES = {
  HB: 'RB', FB: 'RB', OT: 'OL', IOL: 'OL', OG: 'OL', C: 'OL', T: 'OL', G: 'OL',
  DT: 'DL', IDL: 'DL', NT: 'DL', DE: 'EDGE', ED: 'EDGE', OLB: 'EDGE', ILB: 'LB', MLB: 'LB',
  DB: 'CB', FS: 'S', SS: 'S', SAF: 'S',
}

/** "ot" -> "OL". Unknown values come back upper-cased. @param {unknown} value */
export function normalizePosition(value) {
  const p = String(value ?? '').trim().toUpperCase()
  return ALIASES[p] ?? p
}

/** 6-2, 6'2", 6’2 and 6'3.625" all become 6-2 style. @param {unknown} value */
export function normalizeHeight(value) {
  const m = String(value ?? '').match(/(\d)\s*['’\-]\s*(\d{1,2}(?:\.\d+)?)/)
  return m ? `${m[1]}-${m[2]}` : ''
}

/** Turns "", "N/A", "DNP" and friends into undefined, and 33.5" into 33.5. @param {unknown} value */
export function clean(value) {
  const s = String(value ?? '').trim().replace(/^([\d\s./]+)["”]+$/, '$1').trim()
  return /^(|n\/?a|dnp|tbd|-|—)$/i.test(s) ? undefined : s
}

/** @param {string} name */
export function slugify(name) {
  return name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/['’".]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/**
 * File names (without extension) a player's profile picture can have in public/images:
 * "Trey'Dez Green" -> treydezgreen_profile. A quoted nickname can be left out.
 * @param {string} name
 */
export function profilePhotoNames(name) {
  const file = (/** @type {string} */ n) => `${slugify(n).replace(/-/g, '')}_profile`
  return [...new Set([file(name), file(name.replace(/["“][^"”]*["”]/g, ' '))])]
}

/** Undo the "\&" and "&amp;" escapes that come along when copying links out of Sheets. @param {unknown} url */
export function cleanUrl(url) {
  return String(url ?? '').trim().replace(/\\&/g, '&').replace(/&amp;/g, '&')
}
