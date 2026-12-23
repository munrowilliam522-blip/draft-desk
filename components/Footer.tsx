import Link from 'next/link'
import { getAllPosts } from '@/lib/blog'
import { getAvailableYears, getCurrentYear, getProspectsByYear, groupByPosition } from '@/lib/prospects'
import { POSITION_NAMES, SITE_NAME } from '@/lib/site'

export default function Footer() {
  const positions = groupByPosition(getProspectsByYear(getCurrentYear())).map(([p]) => p)
  return (
    <footer className="wrap mt-20 pb-10">
      <div className="flex flex-wrap justify-between gap-x-16 gap-y-8 border-t-[3px] border-ink pt-5 text-[15px]">
        <div>
          <Link href="/" className="cond text-[27px] font-extrabold tracking-tight">{SITE_NAME}</Link>
          <p className="mt-1 text-soft">Grades are our own opinion.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 sm:grid-cols-4">
          {getAvailableYears().map((y) => (
            <Link key={y} href={`/prospects/${y}`} className="hover:underline">{y} Big Board</Link>
          ))}
          {getAllPosts().length > 0 && <Link href="/blog" className="hover:underline">Articles</Link>}
          {positions.map((p) => (
            <Link key={p} href={`/positions/${p.toLowerCase()}`} className="hover:underline">
              {POSITION_NAMES[p] ?? p}
            </Link>
          ))}
        </nav>
      </div>
      <p className="mt-8 text-[13px] text-soft">&copy; {new Date().getFullYear()} {SITE_NAME}</p>
    </footer>
  )
}
