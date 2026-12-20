import { guidePicks } from './topics'
import { entryKey } from '../lib/activities'
import socialImage from '../lib/social-image.json'
import { author, origin, pages, siteName } from './site'

export function structuredData(page: keyof typeof pages) {
  const { title, description, url } = pages[page]
  const picks = page === 'about' ? [] : guidePicks(page)
  const website = pages.guide.url + '#website'
  const creator = pages.about.url + '#author'

  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Person', '@id': creator, ...author },
      {
        '@type': 'WebSite',
        '@id': website,
        name: siteName,
        url: pages.guide.url,
        author: { '@id': creator },
        inLanguage: 'en'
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
        inLanguage: 'en',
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
                        name: pick.title,
                        url: url + '#pick-' + entryKey(pick)
                      }))
                    }
                  })
            }
          : { about: { '@id': website } })
      }
    ]
  }
}

export function StructuredData({ page }: { page: keyof typeof pages }) {
  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData(page)).replace(/</g, '\\u003c')
      }}
    />
  )
}
