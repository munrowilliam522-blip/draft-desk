import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PlayerTile from '@/components/PlayerTile'
import { StoryRow } from '@/components/StoryCard'
import { getCurrentYear, getProspectsByYear, groupByPosition, reportToStory } from '@/lib/prospects'
import { POSITION_NAMES } from '@/lib/site'

interface Props {
  params: Promise<{ position: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return groupByPosition(getProspectsByYear(getCurrentYear())).map(([p]) => ({ position: p.toLowerCase() }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const position = (await params).position.toUpperCase()
  const name = POSITION_NAMES[position] ?? position
  return {
    title: `${getCurrentYear()} NFL Draft ${name.toLowerCase()}`,
    description: `${name} we're scouting for the ${getCurrentYear()} NFL Draft.`,
  }
}

export default async function PositionPage({ params }: Props) {
  const position = (await params).position.toUpperCase()
  const year = getCurrentYear()
  const players = getProspectsByYear(year).filter((p) => p.position === position)
  if (!players.length) notFound()
  const reports = players.filter((p) => p.hasReport).map(reportToStory)

  return (
    <div className="wrap pt-8">
      <h1 className="headline text-[40px] sm:text-[54px]">{POSITION_NAMES[position] ?? position}</h1>
      <p className="mt-2 text-[16px] text-soft">
        {players.length} {players.length === 1 ? 'prospect' : 'prospects'} in the {year} class
      </p>
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 border-t-[3px] border-ink pt-4 sm:grid-cols-3 lg:grid-cols-5">
        {players.map((p) => <PlayerTile key={p.slug} player={p} />)}
      </div>
      {reports.length > 0 && (
        <section className="mt-12 max-w-[820px]">
          <h2 className="section-head">Scouting reports</h2>
          <div className="divide-y divide-rule">
            {reports.map((s) => <StoryRow key={s.href} story={s} />)}
          </div>
        </section>
      )}
    </div>
  )
}
