import type { Photo as PhotoData } from '@/lib/types'

interface Props {
  photo: PhotoData
  alt: string
  /** How wide the photo is shown, so the browser can pick the right file. */
  sizes: string
  className?: string
  /** Set on the main photo of a page so it loads first. */
  priority?: boolean
}

export default function Photo({ photo, alt, sizes, className = '', priority = false }: Props) {
  return (
    // Sizing is handled in lib/images.ts, not by next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={photo.srcSet ? sizes : undefined}
      width={photo.width}
      height={photo.height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={className}
      style={photo.blur ? { background: `url(${photo.blur}) center / cover` } : undefined}
    />
  )
}
