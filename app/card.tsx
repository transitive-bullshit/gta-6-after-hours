import Image from 'next/image'
import { memo, type CSSProperties } from 'react'
import type { Activity } from '../lib/activities'

export const external = { target: '_blank', rel: 'noopener noreferrer' }
export const loadMap = () => import('./atlas')
export const Card = memo(function Card({
  pick: t,
  checked,
  toggle,
  preview,
  close,
  priority = false
}: {
  pick: Activity
  checked: boolean
  toggle: (id: number) => void
  preview: (t: Activity) => void
  close?: () => void
  priority?: boolean
}) {
  const best = t.rank <= 5

  return (
    <article id={'pick-' + t.rank} className={checked ? 'done' : ''}>
      <button
        className='photo'
        onClick={() => preview(t)}
        style={{ '--zoom': t.zoom } as CSSProperties}
        aria-label={'Enlarge image of ' + t.title}
      >
        <Image
          src={t.img}
          alt={t.title}
          fill
          quality={82}
          sizes={
            close
              ? '(max-width: 899px) 92vw, 410px'
              : '(max-width: 680px) 92vw, (max-width: 990px) 45vw, (max-width: 1304px) 30vw, 386px'
          }
          preload={priority}
        />
        {!close ? (
          <span className={'rank ' + (best ? 'best' : '')}>
            {String(t.rank).padStart(2, '0')}
            {best ? ' ★ TOP PICK' : ''}
          </span>
        ) : null}
      </button>
      <div className='meta'>
        <span>{t.cat}</span>
        {t.area}
        {t.chance ? ' · Chance' : ''}
      </div>
      <h2>{t.title}</h2>
      <p>{t.why}</p>
      <div className='actions'>
        <a
          className='gopin'
          href={'#map/' + t.rank}
          {...external}
          onPointerEnter={loadMap}
          onFocus={loadMap}
          aria-label={'Map for ' + t.title + ' (opens in new tab)'}
        >
          Map ↗
        </a>
        <label className='mark'>
          <input
            type='checkbox'
            aria-label={'Mark done · ' + t.title}
            checked={checked}
            onChange={() => toggle(t.id)}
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
          <span />
        </label>
        <details open={close ? true : undefined}>
          <summary>Where to start</summary>
          {close ? (
            <div className='meta pinLocation'>
              <span>{t.pin.kind === 'Start' ? 'Activity' : t.pin.kind}</span>
              {t.pin.label}
            </div>
          ) : null}
          <p>{t.start}</p>
          {t.hint ? (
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
        <button className='closePick' aria-label='Close card' onClick={close}>
          ×
        </button>
      ) : null}
    </article>
  )
})
