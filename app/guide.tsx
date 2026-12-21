'use client'
import { findPlace } from '../lib/places'
import dynamic from 'next/dynamic'
import { LightboxImage, type PhotoPreview } from './result-image'
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react'
import {
  activities,
  filterPicks,
  hasPin,
  parseProgress,
  mapHash,
  readRoute,
  type Activity
} from '../lib/activities'
import { Card, loadMap, preloadMap } from './card'

const Atlas = dynamic(loadMap, {
  ssr: false,
  loading: () => (
    <div role='status' className='loading'>
      Loading Leonida…
    </div>
  )
})

const key = 'leonida-progress-v3'
const categories = ['All', 'Story', 'Comedy', 'Mystery', 'Secrets', 'Action']

const collections = [
  'All picks',
  'S-tier',
  'Collectibles',
  'Trips',
  'Chaos',
  'Chance events',
  'Reddit finds'
]

function scrollViews() {
  document.getElementById('views')?.scrollIntoView()
}

export default function Guide({
  hero,
  navigation,
  scope,
  mapFirst,
  children
}: {
  navigation: ReactNode
  scope?: string[]
  mapFirst: boolean
  hero: ReactNode
  children: ReactNode
}) {
  const [category, setCategory] = useState('All')
  const [collection, setCollection] = useState('All picks')
  const [query, setQuery] = useState('')
  const deferred = useDeferredValue(query)
  const [hide, setHide] = useState(false)
  const [done, setDone] = useState(() => new Set<string>())
  const [failed, setFailed] = useState(false)
  const [photo, preview] = useState<PhotoPreview | null>(null)

  const [route, setRoute] = useState<{
    map: boolean
    pick: Activity | null
    ready?: boolean
  }>({
    map: mapFirst,
    pick: null
  })

  const main = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const exclude = hide ? done : undefined

  const catalog = useMemo(
    () =>
      scope ? activities.filter((t) => scope.includes(t.shortId)) : activities,
    [scope]
  )

  const choices = useMemo(
    () => ({
      categories: categories.filter(
        (c) => c === 'All' || catalog.some((t) => t.cat === c)
      ),
      collections: collections.filter((c) => {
        if (c === 'All picks') return true
        const size = filterPicks('All', c, '', undefined, catalog).length
        return size > 0 && size < catalog.length
      })
    }),
    [catalog]
  )

  const items = useMemo(
    () => filterPicks(category, collection, deferred, exclude, catalog),
    [category, collection, deferred, exclude, catalog]
  )

  const mapItems = useMemo(() => items.filter(hasPin), [items])
  const count = route.map ? mapItems.length : items.length
  const listOnly = items.length - count
  const place = route.map ? findPlace(deferred) : undefined

  const selected =
    route.pick && hasPin(route.pick) && items.includes(route.pick)
      ? route.pick
      : null

  function clear() {
    setCategory('All')
    setCollection('All picks')
    setQuery('')
    setHide(false)
  }

  const isVisible = useEffectEvent((pick: Activity) => items.includes(pick))

  useEffect(() => {
    function sync() {
      try {
        setDone(parseProgress(localStorage.getItem(key)))
      } catch {
        setFailed(true)
      }
    }

    function hashChanged() {
      const next = readRoute(location.hash)
      if (next.pick && !isVisible(next.pick)) clear()

      setRoute({
        ...next,
        map: next.map || (mapFirst && !location.hash),
        ready: true
      })

      if (next.map) requestAnimationFrame(scrollViews)
    }

    hashChanged()
    sync()
    window.addEventListener('hashchange', hashChanged)
    window.addEventListener('storage', sync)

    return () => {
      window.removeEventListener('hashchange', hashChanged)
      window.removeEventListener('storage', sync)
    }
  }, [mapFirst])

  const toggle = useCallback(
    (id: string) => {
      const next = new Set(done)

      if (next.has(id)) next.delete(id)
      else next.add(id)

      setDone(next)

      try {
        localStorage.setItem(key, JSON.stringify([...next]))
      } catch {
        setFailed(true)
      }
    },
    [done]
  )

  function navigate(map: boolean, pick: Activity | null) {
    setRoute({ map, pick, ready: true })

    if (!map)
      history.replaceState(
        null,
        '',
        location.pathname + location.search + (mapFirst ? '#list' : '')
      )
  }

  function choose(t: Activity | null) {
    navigate(true, t)
  }

  useEffect(() => {
    if (!route.map) return
    const canonical = mapFirst && !route.pick ? '' : mapHash(route.pick)
    // Leave incoming deep links intact until the first hash read has run.
    if (!route.ready) return

    if (location.hash !== canonical)
      history.replaceState(
        history.state,
        '',
        location.pathname + location.search + canonical
      )
  }, [route, mapFirst])

  if (route.pick && !selected && deferred === query)
    setRoute({ map: route.map, pick: null, ready: true })

  function switchMode(map: boolean) {
    if (map === route.map) return

    // Keep the browser from clamping the current scroll offset when the
    // shorter view replaces the list, including while the map is loading.
    const page = main.current

    if (page) {
      const top = page.getBoundingClientRect().top
      page.style.minHeight = top < 0 ? `calc(100dvh + ${-top}px)` : ''
    }

    navigate(map, selected)
  }

  useEffect(() => {
    if (photo) dialog.current?.showModal()
  }, [photo])

  return (
    <>
      <header>
        <a href='/' className='logo' aria-label='Leonida After Hours home'>
          <i>VI</i>
          <b>GTA VI</b>
        </a>
        {navigation}
        <div className='progress'>
          <b aria-live='polite'>
            {done.size} / {activities.length} done
          </b>
          <progress
            max={activities.length}
            value={done.size}
            aria-label='Checklist progress'
          />
        </div>
      </header>
      <main ref={main}>
        {hero}
        <nav aria-label='Guide filters'>
          <div className='tabs'>
            {choices.categories.map((c) => (
              <button
                type='button'
                key={c}
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className='tools'>
            <div className='searchField'>
              <svg viewBox='0 0 20 20' aria-hidden='true'>
                <circle cx='8.5' cy='8.5' r='6' />
                <path d='m13 13 5 5' />
              </svg>
              <input
                type='search'
                placeholder='Search the guide…'
                aria-label='Search the guide'
                value={query}
                onChange={(e) => {
                  if (route.map && route.pick) choose(null)
                  setQuery(e.target.value)
                }}
              />
            </div>
            <select
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
              aria-label='Collection'
            >
              {choices.collections.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <label>
              <input
                type='checkbox'
                checked={hide}
                onChange={(e) => setHide(e.target.checked)}
              />
              Hide done
            </label>
          </div>
        </nav>
        <div id='views'>
          <div className='switch' role='group' aria-label='Guide view'>
            <button
              type='button'
              aria-pressed={!route.map}
              onClick={() => switchMode(false)}
            >
              <svg aria-hidden='true' viewBox='0 0 20 20'>
                <path d='M7 5h11M7 10h11M7 15h11M2 5h1M2 10h1M2 15h1' />
              </svg>
              List
            </button>
            <button
              type='button'
              aria-pressed={route.map}
              onPointerEnter={preloadMap}
              onFocus={preloadMap}
              onClick={() => switchMode(true)}
            >
              <svg aria-hidden='true' viewBox='0 0 20 20'>
                <path d='M2 5l5-2 6 2 5-2v12l-5 2-6-2-5 2zM7 3v12M13 5v12' />
              </svg>
              Map
            </button>
          </div>
          {route.map ? (
            <Atlas
              query={deferred}
              items={mapItems}
              selected={selected}
              done={done}
              onSelect={choose}
            >
              {selected ? (
                <Card
                  key={selected.shortId}
                  pick={selected}
                  checked={done.has(selected.shortId)}
                  toggle={toggle}
                  preview={preview}
                  close={() => choose(null)}
                />
              ) : null}
            </Atlas>
          ) : null}
        </div>
        {failed ? (
          <p role='status'>Session only · storage unavailable</p>
        ) : null}
        <span role='status' className='sr'>
          {place ? 'Map location ' + place[0] + '. ' : ''}
          {place || items.length !== catalog.length
            ? count +
              (count === 1 ? ' match' : ' matches') +
              (route.map ? ' on the map' : '')
            : ''}
          {listOnly && items.length !== catalog.length
            ? '. ' + listOnly + ' more in List view.'
            : ''}
        </span>
        {!route.map ? (
          <div className='grid'>
            {items.map((pick, i) => (
              <Card
                key={pick.shortId}
                pick={pick}
                rank={catalog.indexOf(pick) + 1}
                listIndex={i < 3 ? i : undefined}
                expanded={pick === selected}
                checked={done.has(pick.shortId)}
                toggle={toggle}
                preview={preview}
              />
            ))}
          </div>
        ) : null}
        {route.map && items.length > 0 && !mapItems.length && !place ? (
          <p>
            This activity works anywhere.{' '}
            <button type='button' id='clear' onClick={() => switchMode(false)}>
              View in List
            </button>
          </p>
        ) : null}
        {!items.length && !place ? (
          <p>
            No matches.{' '}
            <button type='button' id='clear' onClick={clear}>
              Show all {catalog.length}
            </button>
          </p>
        ) : null}
        {children}
      </main>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events -- Native modal provides Escape and a focusable close button; this handler also dismisses clicks outside links. */}
      <dialog
        ref={dialog}
        aria-label='Image preview'
        onClose={() => preview(null)}
        onClick={(e) => {
          if (!(e.target instanceof HTMLAnchorElement)) dialog.current?.close()
        }}
      >
        {photo ? (
          <>
            <LightboxImage key={photo.pick.img} {...photo} />
            <div>
              <span>{photo.pick.title}</span>
              <button type='button' aria-label='Close image'>
                ×
              </button>
            </div>
          </>
        ) : null}
      </dialog>
    </>
  )
}
