import type { Metadata } from 'next'
import Link from 'next/link'
import { StoryRow } from '@/components/StoryCard'
import { getAllPosts, postToStory } from '@/lib/blog'
import { getCurrentYear } from '@/lib/prospects'

export const metadata: Metadata = {
  title: 'Articles',
  description: 'NFL Draft analysis, rankings and features.',
}

export default function BlogPage() {
  const posts = getAllPosts()
  return (
    <div className="wrap pt-8">
      <h1 className="headline text-[40px] sm:text-[54px]">Articles</h1>
      {posts.length === 0 ? (
        <p className="mt-4 font-serif text-[19px]">
          Nothing here yet.{' '}
          <Link href={`/prospects/${getCurrentYear()}`} className="text-maroon underline underline-offset-4">
            See the {getCurrentYear()} board
          </Link>
        </p>
      ) : (
        <div className="mt-6 max-w-[820px] divide-y divide-rule border-t-[3px] border-ink">
          {posts.map((p) => <StoryRow key={p.slug} story={postToStory(p)} />)}
        </div>
      )}
    </div>
  )
}
