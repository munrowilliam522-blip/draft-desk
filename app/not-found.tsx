import Link from 'next/link'
import { getCurrentYear } from '@/lib/prospects'

export default function NotFound() {
  return (
    <div className="wrap pt-12">
      <h1 className="headline text-[40px] sm:text-[54px]">We can&rsquo;t find that page</h1>
      <p className="mt-4 font-serif text-[19px]">
        It may have moved.{' '}
        <Link href={`/prospects/${getCurrentYear()}`} className="text-maroon underline underline-offset-4">
          Look for a player on the big board
        </Link>
      </p>
    </div>
  )
}
