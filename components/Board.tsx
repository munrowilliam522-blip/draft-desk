'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { ProspectSummary } from '@/lib/types'
import { formatGrade, formatHeight, gradeLabel } from '@/lib/site'
import Headshot from './Headshot'

type Sort = 'rank' | 'name' | 'position' | 'weight' | 'fortyTime'

interface Props {
  prospects: ProspectSummary[]
  positions: string[]
}

function compare(sort: Sort) {
  // Ungraded players always follow the graded ones.
  const byRank = (a: ProspectSummary, b: ProspectSummary) =>
    (a.rank || Infinity) - (b.rank || Infinity) || a.name.localeCompare(b.name)
  return (a: ProspectSummary, b: ProspectSummary) => {
    if (sort === 'name') return a.name.localeCompare(b.name)
    if (sort === 'position') return a.position.localeCompare(b.position) || byRank(a, b)
    if (sort === 'weight') return b.weight - a.weight || byRank(a, b)
    if (sort === 'fortyTime') return (parseFloat(a.fortyTime ?? '') || 99) - (parseFloat(b.fortyTime ?? '') || 99) || byRank(a, b)
    return (a.rank || Infinity) === (b.rank || Infinity) ? a.name.localeCompare(b.name) : byRank(a, b)
  }
}

export default function Board({ prospects, positions }: Props) {
  const graded = prospects.some((p) => p.grade > 0)
  const [position, setPosition] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<Sort>('rank')

  const q = query.trim().toLowerCase()
  const shown = prospects
    .filter((p) => position === 'All' || p.position === position)
    .filter((p) => !q || `${p.name} ${p.school}`.toLowerCase().includes(q))
    .sort(compare(sort))

  // A column only appears once somebody has a value for it.
  const has = {
    school: prospects.some((p) => p.school),
    height: prospects.some((p) => p.height),
    weight: prospects.some((p) => p.weight),
    forty: prospects.some((p) => p.fortyTime),
  }

  const head = (label: string, key: Sort, className = '') => (
    <th className={`px-3 py-2 font-medium ${className}`} aria-sort={sort === key ? (key === 'weight' ? 'descending' : 'ascending') : undefined}>
      <button onClick={() => setSort(key)} className={`hover:text-maroon ${sort === key ? 'font-bold text-ink underline underline-offset-4' : ''}`}>
        {label}
      </button>
    </th>
  )

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-rule pb-3">
        <div role="group" aria-label="Filter by position" className="no-bar -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {['All', ...positions].map((p) => (
            <button
              key={p}
              onClick={() => setPosition(p)}
              aria-pressed={position === p}
              className={`h-10 min-w-10 shrink-0 px-3 text-[15px] font-semibold ${position === p ? 'bg-ink text-white' : 'hover:bg-plate'}`}
            >
              {p}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={has.school ? 'Find a player or school' : 'Find a player'}
          aria-label="Find a player"
          className="h-10 w-full border border-[#8a8a8a] px-3 text-[16px] placeholder:text-soft sm:w-60"
        />
      </div>

      <p className="sr-only" role="status">{shown.length} players shown</p>
      {shown.length === 0 && <p className="py-12 text-soft">No player matches that. Try another name or position.</p>}

      {shown.length > 0 && graded && (
        <table className="w-full border-collapse text-[15px]">
          <thead className="border-b border-ink text-left text-[13px] text-soft">
            <tr>
              {head('Rank', 'rank', 'w-14 !pl-0')}
              {head('Player', 'name')}
              {head('Pos.', 'position', 'hidden sm:table-cell')}
              {has.height && <th className="hidden px-3 py-2 font-medium md:table-cell">Height</th>}
              {has.weight && head('Weight', 'weight', 'hidden md:table-cell')}
              {has.forty && head('40-yard', 'fortyTime', 'hidden lg:table-cell')}
              <th className="hidden px-3 py-2 font-medium lg:table-cell">Projection</th>
              <th className="py-2 pl-3 text-right font-medium">Grade</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.slug} className="border-b border-rule">
                <td className="cond text-[24px] font-bold tabular-nums">{p.rank || ''}</td>
                <td className="px-3 py-2">
                  <Link href={p.href} className="group flex items-center gap-3">
                    <Headshot photo={p.headshot} name={p.name} sizes="64px" className="h-14 w-16 shrink-0" />
                    <span>
                      <span className="block text-[17px] font-semibold leading-tight group-hover:text-maroon">{p.name}</span>
                      <span className="text-[14px] text-soft">
                        <span className="sm:hidden">{p.position}{p.school && ', '}</span>{p.school}
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="hidden px-3 font-semibold sm:table-cell">{p.position}</td>
                {has.height && <td className="hidden px-3 tabular-nums md:table-cell">{p.height && formatHeight(p.height)}</td>}
                {has.weight && <td className="hidden px-3 tabular-nums md:table-cell">{p.weight || ''}</td>}
                {has.forty && <td className="hidden px-3 tabular-nums lg:table-cell">{p.fortyTime}</td>}
                <td className="hidden px-3 text-soft lg:table-cell">{p.grade > 0 && gradeLabel(p.grade)}</td>
                <td className="cond pl-3 text-right text-[24px] font-bold tabular-nums">
                  {p.grade > 0 ? formatGrade(p.grade) : <span className="whitespace-nowrap text-[14px] font-normal text-soft">No grade</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {shown.length > 0 && !graded && (
        <ul className="gap-x-10 sm:columns-2 lg:columns-3">
          {shown.map((p) => (
            <li key={p.slug} className="break-inside-avoid border-b border-rule">
              <Link href={p.href} className="group flex items-center gap-4 py-3">
                <Headshot photo={p.headshot} name={p.name} sizes="80px" className="h-[68px] w-20 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-semibold leading-tight group-hover:text-maroon">{p.name}</span>
                  {p.school && <span className="text-[14px] text-soft">{p.school}</span>}
                </span>
                <span className="cond text-[18px] font-bold text-soft">{p.position}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
