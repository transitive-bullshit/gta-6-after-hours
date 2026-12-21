'use client'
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
      setCanReset
    )

    atlas.current = map

    return () => {
      map.dispose()
      atlas.current = null
    }
  }, [])

  useLayoutEffect(() => {
    atlas.current?.update(items, selected, done, query)
  }, [items, selected, done, query])

  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0
  }, [selected])

  return (
    <>
      <div className='maptools'>
        <button
          type='button'
          id='fit'
          disabled={!canReset}
          onClick={() => atlas.current?.fitPins()}
        >
          Reset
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
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Leaflet keyboard controls need a focusable map region.
            tabIndex={0}
          />
          <div ref={names} id='names' aria-hidden='true' />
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
