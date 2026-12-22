import type { Prospect } from '@/lib/types'

const percent = (v: number | string) => (typeof v === 'number' ? `${v.toFixed(1)}%` : v)

interface Column {
  key: string
  label: string
  format?: (val: number | string) => string
}

const QB_COLUMNS: Column[] = [
  { key: 'season', label: 'Season' },
  { key: 'team', label: 'Team' },
  { key: 'gamesPlayed', label: 'Games' },
  { key: 'completions', label: 'Comp.' },
  { key: 'attempts', label: 'Att.' },
  { key: 'completionPct', label: 'Pct.', format: percent },
  { key: 'passingYards', label: 'Yards' },
  { key: 'passingTDs', label: 'TD' },
  { key: 'interceptions', label: 'INT' },
  { key: 'qbRating', label: 'Rating' },
  { key: 'rushAttempts', label: 'Rush att.' },
  { key: 'rushYards', label: 'Rush yards' },
  { key: 'rushTDs', label: 'Rush TD' },
]

const RB_COLUMNS: Column[] = [
  { key: 'season', label: 'Season' },
  { key: 'team', label: 'Team' },
  { key: 'gamesPlayed', label: 'Games' },
  { key: 'rushAttempts', label: 'Att.' },
  { key: 'rushYards', label: 'Yards' },
  { key: 'yardsPerCarry', label: 'Yds/carry' },
  { key: 'rushTDs', label: 'TD' },
  { key: 'receptions', label: 'Rec.' },
  { key: 'receivingYards', label: 'Rec. yards' },
  { key: 'receivingTDs', label: 'Rec. TD' },
  { key: 'fumbles', label: 'Fumbles' },
]

const WR_TE_COLUMNS: Column[] = [
  { key: 'season', label: 'Season' },
  { key: 'team', label: 'Team' },
  { key: 'gamesPlayed', label: 'Games' },
  { key: 'targets', label: 'Targets' },
  { key: 'receptions', label: 'Rec.' },
  { key: 'receivingYards', label: 'Yards' },
  { key: 'yardsPerReception', label: 'Yds/rec.' },
  { key: 'receivingTDs', label: 'TD' },
  { key: 'yardsAfterCatch', label: 'YAC' },
]

const EDGE_DL_COLUMNS: Column[] = [
  { key: 'season', label: 'Season' },
  { key: 'team', label: 'Team' },
  { key: 'gamesPlayed', label: 'Games' },
  { key: 'tackles', label: 'Tackles' },
  { key: 'soloTackles', label: 'Solo' },
  { key: 'tacklesForLoss', label: 'TFL' },
  { key: 'sacks', label: 'Sacks' },
  { key: 'qbPressures', label: 'Pressures' },
  { key: 'forcedFumbles', label: 'FF' },
  { key: 'passDeflections', label: 'PD' },
]

const LB_COLUMNS: Column[] = [
  { key: 'season', label: 'Season' },
  { key: 'team', label: 'Team' },
  { key: 'gamesPlayed', label: 'Games' },
  { key: 'tackles', label: 'Tackles' },
  { key: 'soloTackles', label: 'Solo' },
  { key: 'tacklesForLoss', label: 'TFL' },
  { key: 'sacks', label: 'Sacks' },
  { key: 'interceptionsCB', label: 'INT' },
  { key: 'passDeflections', label: 'PD' },
]

const DB_COLUMNS: Column[] = [
  { key: 'season', label: 'Season' },
  { key: 'team', label: 'Team' },
  { key: 'gamesPlayed', label: 'Games' },
  { key: 'tackles', label: 'Tackles' },
  { key: 'interceptionsCB', label: 'INT' },
  { key: 'passDeflections', label: 'PD' },
  { key: 'targets_allowed', label: 'Targets allowed' },
  { key: 'forcedFumbles', label: 'FF' },
]

const OL_COLUMNS: Column[] = [
  { key: 'season', label: 'Season' },
  { key: 'team', label: 'Team' },
  { key: 'gamesPlayed', label: 'Games' },
  { key: 'snapsPlayed', label: 'Snaps' },
  { key: 'allowedSacks', label: 'Sacks allowed' },
  { key: 'allowedPressures', label: 'Pressures allowed' },
  { key: 'pressureRate', label: 'Pressure rate', format: percent },
  { key: 'penaltiesCommitted', label: 'Penalties' },
]

function getColumns(position: string): Column[] {
  switch (position) {
    case 'QB': return QB_COLUMNS
    case 'RB': return RB_COLUMNS
    case 'WR':
    case 'TE': return WR_TE_COLUMNS
    case 'EDGE':
    case 'DL': return EDGE_DL_COLUMNS
    case 'LB': return LB_COLUMNS
    case 'CB':
    case 'S': return DB_COLUMNS
    case 'OL': return OL_COLUMNS
    default: return []
  }
}

const isText = (key: string) => key === 'season' || key === 'team'

interface Props {
  prospect: Prospect
}

export default function StatsTable({ prospect }: Props) {
  const { stats, position } = prospect
  if (!stats || stats.length === 0) return null

  const allColumns = getColumns(position)
  const activeColumns = allColumns.filter((col) =>
    stats.some((s) => s[col.key] !== undefined && s[col.key] !== null)
  )

  return (
    <section>
      <h2 className="section-head">College statistics</h2>
      <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label="College statistics">
        <table className="w-full border-collapse text-[15px]">
          <thead className="border-b border-ink text-[13px] text-soft">
            <tr>
              {activeColumns.map((col) => (
                <th key={col.key} className={`whitespace-nowrap py-2 pr-5 font-medium ${isText(col.key) ? 'text-left' : 'text-right'}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.map((row, i) => (
              <tr key={i} className={`border-b border-rule ${/^(career|total)$/i.test(row.season) ? 'font-bold' : ''}`}>
                {activeColumns.map((col) => {
                  const value = row[col.key]
                  return (
                    <td key={col.key} className={`whitespace-nowrap py-2.5 pr-5 tabular-nums ${isText(col.key) ? 'text-left' : 'text-right'}`}>
                      {value === undefined || value === null || value === '—'
                        ? ''
                        : col.format
                        ? col.format(value)
                        : typeof value === 'number'
                        ? value.toLocaleString('en-US')
                        : value}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
