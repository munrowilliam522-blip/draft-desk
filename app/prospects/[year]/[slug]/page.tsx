import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Headshot from '@/components/Headshot'
import Photo from '@/components/Photo'
import PlayerTile from '@/components/PlayerTile'
import Scorecard from '@/components/Scorecard'
import StatsTable from '@/components/StatsTable'
import StoryBody from '@/components/StoryBody'
import { Byline } from '@/components/StoryCard'
import Vitals from '@/components/Vitals'
import { getAllProspects, getProspect, getProspectsByYear } from '@/lib/prospects'
import { POSITION_NAMES, formatGrade, gradeLabel } from '@/lib/site'

interface Props {
  params: Promise<{ year: string; slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return getAllProspects().map((p) => ({ year: String(p.draftYear), slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year, slug } = await params
  const p = getProspect(year, slug)
  if (!p) return {}
  const image = p.photo ?? p.headshot
  const title = `${p.name} scouting report, ${year} NFL Draft`
  const description = p.dek ?? `${[p.name, p.position, p.school].filter(Boolean).join(', ')}: ${year} NFL Draft profile.`
  return { title, description, openGraph: { title, description, images: image ? [image.src] : undefined } }
}

export default async function PlayerPage({ params }: Props) {
  const { year, slug } = await params
  const p = getProspect(year, slug)
  if (!p) notFound()

  const others = getProspectsByYear(p.draftYear).filter((x) => x.position === p.position && x.slug !== p.slug)
  const group = POSITION_NAMES[p.position] ?? p.position
  const hasDetails = p.hasReport || p.bio || p.stats.length > 0

  return (
    <article>
      <header className="bg-plate">
        <div className="wrap flex flex-wrap items-end gap-x-8 sm:flex-nowrap">
          <Headshot
            photo={p.headshot}
            name={p.name}
            sizes="(min-width: 640px) 300px, 60vw"
            className="h-44 w-52 shrink-0 sm:h-[232px] sm:w-[290px]"
            priority
            decorative={false}
          />
          <div className="min-w-0 flex-1 basis-full pb-6 pt-4 sm:basis-auto sm:self-center sm:pt-6">
            <h1 className="cond text-[46px] font-extrabold leading-[0.95] tracking-tight sm:text-[68px]">{p.name}</h1>
            <p className="mt-3 text-[18px]">
              <span className="font-bold">{p.position}</span>
              {p.school && `, ${p.school}`}
            </p>
            {p.rank > 0 && (
              <p className="mt-1 text-[16px] text-soft">
                No. {p.rank} overall, No. {p.positionalRank} at {p.position}
              </p>
            )}
          </div>
          {p.grade > 0 && (
            <div className="flex w-full items-baseline gap-4 border-t border-ink/20 py-4 sm:block sm:w-auto sm:self-center sm:border-l sm:border-t-0 sm:py-2 sm:pl-8">
              <p className="cond text-[56px] font-extrabold leading-none tabular-nums text-maroon sm:text-[76px]">
                <span className="sr-only">Grade: </span>{formatGrade(p.grade)}
              </p>
              <p className="text-[16px] font-semibold sm:mt-1">{gradeLabel(p.grade)}</p>
            </div>
          )}
        </div>
      </header>

      <div className="wrap pt-8">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-10">
            {(p.headline || p.photo || p.hasReport) && (
              <div className="space-y-4">
                {p.headline && <h2 className="headline text-[32px] sm:text-[42px]">{p.headline}</h2>}
                <Byline story={{ byline: p.author, date: p.date }} />
                {p.photo && (
                  <figure>
                    <Photo
                      photo={p.photo}
                      alt={p.photoCaption ?? p.name}
                      sizes="(min-width: 1240px) 820px, 100vw"
                      className="max-h-[560px] w-full object-cover object-top"
                    />
                    {p.photoCaption && <figcaption className="mt-2 text-[14px] text-soft">{p.photoCaption}</figcaption>}
                  </figure>
                )}
                {p.body && <div className="pt-2"><StoryBody source={p.body} /></div>}
              </div>
            )}
            {p.traits.length > 0 && <Scorecard traits={p.traits} gamesWatched={p.gamesWatched} />}
            {p.traits.length === 0 && p.gamesWatched && <p className="text-[14px] text-soft">Games watched: {p.gamesWatched}</p>}
            <StatsTable prospect={p} />
            {!hasDetails && (
              <p className="max-w-[32em] font-serif text-[21px] leading-normal">
                We haven&rsquo;t published a report on {p.name} yet.{' '}
                <Link href={`/prospects/${p.draftYear}`} className="text-maroon underline underline-offset-4">
                  See the {p.draftYear} board
                </Link>
              </p>
            )}
          </div>
          <aside className="space-y-10">
            {p.bio && (
              <section>
                <h2 className="section-head">Background</h2>
                <p className="mt-2 text-[16px] leading-relaxed">{p.bio}</p>
              </section>
            )}
            <Vitals prospect={p} />
          </aside>
        </div>

        {others.length > 0 && (
          <section className="mt-14">
            <h2 className="section-head">More {group.toLowerCase()}</h2>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
              {others.slice(0, 6).map((x) => <PlayerTile key={x.slug} player={x} />)}
            </div>
          </section>
        )}
      </div>
    </article>
  )
}
