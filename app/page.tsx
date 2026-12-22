import Link from 'next/link'
import Headshot from '@/components/Headshot'
import PlayerTile from '@/components/PlayerTile'
import { LeadStory, StoryRow } from '@/components/StoryCard'
import { getAllPosts, postToStory } from '@/lib/blog'
import { getCurrentYear, getProspectsByYear, groupByPosition, reportToStory } from '@/lib/prospects'
import { POSITION_NAMES, formatGrade } from '@/lib/site'
import type { Prospect } from '@/lib/types'

/** The front page before anything is published: one position group standing shoulder to shoulder. */
function Lineup({ year, position, players, total }: { year: number; position: string; players: Prospect[]; total: number }) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h1 className="headline max-w-[15em] text-[36px] sm:text-[54px]">
          The {year} NFL Draft board: {total} prospects to know
        </h1>
        <Link href={`/prospects/${year}`} className="pb-2 text-[16px] font-semibold text-maroon hover:underline">
          See the full board
        </Link>
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-px bg-white sm:grid-cols-4">
        {players.slice(0, 4).map((p) => (
          <li key={p.slug}>
            <Link href={p.href} className="group block">
              <Headshot photo={p.headshot} name={p.name} sizes="(min-width: 640px) 25vw, 50vw" className="aspect-[4/5] w-full sm:aspect-square" priority />
              <span className="block bg-ink px-3 py-3 text-white group-hover:bg-maroon">
                <span className="cond block text-[21px] font-bold leading-tight sm:text-[24px]">{p.name}</span>
                <span className="text-[14px]">{[position, p.school].filter(Boolean).join(', ')}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function TopOfBoard({ year, players }: { year: number; players: Prospect[] }) {
  return (
    <section>
      <h2 className="section-head">{year} Big Board</h2>
      <ol className="mt-1">
        {players.map((p) => (
          <li key={p.slug}>
            <Link href={p.href} className="group flex items-center gap-3 border-b border-rule py-2">
              <span className="cond w-7 text-[22px] font-bold tabular-nums">{p.rank}</span>
              <Headshot photo={p.headshot} name={p.name} sizes="48px" className="h-11 w-12 shrink-0" />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-[16px] font-semibold group-hover:text-maroon">{p.name}</span>
                <span className="text-[13px] text-soft">{[p.position, p.school].filter(Boolean).join(', ')}</span>
              </span>
              <span className="cond text-[20px] font-bold tabular-nums">{formatGrade(p.grade)}</span>
            </Link>
          </li>
        ))}
      </ol>
      <Link href={`/prospects/${year}`} className="mt-3 inline-block text-[15px] font-semibold text-maroon hover:underline">
        See the full board
      </Link>
    </section>
  )
}

// Written out in full so Tailwind can find the class names.
const SPAN: Record<number, string> = {
  1: '',
  2: 'col-span-2',
  3: 'col-span-2 sm:col-span-3',
  4: 'col-span-2 sm:col-span-3 lg:col-span-4',
  5: 'col-span-2 sm:col-span-3 lg:col-span-5',
  6: 'col-span-2 sm:col-span-3 lg:col-span-6',
}
const COLUMNS: Record<number, string> = {
  1: '',
  2: 'grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
}

export default function HomePage() {
  const year = getCurrentYear()
  const prospects = getProspectsByYear(year)
  const groups = groupByPosition(prospects)
  const graded = prospects.filter((p) => p.grade > 0)

  // Newest first. Undated reports follow in board order.
  const stories = [
    ...getAllPosts().map(postToStory),
    ...prospects.filter((p) => p.hasReport).map(reportToStory),
  ].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
  const [lead, ...more] = stories

  return (
    <div className="wrap pt-7">
      {lead ? (
        <>
          <h1 className="sr-only">{year} NFL Draft scouting reports</h1>
          <div className="grid gap-x-8 gap-y-10 lg:grid-cols-[1fr_340px]">
            <div className="lg:border-r lg:border-rule lg:pr-8">
              <LeadStory story={lead} />
              {more.length > 0 && (
                <div className="mt-7 divide-y divide-rule border-t border-rule">
                  {more.slice(0, 5).map((s) => <StoryRow key={s.href} story={s} />)}
                </div>
              )}
            </div>
            {graded.length > 0 && <TopOfBoard year={year} players={graded.slice(0, 10)} />}
          </div>
        </>
      ) : (
        groups[0] && <Lineup year={year} position={groups[0][0]} players={groups[0][1]} total={prospects.length} />
      )}

      {/* Small groups share a row instead of each leaving one half empty. */}
      <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 lg:grid-cols-6">
        {/* Without stories, the first group is already the lead. */}
        {groups.slice(lead || groups[0]?.[1].length > 4 ? 0 : 1).map(([position, players]) => (
          <section key={position} className={SPAN[Math.min(players.length, 6)]}>
            <div className="section-head flex items-baseline justify-between gap-4">
              <h2>{POSITION_NAMES[position] ?? position}</h2>
              {players.length > 6 && (
                <Link href={`/positions/${position.toLowerCase()}`} className="font-sans text-[15px] font-semibold text-maroon hover:underline" style={{ fontStretch: '100%' }}>
                  All {players.length}
                </Link>
              )}
            </div>
            <div className={`mt-3 grid gap-x-4 gap-y-6 ${COLUMNS[Math.min(players.length, 6)]}`}>
              {players.slice(0, 6).map((p) => <PlayerTile key={p.slug} player={p} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
