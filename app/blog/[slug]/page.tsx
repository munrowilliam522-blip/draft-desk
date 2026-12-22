import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Photo from '@/components/Photo'
import StoryBody from '@/components/StoryBody'
import { Byline, StoryRow } from '@/components/StoryCard'
import { getAllPosts, getPost, postToStory } from '@/lib/blog'

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      images: post.photo ? [post.photo.src] : undefined,
    },
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()
  const more = getAllPosts().filter((p) => p.slug !== slug).slice(0, 3)

  return (
    <div className="mx-auto max-w-[820px] px-4 pt-8 sm:px-6">
      <article>
        <h1 className="headline text-[36px] sm:text-[52px]">{post.title}</h1>
        {post.excerpt && <p className="mt-4 font-serif text-[21px] leading-snug text-soft">{post.excerpt}</p>}
        <div className="mt-4"><Byline story={{ byline: post.author, date: post.date }} /></div>
        {post.photo && (
          <figure className="mt-6">
            <Photo photo={post.photo} alt={post.photoCaption ?? ''} sizes="(min-width: 820px) 772px, 100vw" className="h-auto w-full" priority />
            {post.photoCaption && <figcaption className="mt-2 text-[14px] text-soft">{post.photoCaption}</figcaption>}
          </figure>
        )}
        <div className="mx-auto mt-8 max-w-[684px]"><StoryBody source={post.body} /></div>
      </article>
      {more.length > 0 && (
        <section className="mt-16">
          <h2 className="section-head">More articles</h2>
          <div className="divide-y divide-rule">{more.map((p) => <StoryRow key={p.slug} story={postToStory(p)} />)}</div>
        </section>
      )}
    </div>
  )
}
