'use client'

import { useEffect, useRef, useState } from 'react'
import type { Photo } from '@/lib/types'

interface Props {
  photo?: Photo
  name: string
  sizes: string
  className?: string
  priority?: boolean
  /** Leave the alt text empty where the name is already written next to the picture. */
  decorative?: boolean
}

/** A player's head and shoulders on a flat grey plate, with initials if the picture is missing or broken. */
export default function Headshot({ photo, name, sizes, className = '', priority, decorative = true }: Props) {
  const ref = useRef<HTMLImageElement>(null)
  const [broken, setBroken] = useState(false)

  // Catches pictures that failed before React was ready to hear about it.
  useEffect(() => {
    const img = ref.current
    if (img?.complete && img.naturalWidth === 0) setBroken(true)
  }, [])

  // Uploaded portraits usually have a white background: multiply blends it into the grey plate.
  // They're also taller than ESPN's, so the crop sits lower to keep the whole face.
  const portrait = photo?.width && photo.height && photo.height > photo.width
  const fit = `${portrait ? 'object-[50%_38%]' : 'object-top'} ${photo?.blur ? 'mix-blend-multiply' : ''}`

  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('')

  return (
    <span className={`relative flex items-center justify-center overflow-hidden bg-plate ${className}`}>
      {photo && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={ref}
          src={photo.src}
          srcSet={photo.srcSet}
          sizes={photo.srcSet ? sizes : undefined}
          alt={decorative ? '' : name}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setBroken(true)}
          className={`absolute inset-0 h-full w-full object-cover ${fit}`}
        />
      ) : (
        <span aria-hidden className="cond text-lg font-bold text-soft">{initials}</span>
      )}
    </span>
  )
}
