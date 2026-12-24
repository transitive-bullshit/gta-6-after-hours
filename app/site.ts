import type { Metadata } from 'next'
import type { Messages } from 'next-intl'
import { isLocale } from './languages'
import socialImages from '../lib/social-image.json'
import type { GuideKey } from './topics'
import { brandName, origin, localPath, alternates, ogLocale } from './i18n'
import { english } from './english'

export { origin }
export const author = {
  name: 'Travis Fischer',
  url: 'https://x.com/transitive_bs'
}

export type PageKey = GuideKey | 'about'

export function socialImage(locale: string) {
  return {
    ...socialImages[isLocale(locale) ? locale : 'en'],
    width: 1200,
    height: 630
  }
}

export function pageInfo(page: PageKey, locale: string, m: Messages) {
  const path = page === 'guide' ? '/' : '/' + page
  const brand = brandName(locale, m.guide.afterHours)

  const title =
    page === 'guide'
      ? m.site.title + ' | ' + brand
      : page === 'about'
        ? m.articles.aboutTitle + ' · ' + brand
        : m.sections[page + '_title']

  const description =
    page === 'guide'
      ? m.site.description
      : page === 'about'
        ? m.articles.aboutDescription
        : m.sections[page + '_description']

  return {
    url: origin + localPath(locale, path),
    path,
    title,
    description,
    brand
  }
}

export function pageMetadata(
  page: PageKey,
  locale = 'en',
  messages: Messages = english
): Metadata {
  const { title, description, url, path, brand } = pageInfo(
    page,
    locale,
    messages
  )

  const shared = {
    title,
    description,
    images: [socialImage(locale)]
  }

  return {
    title,
    description,
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
    alternates: {
      ...alternates(locale, path),
      ...(page === 'guide' && {
        types: { 'text/markdown': origin + localPath(locale, '/index.md') }
      })
    },
    openGraph: {
      ...shared,
      type: 'website',
      url,
      siteName: brand,
      locale: ogLocale(locale)
    },
    twitter: {
      ...shared,
      card: 'summary_large_image',
      creator: '@transitive_bs'
    }
  }
}
