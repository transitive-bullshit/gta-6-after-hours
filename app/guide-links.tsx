import Link from 'next/link'
import { GuideTabs } from './guide-tabs'
import { useLocale, useTranslations } from 'next-intl'
import { hasPin, mapHash } from '../lib/activities'
import { author } from './site'
import { topicSlugs, type GuideKey } from './topics'
import { localPath } from './i18n'
import { useActivities, useTopics } from './localized'

export function GuideNavigation() {
  const locale = useLocale()
  const t = useTranslations('guide')
  const topics = useTopics()

  const items = (['guide', ...topicSlugs] as const).map((key) => ({
    key,
    href: localPath(locale, key === 'guide' ? '/' : '/' + key),
    label: key === 'guide' ? t('allPicks') : topics[key].label
  }))

  return <GuideTabs guides={t('guides')} items={items} />
}

export function GuideNotes({ page }: { page: GuideKey }) {
  const locale = useLocale()
  const t = useTranslations('guide')
  const topics = useTopics()
  const activities = useActivities()

  const links = {
    home: (text: React.ReactNode) => (
      <Link href={localPath(locale, '/')}>{text}</Link>
    ),
    map: (text: React.ReactNode) => (
      <Link href={localPath(locale, '/map')}>{text}</Link>
    ),
    quests: (text: React.ReactNode) => (
      <Link href={localPath(locale, '/best-side-quests')}>{text}</Link>
    ),
    eggs: (text: React.ReactNode) => (
      <Link href={localPath(locale, '/easter-eggs')}>{text}</Link>
    ),
    secrets: (text: React.ReactNode) => (
      <Link href={localPath(locale, '/secrets')}>{text}</Link>
    ),
    encounters: (text: React.ReactNode) => (
      <Link href={localPath(locale, '/random-encounters')}>{text}</Link>
    ),
    checklist: (text: React.ReactNode) => (
      <a
        href='https://www.powerpyx.com/gta-6-100-completion-checklist-guide/'
        target='_blank'
        rel='noopener noreferrer'
      >
        {text} ↗
      </a>
    ),
    contact: (text: React.ReactNode) => (
      <a href={author.url} target='_blank' rel='noopener noreferrer'>
        {text} ↗
      </a>
    )
  }

  if (page === 'guide')
    return (
      <section className='guideNotes'>
        <h2>{t('notesTitle')}</h2>
        <p>{t('notesIntro')}</p>
        {['first', 'explore', 'encounter', 'completion', 'feedback'].map(
          (key) => (
            <details key={key}>
              <summary>{t(key + 'Question')}</summary>
              <p>{t.rich(key + 'Answer', links)}</p>
            </details>
          )
        )}
      </section>
    )

  if (page === 'map')
    return (
      <section className='guideNotes'>
        <h2>{t('mapTitle')}</h2>
        <p>{t('mapIntro')}</p>
        <ul>
          {activities
            .filter(hasPin)
            .filter((pick) =>
              ['cb9feb', '8331d8', '0b7402', '4c2559'].includes(pick.shortId)
            )
            .map((pick) => (
              <li key={pick.shortId}>
                {pick.area} · <a href={mapHash(pick)}>{pick.title}</a>
              </li>
            ))}
        </ul>
        <p>{t.rich('mapTip', links)}</p>
      </section>
    )

  const topic = topics[page]

  return (
    <section className='guideNotes'>
      <h2>{topic.advice}</h2>
      <p>{topic.tip}</p>
      <p>{t.rich('topicTip', links)}</p>
    </section>
  )
}
