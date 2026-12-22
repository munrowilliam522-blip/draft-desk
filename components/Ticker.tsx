import Link from 'next/link'
import { getCurrentYear, getProspectsByYear, groupByPosition } from '@/lib/prospects'
import { formatGrade } from '@/lib/site'
import Headshot from './Headshot'

/** The strip of prospects across the top of every page, grouped by position like a scoreboard. */
export default function Ticker() {
  const groups = groupByPosition(getProspectsByYear(getCurrentYear()))
  return (
    <nav aria-label="Prospects by position" className="no-bar overflow-x-auto border-b border-rule">
      <div className="mx-auto flex w-max min-w-full max-w-none px-4 sm:px-6">
        {groups.map(([position, players]) => (
          <div key={position} className="flex border-r border-rule last:border-0">
            <Link
              href={`/positions/${position.toLowerCase()}`}
              className="cond flex w-14 shrink-0 items-center justify-center text-[15px] font-bold hover:text-maroon"
            >
              {position}
            </Link>
            {players.map((p) => (
              <Link
                key={p.slug}
                href={p.href}
                className="group flex shrink-0 items-center gap-2 border-l border-rule py-2 pl-2 pr-4"
              >
                <Headshot photo={p.headshot} name={p.name} sizes="40px" className="h-10 w-10 shrink-0" />
                <span className="text-[13px] leading-tight">
                  <span className="block whitespace-nowrap font-semibold group-hover:text-maroon">{p.name}</span>
                  {(p.school || p.grade > 0) && (
                    <span className="block whitespace-nowrap text-soft">
                      {[p.school, p.grade > 0 && formatGrade(p.grade)].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </nav>
  )
}
