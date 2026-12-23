import Link from 'next/link'
import type { ProspectSummary } from '@/lib/types'
import { formatGrade } from '@/lib/site'
import Headshot from './Headshot'

export default function PlayerTile({ player: p }: { player: ProspectSummary }) {
  return (
    <Link href={p.href} className="group block">
      <Headshot
        photo={p.headshot}
        name={p.name}
        sizes="(min-width: 1024px) 200px, (min-width: 640px) 30vw, 46vw"
        className="aspect-[6/5] w-full"
      />
      <span className="mt-2 flex items-baseline justify-between gap-2">
        <span className="text-[16px] font-semibold leading-tight group-hover:text-maroon">{p.name}</span>
        {p.grade > 0 && <span className="cond text-[18px] font-bold tabular-nums">{formatGrade(p.grade)}</span>}
      </span>
      {p.school && <span className="block text-[14px] text-soft">{p.school}</span>}
    </Link>
  )
}
