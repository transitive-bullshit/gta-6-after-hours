import { GuideNotes, GuideNavigation } from './guide-links'
import { guidePicks, topics, type GuideKey } from './topics'
import { ViewTransition } from 'react'
import { StructuredData } from './structured-data'
import { description } from './description'
import Link from 'next/link'
import { titleFont } from './title-font'
import { preload } from 'react-dom'
import { overview } from '../lib/tiles'
import Guide from './guide'

export function GuidePage({ page }: { page: GuideKey }) {
  const topic = page === 'guide' ? null : topics[page]
  const picks = guidePicks(page)
  const [title, accent] = topic?.heading ?? ['Leonida', 'After Hours']

  preload(overview, {
    as: 'image',
    fetchPriority: page === 'map' ? 'high' : 'low'
  })

  return (
    <>
      <StructuredData page={page} />
      <Guide
        key={page}
        navigation={<GuideNavigation page={page} />}
        mapFirst={page === 'map'}
        scope={
          topic && page !== 'map' ? picks.map((p) => p.shortId) : undefined
        }
        hero={
          <div className={topic ? 'hero topicHero' : 'hero'}>
            <ViewTransition default='none' enter='guide-title'>
              <h1 className={titleFont.className}>
                {title} <em>{accent}</em>
              </h1>
            </ViewTransition>
            <p>{topic?.intro ?? description}</p>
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
        <footer className='foot'>
          <Link href='/blog'>Blog</Link>
          <Link href='/about'>About &amp; credits</Link>
          <div className='socialLinks'>
            <a
              href='https://github.com/transitive-bullshit/gta-6-after-hours'
              aria-label='GTA 6 After Hours on GitHub'
              target='_blank'
              rel='noopener noreferrer'
            >
              <svg
                aria-hidden='true'
                width='22'
                height='22'
                viewBox='0 0 16 16'
                fill='currentColor'
              >
                <path d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 3.86c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z' />
              </svg>
            </a>
            <a
              href='https://x.com/transitive_bs'
              aria-label='@transitive_bs on X'
              target='_blank'
              rel='noopener noreferrer'
            >
              <svg
                aria-hidden='true'
                width='20'
                height='20'
                viewBox='0 0 24 24'
                fill='currentColor'
              >
                <path d='M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932Zm-1.29 19.49h2.039L6.486 3.24H4.298Z' />
              </svg>
            </a>
          </div>
        </footer>
      </Guide>
    </>
  )
}
