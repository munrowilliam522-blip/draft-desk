import Link from 'next/link'
import type { Story } from '@/lib/types'
import { formatDate } from '@/lib/site'
import Headshot from './Headshot'
import Photo from './Photo'

export function Byline({ story }: { story: Pick<Story, 'byline' | 'date'> }) {
  const parts = [story.byline && `By ${story.byline}`, formatDate(story.date)].filter(Boolean)
  return parts.length ? <p className="text-[13px] text-soft">{parts.join(', ')}</p> : null
}

/** The main story: photo first, large headline underneath. */
export function LeadStory({ story }: { story: Story }) {
  return (
    <article>
      <Link href={story.href} className="group block">
        {story.photo ? (
          <Photo
            photo={story.photo}
            alt=""
            sizes="(min-width: 1240px) 800px, (min-width: 1024px) 66vw, 100vw"
            className="aspect-[3/2] w-full object-cover object-top"
            priority
          />
        ) : story.headshot ? (
          <Headshot photo={story.headshot} name={story.headline} sizes="600px" className="aspect-[2/1] w-full" priority />
        ) : null}
        <h2 className="headline mt-4 text-[34px] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 sm:text-[46px]">
          {story.headline}
        </h2>
      </Link>
      {story.dek && <p className="mt-3 max-w-[38em] font-serif text-[19px] leading-normal text-soft">{story.dek}</p>}
      <div className="mt-3"><Byline story={story} /></div>
    </article>
  )
}

/** A story in a list: headline and summary beside a small photo. */
export function StoryRow({ story }: { story: Story }) {
  return (
    <article className="grid grid-cols-[1fr_112px] gap-4 py-5 sm:grid-cols-[1fr_200px] sm:gap-6">
      <div>
        <h3 className="headline text-[22px] sm:text-[26px]">
          <Link href={story.href} className="hover:underline hover:underline-offset-4">{story.headline}</Link>
        </h3>
        {story.dek && <p className="mt-2 hidden font-serif text-[17px] leading-snug text-soft sm:block">{story.dek}</p>}
        <div className="mt-2"><Byline story={story} /></div>
      </div>
      <Link href={story.href} tabIndex={-1} aria-hidden>
        {story.photo ? (
          <Photo photo={story.photo} alt="" sizes="(min-width: 640px) 200px, 112px" className="aspect-[3/2] w-full object-cover object-top" />
        ) : story.headshot ? (
          <Headshot photo={story.headshot} name={story.headline} sizes="(min-width: 640px) 200px, 112px" className="aspect-[3/2] w-full" />
        ) : null}
      </Link>
    </article>
  )
}
