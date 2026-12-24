'use client'
import { useTranslations } from 'next-intl'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { MappedActivity as Activity } from '../lib/activities'
import { createAtlas } from './atlas-map'

interface Props {
  query: string
  items: Activity[]
  selected: Activity | null
  done: Set<string>
  onSelect: (pick: Activity | null) => void
  children: ReactNode
}

export default function Atlas({
  query,
  items,
  selected,
  done,
  onSelect,
  children
}: Props) {
  const t = useTranslations('guide')
  const container = useRef<HTMLDivElement>(null)
  const names = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const atlas = useRef<ReturnType<typeof createAtlas> | null>(null)
  const choose = useRef(onSelect)
  const [canReset, setCanReset] = useState(false)

  useLayoutEffect(() => {
    choose.current = onSelect
  }, [onSelect])

  useLayoutEffect(() => {
    if (!container.current || !names.current) return

    const map = createAtlas(
      container.current,
      names.current,
      (t) => choose.current(t),
      setCanReset,
      {
        zoomInTitle: t('zoomIn'),
        zoomOutTitle: t('zoomOut'),
        clusterLabel: (count) => t('zoom', { count })
      }
    )

    atlas.current = map

    return () => {
      map.dispose()
      atlas.current = null
    }
  }, [t])

  useLayoutEffect(() => {
    atlas.current?.update(items, selected, done, query)
  }, [items, selected, done, query, t])

  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0
  }, [selected])

  return (
    <section
      id='atlas'
      className={selected ? 'withPick' : ''}
      aria-label={t('activityMap')}
    >
      <div className='mapbox'>
        <div
          ref={container}
          id='leonida'
          role='region'
          aria-label={t('interactiveMap')}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Leaflet keyboard controls need a focusable map region.
          tabIndex={0}
        />
        <div ref={names} id='names' aria-hidden='true' />
        <div className='maptools'>
          <button
            type='button'
            id='fit'
            disabled={!canReset}
            onClick={() => atlas.current?.fitPins()}
          >
            {t('reset')}
          </button>
        </div>
        <div className='legend'>
          <span>{t('group')}</span>
          <span>{t('activity')}</span>
          <span>{t('area')}</span>
        </div>
      </div>
      {selected ? (
        <div ref={panel} id='picked' aria-live='polite'>
          {children}
        </div>
      ) : null}
    </section>
  )
}
