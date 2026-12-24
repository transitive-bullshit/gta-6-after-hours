import type { Messages } from 'next-intl'
import { activities } from '../lib/activities'
import { topicSlugs, topics } from './topics'

export function localizedTopics(messages: Messages) {
  const s = messages.sections

  return Object.fromEntries(
    topicSlugs.map((slug) => {
      const topic = topics[slug]

      const entries = Object.entries(topic).map(([key, v]) => [
        key,
        typeof v === 'string' ? s[slug + '_' + key] : v
      ])

      return [
        slug,
        {
          ...Object.fromEntries(entries),
          heading: topic.heading.map((_, i) => s[slug + '_heading' + i])
        }
      ]
    })
  ) as typeof topics
}

const cache = new WeakMap<object, typeof activities>()

export function localizedActivities(messages: Messages): typeof activities {
  const c = messages.catalog
  if (!c) return activities
  const cached = cache.get(c)
  if (cached) return cached

  const list = activities.map((p) => {
    const value = (key: string) =>
      c[p.shortId + '_' + key] as string | undefined

    return {
      ...p,
      title: value('title') ?? p.title,
      shortTitle: value('shortTitle') ?? p.shortTitle,
      why: value('why') ?? p.why,
      start: value('start') ?? p.start,
      area: value('area') ?? p.area,
      hintTitle: value('hintTitle') ?? p.hintTitle,
      hint: value('hint') ?? p.hint,
      pin: p.pin ? { ...p.pin, label: value('pin') ?? p.pin.label } : null,
      codes: p.codes?.map((code, i) => ({
        ...code,
        name: value('code' + i) ?? code.name
      })),
      tags: p.tags + ' ' + messages.guide[p.cat]
    }
  })

  cache.set(c, list)
  return list
}
