import { ResultImage, type PhotoPreview } from './result-image'
import { memo, type CSSProperties } from 'react'
import { entryKey, mapHash, type Activity } from '../lib/activities'

const directions: Record<string, string> = {
  '↑': 'up',
  '↓': 'down',
  '←': 'left',
  '→': 'right'
}

export const external = { target: '_blank', rel: 'noopener noreferrer' }
export const loadMap = () => import('./atlas')

// Hover and focus warm the map; actual navigation owns import errors.
export const preloadMap = () => loadMap().catch(() => undefined)

export const Card = memo(function Card({
  pick: t,
  checked,
  toggle,
  preview,
  close,
  expanded = false,
  listIndex
}: {
  pick: Activity
  checked: boolean
  toggle: (id: string) => void
  preview: (photo: PhotoPreview) => void
  close?: () => void
  expanded?: boolean
  listIndex?: number
}) {
  return (
    <article id={'pick-' + entryKey(t)} className={checked ? 'done' : ''}>
      <div className='cardIntro'>
        <button
          type='button'
          className='photo'
          onClick={(event) => {
            const image = event.currentTarget.querySelector('img')

            preview({
              pick: t,
              thumbnail: image?.naturalWidth ? image.currentSrc : ''
            })
          }}
          style={{ '--zoom': t.zoom } as CSSProperties}
          aria-label={'Enlarge image of ' + t.title}
        >
          <ResultImage
            pick={t}
            mode={close ? 'map' : 'list'}
            index={listIndex}
          />
        </button>
        <span className='tier' data-tier={t.tier}>
          {t.tier === 'S' && (
            <svg
              aria-hidden='true'
              viewBox='0 0 20 20'
              width='14'
              height='14'
              fill='currentColor'
            >
              <path d='M10 0 13 6.5 20 7.5 15 12.5 16.2 19.5 10 16 3.8 19.5 5 12.5 0 7.5 7 6.5Z' />
            </svg>
          )}
          {t.tier}-tier
        </span>
        <div className='meta'>
          <span>{t.cat}</span>
          {t.area}
          {t.chance ? ' · Chance' : ''}
        </div>
        <h2>{t.title}</h2>
        <p>{t.why}</p>
      </div>
      <div className='actions'>
        <div className='actionTools'>
          {!close && t.pin && (
            <a
              className='gopin'
              href={mapHash(t)}
              onPointerEnter={preloadMap}
              onFocus={preloadMap}
              aria-label={'Show ' + t.title + ' on map'}
            >
              <svg aria-hidden='true' viewBox='0 0 20 20'>
                <path d='M17 8c0 5-7 11-7 11S3 13 3 8a7 7 0 1 1 14 0Z' />
                <circle cx='10' cy='8' r='2.5' />
              </svg>
              Map
            </a>
          )}
          <label className='mark'>
            <input
              type='checkbox'
              aria-label={'Mark done · ' + t.title}
              checked={checked}
              onChange={() => toggle(t.shortId)}
            />
            <svg aria-hidden='true' viewBox='0 0 16 16'>
              <path
                d='M3 8.2 6.4 11.5 13 4.5'
                fill='none'
                stroke='currentColor'
                strokeWidth='2.35'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
            </svg>
            <span>{checked ? 'Done' : 'Mark done'}</span>
          </label>
        </div>
        <details open={close || expanded ? true : undefined}>
          <summary>Where to start</summary>
          {close && t.pin ? (
            <div className='meta pinLocation'>
              <span>{t.pin.kind === 'Start' ? 'Activity' : t.pin.kind}</span>
              {t.pin.label}
            </div>
          ) : null}
          <p>{t.start}</p>
          {t.codes ? (
            <>
              <dl className='cheats'>
                {t.codes.map(({ name, sequence }) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>
                      <span className='sr'>
                        {sequence
                          .split('')
                          .map((arrow) => directions[arrow])
                          .join(', ')}
                      </span>
                      <span aria-hidden='true'>
                        {sequence.split('').map((arrow, i) => (
                          <kbd key={i}>{arrow}</kbd>
                        ))}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p>{t.hint}</p>
            </>
          ) : t.hint ? (
            <details className='hint'>
              <summary>{t.hintTitle}</summary>
              <p>{t.hint}</p>
            </details>
          ) : null}
          <div className='refs'>
            {t.links.map(([label, url]) => (
              <a key={url} {...external} href={url}>
                {label} ↗
              </a>
            ))}
          </div>
        </details>
      </div>
      {close ? (
        <button
          type='button'
          className='closePick'
          aria-label='Close card'
          onClick={close}
        >
          ×
        </button>
      ) : null}
    </article>
  )
})
