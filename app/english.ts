import guide from './guide-en.json'
import articles from './articles-en'
import { activities } from '../lib/activities'
import { topics, topicSlugs } from './topics'

const site = {
  language: 'Language',
  home: 'Home',
  title: 'GTA 6: What to Do After the Main Story',
  description:
    'Finished GTA 6? Find the best side quests, easter eggs and activities in Leonida, with an interactive map, spoiler-light directions and a personal checklist.',
  summary:
    'An unofficial guide to Grand Theft Auto VI side quests, secrets and activities after the main story, by Travis Fischer.',
  warning:
    'The ranking is subjective. Some activities happen by chance or do not count toward 100% completion. The guide includes spoilers.',
  directory: 'Guide',
  ranked: 'Ranked activities',
  rankedInfo:
    'Descriptions, starting directions, hints, map links and sources.',
  interactive: 'Interactive guide',
  interactiveInfo:
    'Filter the list, explore the map and track completed activities in the browser.',
  credits: 'Selection criteria, map attribution and image sources.',
  chance: 'Chance encounter',
  languages: 'Languages'
}

const catalog: Record<string, string> = {}

for (const p of activities) {
  for (const field of [
    'title',
    'shortTitle',
    'why',
    'start',
    'hintTitle',
    'hint'
  ] as const) {
    const value = p[field]
    if (value) catalog[p.shortId + '_' + field] = value
  }

  p.codes?.forEach((c, i) => {
    if (!c.name.startsWith('$')) catalog[p.shortId + '_code' + i] = c.name
  })

  if (p.pin) catalog[p.shortId + '_pin'] = p.pin.label

  if (
    /^(Anywhere|West of|North of|Off the|Leonida rail|Big Pine bunker)/.test(
      p.area
    )
  )
    catalog[p.shortId + '_area'] = p.area
}

const sections: Record<string, string> = {}

for (const slug of topicSlugs) {
  const topic = topics[slug]

  for (const [key, value] of Object.entries(topic)) {
    if (typeof value === 'string') sections[slug + '_' + key] = value
  }

  topic.heading.forEach((v, i) => {
    sections[slug + '_heading' + i] = v
  })
}
export const english = { site, guide, articles, sections, catalog }

declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof english & { guide: Record<string, string> }
  }
}
