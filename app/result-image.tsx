import { useState } from 'react'
import Image, { getImageProps } from 'next/image'
import { photos } from '../lib/photos'
import type { Activity } from '../lib/activities'

const sizes = {
  thumbnail: '(max-width: 500px) 30vw, 144px',
  list: '(max-width: 680px) 92vw, (max-width: 990px) calc(46vw - 11px), (max-width: 1304px) calc((92vw - 44px) / 3), 386px',
  map: '(max-width: 899px) min(92vw, 620px), clamp(335px, calc(31.28vw - 10px), 398px)'
}

// The browser evaluates the media conditions before it downloads a candidate.
// Keep the hints and Image on the same optimizer URL, width and quality.
const firstRow = ['all', '(width > 680px)', '(width > 990px)']

export function ResultImage({
  pick,
  mode,
  index
}: {
  pick: Activity
  mode: keyof typeof sizes
  index?: number
}) {
  const props = {
    src: photos[pick.img]!,
    alt: pick.title,
    fill: true,
    sizes: sizes[mode],
    quality: 82
  }

  const media =
    mode === 'list' && index !== undefined ? firstRow[index] : undefined

  const hint = media && index !== 0 ? getImageProps(props).props : undefined
  const eager = mode === 'map'

  return (
    <>
      {hint && (
        <link
          rel='preload'
          as='image'
          media={media}
          imageSrcSet={hint.srcSet}
          imageSizes={hint.sizes}
        />
      )}
      <Image
        {...props}
        key={pick.img}
        style={{ objectFit: 'cover' }}
        preload={index === 0}
        loading={eager ? 'eager' : undefined}
        fetchPriority={eager || index === 0 ? 'high' : undefined}
        placeholder='blur'
      />
    </>
  )
}

export interface PhotoPreview {
  pick: Activity
  thumbnail: string
}

export function LightboxImage({ pick, thumbnail }: PhotoPreview) {
  const [loaded, setLoaded] = useState(false)
  // Reuse the exact optimizer candidate selected for this card and device.
  // Next calls onLoad after decoding. Keep the thumbnail if the request fails.
  const showThumbnail = thumbnail && !loaded

  return (
    <div
      className='preview'
      style={
        showThumbnail
          ? { background: `url("${thumbnail}") center / contain no-repeat` }
          : undefined
      }
    >
      <Image
        src={photos[pick.img]!}
        alt={pick.title}
        fill
        sizes='min(94vw, 1600px)'
        quality={90}
        loading='eager'
        fetchPriority='high'
        placeholder={thumbnail ? 'empty' : 'blur'}
        style={{ objectFit: 'contain', opacity: showThumbnail ? 0 : 1 }}
        onLoad={() => setLoaded(true)}
      />
    </div>
  )
}
