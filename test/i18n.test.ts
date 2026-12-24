import { it, expect } from 'vitest'
import { localizedActivities } from '../app/dictionaries'
import { directory, markdown } from '../app/discovery'
import { english } from '../app/english'
import { alternates, localPath, origin } from '../app/i18n'
import { locales } from '../app/languages'
import { loadMessages } from '../app/messages'
import sitemap from '../app/sitemap'
import {
  activities,
  filterPicks,
  listHash,
  mapHash,
  parseProgress
} from '../lib/activities'
import names from '../scripts/game-names.json'

it('pairs each canonical URL with every language and the English default', () => {
  const entries = sitemap()
  const urls = new Set(entries.map((entry) => entry.url))
  expect(urls.size).toBe(entries.length)

  for (const entry of entries) {
    const languages = entry.alternates?.languages
    expect(languages?.['x-default']).toBe(languages?.en)
    expect(languages?.en).not.toMatch(/\/en(?:\/|$)/)
    expect(Object.values(languages ?? {})).toContain(entry.url)
    for (const l of locales) expect(urls.has(String(languages?.[l]))).toBe(true)
  }

  expect(alternates('th', '/map').canonical).toBe(origin + '/th/map')
})

const tokens = (s: string) => s.match(/<\/?\w+>|\{\w+\}/g)?.sort() ?? []

const properNames = new RegExp(
  '(?<![\\p{L}\\p{N}_])(?:' +
    names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') +
    ')(?![\\p{L}\\p{N}_])',
  'gu'
)

const sections = Object.keys(english) as (keyof typeof english)[]

it.each(locales)(
  'checks keys, placeholders, and game names for %s',
  async (locale) => {
    const messages = await loadMessages(locale)

    for (const section of sections) {
      const values: Record<string, string> = messages[section]

      expect(Object.keys(values).sort()).toEqual(
        Object.keys(english[section]).sort()
      )

      for (const [key, s] of Object.entries(english[section])) {
        const value = values[key]
        if (!value?.trim()) throw Error('Empty ' + key)
        expect(tokens(value)).toEqual(tokens(s))

        for (const name of s.match(properNames) ?? []) {
          if (name === 'Chase' && s.includes('Chase Felipe')) continue

          if (!value.includes(name))
            throw Error(key + ' missing ' + name + ': ' + value)
        }
      }
    }
  }
)

it.each(locales)(
  'preserves activity IDs, progress and links for %s',
  async (locale) => {
    const messages = await loadMessages(locale)
    const translated = localizedActivities(messages)
    const hashes = () => translated.map((p) => [listHash(p), mapHash(p)])
    expect(hashes()).toEqual(activities.map((p) => [listHash(p), mapHash(p)]))
    const saved = parseProgress('["cb9feb"]')

    expect(filterPicks('All picks', '', saved, translated)).toHaveLength(
      activities.length - 1
    )

    const home = origin + localPath(locale, '/')
    const text = await markdown(locale, messages).text()
    const llms = await directory(locale, messages).text()
    expect(llms).toContain(origin + localPath(locale, '/index.md'))
    expect(llms).toContain(origin + localPath(locale, '/blog/'))

    for (const p of translated) {
      expect(text).toContain(home + listHash(p))
      if (p.pin && !text.includes(home + mapHash(p))) throw Error(p.shortId)
    }

    const first = translated[0]!

    expect(
      filterPicks('All picks', first.title, undefined, translated)
    ).toContain(first)

    expect(
      filterPicks('All picks', activities[0]!.title, undefined, translated)
    ).toContain(first)
  }
)

it('distinguishes Hindi and Thai vowel marks when searching translated cards', () => {
  const picks = [
    { ...activities[0]!, title: 'कि กิ' },
    { ...activities[1]!, title: 'की กี' }
  ]

  expect(filterPicks('All picks', 'कि', undefined, picks)).toEqual([picks[0]])
  expect(filterPicks('All picks', 'กี', undefined, picks)).toEqual([picks[1]])
})
