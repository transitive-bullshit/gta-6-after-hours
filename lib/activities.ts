import data from './activities.json'

export const tiers = ['S', 'A', 'B', 'C'] as const

export interface Activity {
  tier: (typeof tiers)[number]
  shortId: string
  slug: string
  shortTitle: string
  cat: string
  title: string
  area: string
  why: string
  start: string
  pin: { x: number; y: number; label: string; kind: string } | null
  codes?: { name: string; sequence: string }[]
  links: string[][]
  kind: string
  source: string
  credit: string
  img: string
  zoom: number
  tags: string
  collectible?: boolean
  trip?: boolean
  chance?: boolean
  chaos?: boolean
  hint?: string
  hintTitle?: string
}

const normalize = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .normalize('NFC')
    .replace(/[’']/g, '')

export const activities: Activity[] = data
  .map((entry) => {
    const tier = tiers.find((value) => value === entry.tier)
    if (!tier) throw new Error('Invalid tier for ' + entry.shortId)

    return {
      ...entry,
      tier,
      slug: normalize(entry.shortTitle)
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    }
  })
  .sort((a, b) => tiers.indexOf(a.tier) - tiers.indexOf(b.tier))

export type MappedActivity = Activity & { pin: NonNullable<Activity['pin']> }

export function hasPin(pick: Activity): pick is MappedActivity {
  return pick.pin !== null
}

export const mappedActivities = activities.filter(hasPin)

export function entryKey(pick: Activity) {
  return pick.slug + '-' + pick.shortId
}

export function listHash(pick: Activity) {
  return '#list/' + entryKey(pick)
}

export function mapHash(pick: Activity | null) {
  return pick?.pin ? '#map/' + entryKey(pick) : '#map'
}

export type View = 'list' | 'map' | 'tiers'

export function readRoute(
  hash: string,
  mapFirst = false
): { view: View; pick: Activity | null } {
  if (hash === '#tiers') return { view: 'tiers', pick: null }
  if (!hash && mapFirst) return { view: 'map', pick: null }
  const match = /^#(map\/|list\/|pick-)(?:[a-z0-9]+-)+([a-f0-9]{6})$/.exec(hash)
  const view = hash === '#map' || match?.[1] === 'map/' ? 'map' : 'list'
  const catalog = view === 'map' ? mappedActivities : activities
  const pick = match && catalog.find((t) => t.shortId === match[2])
  return { view, pick: pick ?? null }
}

const searchCache = new WeakMap<Activity, string>()

function searchableText(t: Activity) {
  const cached = searchCache.get(t)
  if (cached) return cached

  const text = normalize(
    [
      t.title,
      t.shortTitle,
      t.cat,
      t.area,
      t.why,
      t.start,
      t.hint,
      t.hintTitle,
      t.pin?.label,
      t.codes?.map((code) => code.name).join(' '),
      t.tags,
      t.trip ? 'trips psychedelic drugs hallucination' : '',
      t.chaos ? 'chaos' : ''
    ].join(' ')
  )

  searchCache.set(t, text)
  return text
}

const englishIndex = new Map(
  activities.map((t) => [t.shortId, searchableText(t)])
)

export function filterPicks(
  collection: string,
  query: string,
  exclude?: Set<string>,
  catalog = activities
) {
  const needle = normalize(query)

  return catalog.filter((t) => {
    if (exclude?.has(t.shortId)) return false

    if (
      needle &&
      !englishIndex.get(t.shortId)?.includes(needle) &&
      !searchableText(t).includes(needle)
    )
      return false

    if (collection.endsWith('-tier')) return collection === t.tier + '-tier'

    switch (collection) {
      case 'Collectibles':
        return t.collectible
      case 'Trips':
        return t.trip
      case 'Chaos':
        return t.chaos
      case 'Chance events':
        return t.chance
      case 'Reddit finds':
        return t.links.some(([, url]) => url?.includes('reddit.com/'))
      default:
        return collection === 'All picks' || collection === t.cat
    }
  })
}

export function parseProgress(value: string | null): Set<string> {
  try {
    const ids: unknown = JSON.parse(value ?? '[]')

    return new Set(
      Array.isArray(ids)
        ? activities
            .filter((t) => ids.includes(t.shortId))
            .map((t) => t.shortId)
        : []
    )
  } catch {
    return new Set()
  }
}
