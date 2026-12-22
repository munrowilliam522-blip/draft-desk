import type { ReactNode } from 'react'
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { getAllProspects } from '@/lib/prospects'
import { resolvePhoto } from '@/lib/images'
import { formatGrade } from '@/lib/site'
import Headshot from './Headshot'
import Photo from './Photo'

/** ![Caption](/images/file.jpg) in a report or article. Built from spans because Markdown puts images inside a <p>. */
function Figure({ src, alt = '', credit }: { src?: string; alt?: string; credit?: string }) {
  const photo = resolvePhoto(src)
  if (!photo) return null
  return (
    <span className="my-8 block">
      <Photo photo={photo} alt={alt} sizes="(min-width: 720px) 684px, 100vw" className="h-auto w-full" />
      {(alt || credit) && (
        <span className="mt-2 block font-sans text-[14px] leading-snug text-soft">
          {alt} {credit && <span>Photo: {credit}</span>}
        </span>
      )}
    </span>
  )
}

/** <Player slug="dante-moore" /> links to a prospect from inside an article. */
function Player({ slug }: { slug: string }) {
  const p = getAllProspects().find((x) => x.slug === slug)
  if (!p) throw new Error(`<Player slug="${slug}" />: there is no prospect file with that name`)
  return (
    <Link href={p.href} className="my-6 flex items-center gap-4 border-y border-rule py-3 font-sans !text-ink !no-underline">
      <Headshot photo={p.headshot} name={p.name} sizes="80px" className="h-[68px] w-20 shrink-0" />
      <span className="flex-1">
        <span className="block text-[18px] font-semibold leading-tight">{p.name}</span>
        <span className="text-[15px] text-soft">{[p.position, p.school].filter(Boolean).join(', ')}</span>
      </span>
      {p.grade > 0 && <span className="cond text-[28px] font-bold">{formatGrade(p.grade)}</span>}
    </Link>
  )
}

function PullQuote({ children }: { children: ReactNode }) {
  return <aside className="headline my-8 border-y border-ink py-5 text-[28px]">{children}</aside>
}

export default function StoryBody({ source }: { source: string }) {
  return (
    <div className="story">
      <MDXRemote source={source} components={{ img: Figure, Figure, Player, PullQuote }} />
    </div>
  )
}
