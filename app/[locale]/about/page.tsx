import {
  getMessages,
  getTranslations,
  setRequestLocale
} from 'next-intl/server'
import Link from 'next/link'
import { pageMetadata, author } from '../../site'
import { StructuredData } from '../../structured-data'
import { titleFont } from '../../title-font'
import { localPath } from '../../i18n'
import { localizedActivities } from '../../dictionaries'
import './about.css'

export async function generateMetadata({
  params
}: PageProps<'/[locale]/about'>) {
  const { locale } = await params
  setRequestLocale(locale)
  return pageMetadata('about', locale, await getMessages())
}

function Source({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target='_blank' rel='noopener noreferrer'>
      {children}
    </a>
  )
}

export default async function About({ params }: PageProps<'/[locale]/about'>) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('articles')
  const activities = localizedActivities(await getMessages())

  return (
    <>
      <StructuredData page='about' />
      <main className='about'>
        <h1 className={titleFont.className}>
          {t('about')} <em>&amp; {t('credits')}</em>
        </h1>
        <p>{t('aboutIntro')}</p>
        <p>
          {t('createdBy')} <Source href={author.url}>{author.name}</Source> ·{' '}
          <Source href='https://github.com/transitive-bullshit/gta-6-after-hours'>
            {t('repository')}
          </Source>
        </p>
        <section>
          <h2>{t('map')}</h2>
          <p>
            {t('placeNames')} ·{' '}
            <Source href='https://www.leonidapedia.wiki/downloads/maps'>
              LeonidaPedia
            </Source>
          </p>
          <p>
            {t('tiles')} ·{' '}
            <Source href='https://github.com/fbritoferreira/gta6'>
              Open GTA 6 Map (fbritoferreira)
            </Source>{' '}
            (
            <Source href='https://creativecommons.org/licenses/by/4.0/'>
              CC BY 4.0
            </Source>
            ) · <Source href='https://leafletjs.com/'>Leaflet</Source> · GTA VI
            © Rockstar Games
          </p>
        </section>
        <section>
          <h2>{t('selection')}</h2>
          <p>{t('ranking')}</p>
          <p>{t('sources')}</p>
          <p>
            <Source href='https://www.reddit.com/r/GTA/comments/1y8fjfm/what_is_your_favourite_gta_vi_side_quest_thus_far/'>
              {t('favorites')}
            </Source>{' '}
            ·{' '}
            <Source href='https://www.powerpyx.com/gta-6-all-strangers-freaks-side-missions/'>
              {t('index')}
            </Source>
          </p>
          <p>{t('tiers')}</p>
          <p>
            <Source href='https://www.reddit.com/r/GTAVI/comments/1ymk5of/gta_6_side_mission_tier_list_104_missions/'>
              {t('tierList') + ' (u/Dopamine-Dipz)'}
            </Source>
          </p>
          <p>{t('checklist')}</p>
          <p>
            <Source href='https://www.powerpyx.com/gta-6-100-completion-checklist-guide/'>
              {t('completion')}
            </Source>
          </p>
          <p>{t('hints')}</p>
        </section>
        <section>
          <h2>{t('images')}</h2>
          <p>© Rockstar Games. {t('imageIntro')}</p>
          <ol>
            {activities.map((pick) => (
              <li key={pick.shortId}>
                <span>{pick.title}</span>
                <Source href={pick.source}>
                  {t(
                    pick.kind === 'Cave view'
                      ? 'cave'
                      : pick.kind === 'Illustration'
                        ? 'illustration'
                        : 'image'
                  ) +
                    ' · ' +
                    pick.credit +
                    ' ↗'}
                </Source>
              </li>
            ))}
          </ol>
        </section>
        <Link href={localPath(locale, '/')}>{t('back')}</Link>
      </main>
    </>
  )
}
