import Link from 'next/link'
import { getAllPosts } from '@/lib/blog'
import { getCurrentYear, getProspectsByYear, groupByPosition } from '@/lib/prospects'
import { POSITION_NAMES, SITE_NAME } from '@/lib/site'

const link = 'flex h-full shrink-0 items-center whitespace-nowrap px-3 hover:bg-white/15'

export default function Header() {
  const year = getCurrentYear()
  const positions = groupByPosition(getProspectsByYear(year)).map(([p]) => p)
  return (
    <header className="sticky top-0 z-20 bg-ink text-white">
      <div className="wrap flex h-14 items-stretch">
        <Link
          href="/"
          className="cond -ml-4 mr-2 flex shrink-0 items-center bg-maroon px-4 text-[27px] font-extrabold tracking-tight sm:ml-0"
        >
          {SITE_NAME}
        </Link>
        <nav aria-label="Main" className="no-bar flex items-stretch overflow-x-auto text-[15px] font-medium">
          <Link href={`/prospects/${year}`} className={link}>{year} Big Board</Link>
          {getAllPosts().length > 0 && <Link href="/blog" className={link}>Articles</Link>}
          {positions.map((p) => (
            <Link key={p} href={`/positions/${p.toLowerCase()}`} className={link} title={POSITION_NAMES[p]}>
              {p}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
