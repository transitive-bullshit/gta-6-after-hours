import data from './activities.json'

export interface Activity {
  rank: number
  id: number
  cat: string
  title: string
  area: string
  why: string
  start: string
  pin: { x: number; y: number; label: string; kind: string }
  links: string[][]
  kind: string
  source: string
  credit: string
  img: string
  zoom: number
  tags?: string
  trip?: boolean
  chance?: boolean
  chaos?: boolean
  hint?: string
  hintTitle?: string
}

export const activities: Activity[] = data
const normalize = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[’']/g, '')

const index = new Map(
  activities.map((t) => [
    t.id,
    normalize(
      [
        t.title,
        t.cat,
        t.area,
        t.why,
        t.start,
        t.pin.label,
        t.tags,
        t.trip ? 'trips psychedelic drugs hallucination' : '',
        t.chaos ? 'chaos' : ''
      ].join(' ')
    )
  ])
)

export function filterPicks(
  category: string,
  collection: string,
  query: string,
  exclude?: Set<number>
) {
  const needle = normalize(query)

  return activities.filter((t) => {
    if (
      exclude?.has(t.id) ||
      (category !== 'All' && category !== t.cat) ||
      !index.get(t.id)?.includes(needle)
    )
      return false

    switch (collection) {
      case 'Trips':
        return t.trip
      case 'Chaos':
        return t.chaos
      case 'Chance events':
        return t.chance
      case 'Reddit finds':
        return t.links.some(([, url]) => url?.includes('reddit.com/'))
      default:
        return true
    }
  })
}

export function parseProgress(value: string | null): Set<number> {
  try {
    const ids: unknown = JSON.parse(value ?? '[]')

    return new Set(
      Array.isArray(ids)
        ? activities.filter((t) => ids.includes(t.id)).map((t) => t.id)
        : []
    )
  } catch {
    return new Set()
  }
}
