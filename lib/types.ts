export interface ProspectStat {
  season: string
  team: string
  [stat: string]: string | number | undefined
}

/** Everything an <img> needs, worked out at build time. */
export interface Photo {
  src: string
  srcSet?: string
  width?: number
  height?: number
  blur?: string
}

export interface Trait {
  name: string
  score: number
  max: number
  text: string
}

/** The light version of a prospect used in lists, safe to send to the browser. */
export interface ProspectSummary {
  slug: string
  href: string
  name: string
  school: string
  position: string
  draftYear: number
  /** 0 until the player has a grade. */
  rank: number
  positionalRank: number
  grade: number
  height: string
  weight: number
  fortyTime?: string
  hasReport: boolean
  headshot?: Photo
}

export interface Prospect extends ProspectSummary {
  hometown?: string
  age?: number
  classYear?: string
  tenYardSplit?: string
  vertical?: string
  broadJump?: string
  threeCone?: string
  shuttle?: string
  bench?: string
  armLength?: string
  handSize?: string
  wingspan?: string
  bio: string
  headline?: string
  dek?: string
  date?: string
  author?: string
  stats: ProspectStat[]
  photo?: Photo
  photoCaption?: string
  /** Report text, minus the trait and final-rating sections that are laid out separately. */
  body: string
  traits: Trait[]
  gamesWatched?: string
}

export interface BlogPost {
  slug: string
  href: string
  title: string
  date?: string
  author?: string
  excerpt: string
  tags: string[]
  body: string
  photo?: Photo
  photoCaption?: string
}

/** A post or a scouting report, as it appears on the front page. */
export interface Story {
  href: string
  headline: string
  dek?: string
  byline?: string
  date?: string
  photo?: Photo
  headshot?: Photo
}
