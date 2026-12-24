import type { MetadataRoute } from 'next'
import { posts } from './blog/registry'
import { alternates } from './i18n'
import { locales } from './languages'
import { topicSlugs } from './topics'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    '/about',
    ...topicSlugs.map((slug) => '/' + slug),
    '/blog',
    ...posts.map((post) => '/blog/' + post.slug)
  ]

  return paths.flatMap((path) =>
    locales.map((locale) => {
      const { canonical, languages } = alternates(locale, path)
      return { url: canonical, alternates: { languages } }
    })
  )
}
