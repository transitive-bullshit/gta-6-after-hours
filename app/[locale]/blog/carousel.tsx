'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import styles from './blog.module.css'

export function Carousel({
  slides,
  labels,
  showCaptions
}: {
  labels: Record<'photoGuide' | 'carousel' | 'slides' | 'prev' | 'next', string>
  showCaptions: boolean
  slides: { src: string; alt: string }[]
}) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const target = useRef<number | null>(null)

  function resumeTracking() {
    target.current = null
  }

  function move(step: number) {
    const el = track.current
    if (!el) return

    const next = Math.max(
      0,
      Math.min(slides.length - 1, (target.current ?? index) + step)
    )

    target.current = next
    setIndex(next)
    el.scrollTo({ left: next * el.clientWidth })
  }

  return (
    <section
      className={styles.gallery}
      aria-label={labels.photoGuide}
      aria-roledescription={labels.carousel}
    >
      <div
        dir='ltr'
        ref={track}
        role='group'
        aria-label={labels.slides}
        className={styles.track}
        onPointerDown={resumeTracking}
        onWheel={resumeTracking}
        onScrollEnd={resumeTracking}
        onScroll={({ currentTarget: el }) =>
          target.current === null &&
          setIndex(
            Math.max(
              0,
              Math.min(
                slides.length - 1,
                Math.round(el.scrollLeft / el.clientWidth)
              )
            )
          )
        }
      >
        {slides.map(({ src, alt }, i) => (
          <div
            key={src + i}
            className={showCaptions ? styles.translated : styles.slide}
          >
            <Image
              src={src}
              alt={showCaptions ? '' : alt}
              unoptimized={showCaptions && i === slides.length - 1}
              width={1080}
              height={1350}
              sizes='(max-width: 540px) 92vw, 490px'
              preload={i === 0}
            />
            {showCaptions && <div dir='auto'>{alt}</div>}
          </div>
        ))}
      </div>
      <div dir='ltr' className={styles.controls}>
        <button
          type='button'
          aria-label={labels.prev}
          disabled={index === 0}
          onClick={() => move(-1)}
        >
          ←
        </button>
        <small aria-live='polite' aria-atomic='true'>
          {index + 1} / {slides.length}
        </small>
        <button
          type='button'
          aria-label={labels.next}
          disabled={index === slides.length - 1}
          onClick={() => move(1)}
        >
          →
        </button>
      </div>
    </section>
  )
}
