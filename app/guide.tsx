'use client'
import { useTranslations } from 'next-intl'
import { useActivities } from './localized'
import { TierBoard } from './tier-board'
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
  tiers,
  filterPicks,
  hasPin,
  parseProgress,
  mapHash,
  listHash,
  readRoute,
  type View,
  type Activity
} from '../lib/activities'
import { Card, loadMap, preloadMap } from './card'

function LoadingMap() {
  const t = useTranslations('guide')

  return (
    <div role='status' className='loading'>
      {t('loading')}
    </div>
  )
}

const Atlas = dynamic(loadMap, { ssr: false, loading: LoadingMap })

const key = 'leonida-progress-v3'

const filterGroups = [
  {
    label: 'Category',
    options: ['Story', 'Comedy', 'Mystery', 'Secrets', 'Action']
  },
  { label: 'Tier', options: tiers.map((tier) => tier + '-tier') },
  {
    label: 'Collection',
    options: ['Collectibles', 'Trips', 'Chaos', 'Chance events', 'Reddit finds']
  }
]

function scrollViews() {
  document.getElementById('views')?.scrollIntoView()
}

export default function Guide({
  hero,
  scope,
  mapFirst,
  children
}: {
  scope?: string[]
  mapFirst: boolean
  hero: ReactNode
  children: ReactNode
}) {
  const t = useTranslations('guide')
  const activities = useActivities()
  const [collection, setCollection] = useState('All picks')
  const [query, setQuery] = useState('')
  const deferred = useDeferredValue(query)
  const [hide, setHide] = useState(false)
  const [done, setDone] = useState(() => new Set<string>())
  const [failed, setFailed] = useState(false)
  const [photo, preview] = useState<PhotoPreview | null>(null)

  const [route, setRoute] = useState<{
    view: View
    pick: Activity | null
    ready?: boolean
    linked?: boolean
  }>({
    view: mapFirst ? 'map' : 'list',
    pick: null
  })

  const main = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const exclude = hide ? done : undefined

  const catalog = useMemo(
    () =>
      scope ? activities.filter((t) => scope.includes(t.shortId)) : activities,
    [activities, scope]
  )

  const choices = useMemo(
    () =>
      filterGroups
        .map(({ label, options }) => ({
          label,
          options: options.filter((option) => {
            const size = filterPicks(option, '', undefined, catalog).length
            return size > 0 && size < catalog.length
          })
        }))
        .filter((group) => group.options.length),
    [catalog]
  )

  const items = useMemo(
    () => filterPicks(collection, deferred, exclude, catalog),
    [collection, deferred, exclude, catalog]
  )

  const mapItems = useMemo(() => items.filter(hasPin), [items])
  const isMap = route.view === 'map'
  const count = isMap ? mapItems.length : items.length
  const listOnly = items.length - count
  const place = isMap ? findPlace(deferred) : undefined

  const active = route.pick
    ? (items.find((item) => item.shortId === route.pick?.shortId) ?? null)
    : null

  const selected = active && hasPin(active) ? active : null

  function clear() {
    setCollection('All picks')
    setQuery('')
    setHide(false)
  }

  const isVisible = useEffectEvent((pick: Activity) =>
    items.some((item) => item.shortId === pick.shortId)
  )

  useEffect(() => {
    function sync() {
      try {
        setDone(parseProgress(localStorage.getItem(key)))
      } catch {
        setFailed(true)
      }
    }

    function hashChanged() {
      const next = readRoute(location.hash, mapFirst)
      if (next.pick && !isVisible(next.pick)) clear()

      setRoute({
        ...next,
        linked: next.view === 'list' && !!next.pick,
        ready: true
      })

      if (next.view === 'map' && location.hash)
        requestAnimationFrame(scrollViews)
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

  function choose(pick: Activity | null) {
    setRoute({ view: 'map', pick, ready: true })
  }

  useEffect(() => {
    if (!route.ready || route.view !== 'map') return
    const canonical = mapFirst && !route.pick ? '' : mapHash(route.pick)

    if (location.hash !== canonical)
      history.replaceState(
        history.state,
        '',
        location.pathname + location.search + canonical
      )
  }, [route, mapFirst])

  useEffect(() => {
    if (!route.linked) return

    if (active) {
      const card = document.getElementById(listHash(active).slice(1))
      card?.focus({ preventScroll: true })
      card?.scrollIntoView({ block: 'start' })
    } else if (!route.pick) {
      history.replaceState(
        history.state,
        '',
        location.pathname + location.search + (mapFirst ? '#list' : '')
      )
    }
  }, [route, active, mapFirst])

  if (route.pick && !active && deferred === query)
    setRoute({ ...route, pick: null })

  function switchMode(view: View) {
    if (view === route.view) return

    // Keep the browser from clamping the current scroll offset when the
    // shorter view replaces the list, including while the map is loading.
    const page = main.current

    if (page) {
      const top = page.getBoundingClientRect().top
      page.style.minHeight = top < 0 ? `calc(100dvh + ${-top}px)` : ''
    }

    if (view !== 'map') {
      const hash = view === 'tiers' ? '#tiers' : mapFirst ? '#list' : ''

      history.replaceState(
        history.state,
        '',
        location.pathname + location.search + hash
      )
    }

    setRoute({ view, pick: selected, ready: true })
  }

  useEffect(() => {
    if (photo) dialog.current?.showModal()
  }, [photo])

  return (
    <>
      <main ref={main}>
        <div className='guideIntro'>
          {hero}
          <div className='progress'>
            <button
              type='button'
              popoverTarget='progressMenu'
              title={hide ? t('hidden') : t('options')}
            >
              <b aria-live='polite'>
                {done.size} / {activities.length} {t('done')}
              </b>
              {hide && (
                <>
                  <span className='sr'>{t('hidden')}</span>
                  <svg
                    aria-hidden='true'
                    viewBox='0 0 24 24'
                    width='16'
                    height='16'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    strokeLinecap='round'
                  >
                    <path d='M3 3l18 18M10 5c5-1 9 2 12 7l-3 4M6 6.5Q3 9 2 12q6 10 15 5.5M9.9 9.9a3 3 0 0 0 4.2 4.2' />
                  </svg>
                </>
              )}
              <svg
                aria-hidden='true'
                viewBox='0 0 16 16'
                width='16'
                height='16'
              >
                <path
                  d='m4 6 4 4 4-4'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
            </button>
            <progress
              max={activities.length}
              value={done.size}
              aria-label={t('progress')}
            />
            <div id='progressMenu' popover='auto'>
              <label>
                <input
                  type='checkbox'
                  checked={hide}
                  onChange={(e) => setHide(e.target.checked)}
                />
                {t('hide')}
              </label>
            </div>
          </div>
        </div>
        <nav id='views' aria-label={t('filters')}>
          <div className='switch' role='group' aria-label={t('view')}>
            <button
              type='button'
              aria-pressed={route.view === 'list'}
              onClick={() => switchMode('list')}
            >
              <svg aria-hidden='true' viewBox='0 0 20 20'>
                <path d='M7 5h11M7 10h11M7 15h11M2 5h1M2 10h1M2 15h1' />
              </svg>
              {t('list')}
            </button>
            <button
              type='button'
              aria-pressed={isMap}
              onPointerEnter={preloadMap}
              onFocus={preloadMap}
              onClick={() => switchMode('map')}
            >
              <svg aria-hidden='true' viewBox='0 0 20 20'>
                <path d='M2 5l5-2 6 2 5-2v12l-5 2-6-2-5 2zM7 3v12M13 5v12' />
              </svg>
              {t('map')}
            </button>
            <button
              type='button'
              id='tiersToggle'
              aria-pressed={route.view === 'tiers'}
              onClick={() => switchMode('tiers')}
            >
              <svg aria-hidden='true' viewBox='0 0 20 20'>
                <path d='M2 4h16M2 10h12M2 16h8' strokeWidth='3' />
              </svg>
              {t('tiers')}
            </button>
          </div>
          <div className='tools'>
            <div className='searchField'>
              <svg viewBox='0 0 20 20' aria-hidden='true'>
                <circle cx='8.5' cy='8.5' r='6' />
                <path d='m13 13 5 5' />
              </svg>
              <input
                type='search'
                placeholder={t('search') + '…'}
                aria-label={t('search')}
                value={query}
                onChange={(e) => {
                  if (isMap && route.pick) choose(null)
                  setQuery(e.target.value)
                }}
              />
            </div>
            <select
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
              aria-label={t('type')}
            >
              <option value='All picks'>{t('allPicks')}</option>
              {choices.map((group) => (
                <optgroup key={group.label} label={t(group.label)}>
                  {group.options.map((option) => (
                    <option value={option} key={option}>
                      {group.label === 'Tier'
                        ? t('tierName', { tier: option.slice(0, 1) })
                        : t(option)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </nav>
        {isMap ? (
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
        {failed ? <p role='status'>{t('storage')}</p> : null}
        <span role='status' className='sr'>
          {place ? t('location') + ' · ' + place[0] + '. ' : ''}
          {place || items.length !== catalog.length
            ? t(isMap ? 'mapResults' : 'results') + ' · ' + count
            : ''}
          {listOnly && items.length !== catalog.length
            ? '. ' + t('more') + ' · ' + listOnly
            : ''}
        </span>
        {route.view === 'tiers' ? (
          <TierBoard
            items={items}
            done={done}
            toggle={toggle}
            preview={preview}
          />
        ) : route.view === 'list' ? (
          <div className='grid'>
            {items.map((pick, i) => (
              <Card
                key={pick.shortId}
                pick={pick}
                listIndex={i < 3 ? i : undefined}
                expanded={pick === active}
                checked={done.has(pick.shortId)}
                toggle={toggle}
                preview={preview}
              />
            ))}
          </div>
        ) : null}
        {isMap && items.length > 0 && !mapItems.length && !place ? (
          <p>
            {t('anywhere')}{' '}
            <button type='button' id='clear' onClick={() => switchMode('list')}>
              {t('viewList')}
            </button>
          </p>
        ) : null}
        {!items.length && !place ? (
          <p>
            {t('empty')}{' '}
            <button type='button' id='clear' onClick={clear}>
              {t('showAll')}
            </button>
          </p>
        ) : null}
        {children}
      </main>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events -- Native modal provides Escape and a focusable close button; this handler also dismisses clicks outside links. */}
      <dialog
        className='lightbox'
        ref={dialog}
        aria-label={t('preview')}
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
              <button type='button' aria-label={t('closeImage')}>
                ×
              </button>
            </div>
          </>
        ) : null}
      </dialog>
    </>
  )
}
