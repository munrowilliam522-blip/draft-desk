export const SITE_NAME = 'DraftDesk'

export const POSITION_NAMES: Record<string, string> = {
  QB: 'Quarterbacks',
  RB: 'Running backs',
  WR: 'Wide receivers',
  TE: 'Tight ends',
  OL: 'Offensive line',
  EDGE: 'Edge rushers',
  DL: 'Defensive line',
  LB: 'Linebackers',
  CB: 'Cornerbacks',
  S: 'Safeties',
}

export function gradeLabel(grade: number): string {
  if (grade >= 9.0) return 'Top Pick'
  if (grade >= 8.4) return 'Solid First Round'
  if (grade >= 7.8) return 'First or Second Round'
  if (grade >= 7.0) return 'Day 2 Pick'
  if (grade >= 6.0) return 'Day 3 Pick'
  return 'Undrafted'
}

/** 7 -> "7.0", 6.92 -> "6.92" */
export function formatGrade(grade: number): string {
  return Number.isInteger(grade * 10) ? grade.toFixed(1) : grade.toFixed(2)
}

/** "6-2" -> 6′2″ */
export function formatHeight(height: string): string {
  const [ft, inches] = height.split('-')
  return inches ? `${ft}′${inches}″` : height
}

export function formatDate(date?: string): string | undefined {
  if (!date) return undefined
  const d = new Date(date)
  if (isNaN(d.getTime())) return undefined
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}
