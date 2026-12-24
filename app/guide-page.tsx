import { GuideNotes } from './guide-links'
import { guidePicks, type GuideKey } from './topics'
import { ViewTransition } from 'react'
import { StructuredData } from './structured-data'
import {
  NextIntlClientProvider,
  useLocale,
  useTranslations,
  useMessages
} from 'next-intl'
import { useTopics } from './localized'
import './guide-i18n.css'
import { titleFont } from './title-font'
import { preload } from 'react-dom'
import { overview } from '../lib/tiles'
import Guide from './guide'

export function GuidePage({ page }: { page: GuideKey }) {
  const t = useTranslations('guide')
  const locale = useLocale()
  const { guide, catalog } = useMessages()
  const topics = useTopics()
  const topic = page === 'guide' ? null : topics[page]
  const picks = guidePicks(page)
  const [title, accent] = topic?.heading ?? ['Leonida', t('afterHours')]

  preload(overview, {
    as: 'image',
    fetchPriority: page === 'map' ? 'high' : 'low'
  })

  return (
    <>
      <StructuredData page={page} />
      <NextIntlClientProvider
        messages={{ guide, catalog: locale === 'en' ? undefined : catalog }}
      >
        <Guide
          key={page}
          mapFirst={page === 'map'}
          scope={
            topic && page !== 'map' ? picks.map((p) => p.shortId) : undefined
          }
          hero={
            <div className={topic ? 'hero topicHero' : 'hero'}>
              <ViewTransition default='none' enter='guide-title'>
                <h1 className={titleFont.className}>
                  {title}
                  {!topic && ['ja', 'ko', 'zh'].includes(locale) ? '' : ' '}
                  <em>{accent}</em>
                </h1>
              </ViewTransition>
              <p>{topic?.intro ?? t('description')}</p>
              <svg viewBox='0 0 420 222' aria-hidden='true'>
                <defs>
                  <linearGradient id='s' x2='0' y2='1'>
                    <stop stopColor='#ffca65' />
                    <stop offset='1' stopColor='#fa5271' />
                  </linearGradient>
                  <path
                    id='p'
                    d='M0 0Q-8 63 16 152H-1Q-14 72-4 0Q-38 18-41 51Q-47 39-41 24L-47 30Q-42 7-9-2Q-38-15-70 10Q-64-4-48-11L-57-10Q-33-25-5-9Q-26-36-55-33Q-43-42-25-36L-31-41Q-10-38 0-12Q5-44 41-48L31-42L45-43Q14-32 5-9Q39-29 68 4L53-2L58 5Q32-12 7-3Q46 1 48 38L40 26L41 33Q31 8 0 0'
                  />
                </defs>
                <circle cx='237' cy='141' r='98' fill='url(#s)' />
                <path
                  stroke='#faf6eb'
                  strokeWidth='5'
                  d='M130 135H340M130 150H340M130 165H340M130 180H340M130 195H340'
                />
                <g fill='#231e36'>
                  <path d='M30 222L114 211V173H131V188H144V153H161V122H166V115H175V123H180V170H192V158H207V183H220V135H225V130H228V107H230V130H235V135H240V187H254V161H276V194L324 190L420 211V222Z' />
                  <use
                    href='#p'
                    transform='translate(346 68) rotate(12) scale(1.04)'
                  />
                  <use
                    href='#p'
                    transform='translate(290 118) rotate(-14) scale(.72)'
                  />
                  <use
                    href='#p'
                    transform='translate(89 143) rotate(-12) scale(.56)'
                  />
                  <path d='M95 61q15-4 23 5q9-13 25-11q-20 5-24 18q-9-11-24-12M162 84q9-3 17 3q7-9 18-8q-13 4-17 14q-6-7-18-9' />
                </g>
              </svg>
            </div>
          }
        >
          <GuideNotes page={page} />
        </Guide>
      </NextIntlClientProvider>
    </>
  )
}
