import type { Trait } from '@/lib/types'

/** Trait-by-trait scores with the scout's notes. */
export default function Scorecard({ traits, gamesWatched }: { traits: Trait[]; gamesWatched?: string }) {
  return (
    <section>
      <h2 className="section-head">Trait by trait</h2>
      <dl className="mt-1">
        {traits.map((t) => (
          <div key={t.name} className="grid grid-cols-[76px_1fr] gap-x-5 border-b border-rule py-4 last:border-0">
            <dt className="col-start-2 row-start-1 text-[17px] font-bold">{t.name}</dt>
            <dd className="cond col-start-1 row-span-2 row-start-1 leading-none">
              <span className="text-[34px] font-bold tabular-nums">{t.score}</span>
              <span className="text-[17px] text-soft">/{t.max}</span>
              <span className="mt-2 block h-1.5 bg-plate" aria-hidden>
                <span className="block h-full bg-maroon" style={{ width: `${Math.min(100, (t.score / t.max) * 100)}%` }} />
              </span>
            </dd>
            {t.text && <dd className="col-start-2 mt-1 max-w-[36em] whitespace-pre-line font-serif text-[18px] leading-normal">{t.text}</dd>}
          </div>
        ))}
      </dl>
      {gamesWatched && <p className="border-t border-rule pt-3 text-[14px] text-soft">Games watched: {gamesWatched}</p>}
    </section>
  )
}
