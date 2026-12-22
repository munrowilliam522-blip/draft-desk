import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Board from '@/components/Board'
import { getAvailableYears, getProspectsByYear, groupByPosition, summarize } from '@/lib/prospects'

interface Props {
  params: Promise<{ year: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return getAvailableYears().map((year) => ({ year: String(year) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year } = await params
  return {
    title: `${year} NFL Draft Big Board`,
    description: `Every ${year} NFL Draft prospect we're scouting, with grades, measurements and reports.`,
  }
}

export default async function BoardPage({ params }: Props) {
  const year = Number((await params).year)
  const prospects = getProspectsByYear(year)
  if (!prospects.length) notFound()

  const graded = prospects.filter((p) => p.grade > 0).length
  const otherYears = getAvailableYears().filter((y) => y !== year)

  return (
    <div className="wrap pt-8">
      <h1 className="headline text-[40px] sm:text-[54px]">{year} Big Board</h1>
      <p className="mb-6 mt-2 text-[16px] text-soft">
        {graded === 0
          ? `${prospects.length} prospects, in alphabetical order. They'll be ranked as grades come in.`
          : graded < prospects.length
          ? `${graded} of ${prospects.length} prospects graded so far.`
          : `${prospects.length} prospects, ranked by grade.`}
        {otherYears.map((y) => (
          <Link key={y} href={`/prospects/${y}`} className="ml-3 font-semibold text-maroon hover:underline">{y} board</Link>
        ))}
      </p>
      <Board prospects={prospects.map(summarize)} positions={groupByPosition(prospects).map(([p]) => p)} />
    </div>
  )
}
