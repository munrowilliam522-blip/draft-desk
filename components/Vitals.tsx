import type { Prospect } from '@/lib/types'
import { formatHeight } from '@/lib/site'

export default function Vitals({ prospect: p }: { prospect: Prospect }) {
  const inches = (v?: string) => v && `${v}″`
  const seconds = (v?: string) => v && `${v} sec`
  const rows = [
    ['Height', p.height && formatHeight(p.height)],
    ['Weight', p.weight > 0 && `${p.weight} lbs`],
    ['Class', p.classYear],
    ['Age', p.age],
    ['Hometown', p.hometown],
    ['Arm length', inches(p.armLength)],
    ['Hand size', inches(p.handSize)],
    ['Wingspan', inches(p.wingspan)],
    ['40-yard dash', seconds(p.fortyTime)],
    ['10-yard split', seconds(p.tenYardSplit)],
    ['Vertical jump', inches(p.vertical)],
    ['Broad jump', inches(p.broadJump)],
    ['3-cone drill', seconds(p.threeCone)],
    ['Short shuttle', seconds(p.shuttle)],
    ['Bench press', p.bench],
  ].filter(([, value]) => value)
  if (!rows.length) return null

  return (
    <section>
      <h2 className="section-head">Measurements</h2>
      <dl className="mt-1 text-[15px]">
        {rows.map(([label, value]) => (
          <div key={String(label)} className="flex justify-between gap-4 border-b border-rule py-2">
            <dt className="text-soft">{label}</dt>
            <dd className="text-right font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
