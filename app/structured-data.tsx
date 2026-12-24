import { guidePicks } from './topics'
import { listHash } from '../lib/activities'
import socialImage from '../lib/social-image.json'
import { author, origin, pageInfo, type PageKey } from './site'
import { useLocale, useMessages, type Messages } from 'next-intl'
import { localPath } from './i18n'
import { english } from './english'

export function structuredData(
  page: PageKey,
  locale = 'en',
  messages: Messages = english
) {
  const {
    title,
    description,
    url,
    brand: siteName
  } = pageInfo(page, locale, messages)

  const home = origin + localPath(locale, '/')
  const picks = page === 'about' ? [] : guidePicks(page)
  const website = home + '#website'
  const creator = origin + '/about#author'

  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Person', '@id': creator, ...author },
      {
        '@type': 'WebSite',
        '@id': website,
        name: siteName,
        url: home,
        author: { '@id': creator },
        inLanguage: locale
      },
      {
        '@type':
          page === 'about'
            ? 'AboutPage'
            : page === 'map'
              ? 'WebPage'
              : 'CollectionPage',
        '@id': url + '#webpage',
        url,
        name: title,
        description,
        inLanguage: locale,
        isPartOf: { '@id': website },
        author: { '@id': creator },
        image: origin + socialImage.url,
        ...(page !== 'about'
          ? {
              about: { '@type': 'VideoGame', name: 'Grand Theft Auto VI' },
              ...(page === 'map'
                ? { mainEntity: { '@type': 'Map', name: title } }
                : {
                    mainEntity: {
                      '@type': 'ItemList',
                      numberOfItems: picks.length,
                      itemListElement: picks.map((pick, i) => ({
                        '@type': 'ListItem',
                        position: i + 1,
                        name: messages.catalog[pick.shortId + '_title'],
                        url: url + listHash(pick)
                      }))
                    }
                  })
            }
          : { about: { '@id': website } })
      }
    ]
  }
}

export function StructuredData({ page }: { page: PageKey }) {
  const locale = useLocale()
  const messages = useMessages()

  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData(page, locale, messages)).replace(
          /</g,
          '\\u003c'
        )
      }}
    />
  )
}
