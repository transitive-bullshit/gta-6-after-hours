import type { Metadata } from 'next'
import socialImage from '../lib/social-image.json'
import { activities } from '../lib/activities'
import { topics, topicSlugs, type GuideKey } from './topics'

export const origin = 'https://gta-6-after-hours.transitivebullsh.it'
export const siteName = 'Leonida After Hours'
export const author = {
  name: 'Travis Fischer',
  url: 'https://x.com/transitive_bs'
}

type PageInfo = { url: string; title: string; description: string }

const topicPages = Object.fromEntries(
  topicSlugs.map((slug) => {
    const { title, description } = topics[slug]
    return [slug, { title, description, url: origin + '/' + slug }]
  })
) as Record<keyof typeof topics, PageInfo>

export const pages: Record<GuideKey | 'about', PageInfo> = {
  ...topicPages,
  guide: {
    url: origin + '/',
    title:
      'GTA 6: What to Do After the Main Story | ' +
      activities.length +
      ' Ranked Picks',
    description:
      'Finished GTA 6? Find ' +
      activities.length +
      ' of the best side quests, easter eggs and activities in Leonida, with an interactive map, spoiler-light directions and a personal checklist.'
  },
  about: {
    url: origin + '/about',
    title: 'About & credits · ' + siteName,
    description:
      'How Travis Fischer ranked the GTA VI activities in Leonida After Hours, with sources and credits for the map, place names and gameplay images.'
  }
}

export function pageMetadata(page: keyof typeof pages): Metadata {
  const { title, description, url } = pages[page]
  const shared = { title, description, images: [socialImage] }

  return {
    title,
    description,
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
    alternates: {
      canonical: url,
      ...(page === 'guide' && {
        types: { 'text/markdown': origin + '/index.md' }
      })
    },
    openGraph: { ...shared, type: 'website', url, siteName, locale: 'en_US' },
    twitter: {
      ...shared,
      card: 'summary_large_image',
      creator: '@transitive_bs'
    }
  }
}
