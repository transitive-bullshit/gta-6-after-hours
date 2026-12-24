import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { tiers, type Activity } from '../lib/activities'
import { Card } from './card'
import { ResultImage, type PhotoPreview } from './result-image'

export function TierBoard({
  items,
  done,
  toggle,
  preview
}: {
  items: Activity[]
  done: Set<string>
  toggle: (id: string) => void
  preview: (photo: PhotoPreview) => void
}) {
  const t = useTranslations('guide')
  const [active, setActive] = useState<Activity | null>(null)
  const board = useRef<HTMLDivElement>(null)
  const originIndex = useRef(0)
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <div className='tierBoard' ref={board}>
        {tiers.map((tier) => {
          const picks = items.filter((item) => item.tier === tier)
          if (!picks.length) return null

          return (
            <section
              key={tier}
              className='tierRow'
              aria-label={t('tierName', { tier })}
            >
              <h2 className='tierRail' data-tier={tier}>
                {tier}
                <small>
                  {t('picks')} · {picks.length}
                </small>
              </h2>
              <div className='tierTiles'>
                {picks.map((pick) => {
                  const checked = done.has(pick.shortId)

                  return (
                    <button
                      type='button'
                      key={pick.shortId}
                      className={checked ? 'done' : ''}
                      title={pick.title}
                      aria-label={
                        pick.shortTitle + (checked ? ', ' + t('done') : '')
                      }
                      aria-haspopup='dialog'
                      onClick={() => {
                        originIndex.current = items.indexOf(pick)
                        setActive(pick)
                        dialog.current?.showModal()
                      }}
                    >
                      <span className='tierThumb'>
                        <ResultImage pick={pick} mode='thumbnail' />
                        {checked && <span aria-hidden='true'>✓</span>}
                      </span>
                      {pick.shortTitle}
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events -- Backdrop clicks supplement Escape and the close button. */}
      <dialog
        className='tierDetail'
        ref={dialog}
        aria-label={active?.title}
        onClose={() => {
          setActive(null)
          if (document.activeElement !== document.body) return

          const buttons = board.current?.querySelectorAll('button')

          const target =
            buttons?.[originIndex.current] ??
            buttons?.[buttons.length - 1] ??
            document.getElementById('tiersToggle')

          target?.focus()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}
      >
        <button
          type='button'
          className='dismiss'
          aria-label={t('closeActivity')}
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        {active && (
          <Card
            key={active.shortId}
            pick={active}
            expanded
            checked={done.has(active.shortId)}
            toggle={toggle}
            preview={preview}
          />
        )}
      </dialog>
    </>
  )
}
