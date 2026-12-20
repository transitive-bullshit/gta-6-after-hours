'use client'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { MappedActivity as Activity } from '../lib/activities'
import { findPlace } from '../lib/places'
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
  const container = useRef<HTMLDivElement>(null)
  const names = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const atlas = useRef<ReturnType<typeof createAtlas> | null>(null)
  const choose = useRef(onSelect)
  const [labels, setLabels] = useState(true)

  useLayoutEffect(() => {
    choose.current = onSelect
  }, [onSelect])

  useLayoutEffect(() => {
    if (!container.current || !names.current) return

    const map = createAtlas(container.current, names.current, (t) =>
      choose.current(t)
    )

    atlas.current = map

    return () => {
      map.dispose()
      atlas.current = null
    }
  }, [])

  useLayoutEffect(() => {
    atlas.current?.update(items, selected, done, query)
  }, [items, selected, done, labels, query])

  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0
  }, [selected])

  return (
    <>
      <div className='maptools'>
        <button id='fit' onClick={() => atlas.current?.fitPins()}>
          Reset
        </button>
        <button
          id='labels'
          aria-pressed={labels}
          onClick={() => setLabels((value) => !value)}
        >
          Names
        </button>
      </div>
      <section
        id='atlas'
        className={selected ? 'withPick' : ''}
        aria-label='Activity map'
      >
        <div className='mapbox'>
          <div
            ref={container}
            id='leonida'
            role='region'
            aria-label='Interactive map of Leonida'
            tabIndex={0}
          />
          <div
            ref={names}
            id='names'
            aria-hidden='true'
            data-muted={!labels}
            hidden={!labels && !findPlace(query)}
          />
          <div className='legend'>
            <span>Group</span>
            <span>Activity</span>
            <span>Area or suggestion</span>
          </div>
        </div>
        {selected ? (
          <div ref={panel} id='picked' aria-live='polite'>
            {children}
          </div>
        ) : null}
      </section>
    </>
  )
}
