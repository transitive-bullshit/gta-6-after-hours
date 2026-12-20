import data from './activities.json'
import { shortTitles } from './places'

export interface Activity {
  rank: number
  shortId: string
  slug: string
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
    .replace(/\p{M}/gu, '')
    .replace(/[’']/g, '')

export const activities: Activity[] = data.map((entry) => ({
  ...entry,
  slug: normalize(shortTitles[entry.id] ?? entry.title)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}))

export function entryKey(pick: Activity) {
  return pick.slug + '-' + pick.shortId
}

export function mapHash(pick: Activity | null) {
  return pick ? '#map/' + entryKey(pick) : '#map'
}

// Frozen in original bookmark order (#map/1 through #map/77). Never re-sort.
const legacyMapIds = [
  'cb9feb',
  '8331d8',
  '238665',
  '0b7402',
  'bbd4bd',
  'f08176',
  '5de433',
  'd401d0',
  '93d820',
  '4c2559',
  '0bbc72',
  '0bed3e',
  '21210c',
  '8e5731',
  '449e8c',
  '79e686',
  '1208ec',
  'c2749d',
  'b86540',
  'fd00e0',
  '35c3ef',
  'e909f3',
  '17e043',
  'b35c95',
  'bea064',
  '5b63c1',
  'e7dc10',
  '303030',
  'cef3f1',
  '3752b8',
  '1bb17c',
  'f067a7',
  '8fd29d',
  'fbc806',
  '90e2b2',
  '9d2d50',
  '393a63',
  '0c33b6',
  'dd738e',
  'f2e474',
  'ae1b79',
  '74cab0',
  '881bb1',
  '622edb',
  '987dae',
  'a793e1',
  '96d66f',
  '568855',
  '9db0ff',
  'ca4b01',
  'ea2093',
  '5b46b2',
  '2904dd',
  '54aadb',
  '20ba46',
  'cc87c1',
  '164eee',
  '518db7',
  'dac512',
  '51c708',
  'a565c6',
  'bbb0c2',
  '5cfd05',
  '311a28',
  '34788b',
  'e1b3e2',
  '9110d7',
  '22a102',
  'd4160b',
  '640172',
  '249f68',
  'cc4d70',
  'f50809',
  '70ae56',
  '05ae78',
  'ed2396',
  '6faabb'
]

// The suffix survives label edits.
export function readRoute(hash: string) {
  const match = /^#map(?:\/(?:(?:[a-z0-9]+-)+([a-f0-9]{6})|(\d+)))?$/.exec(hash)
  if (!match) return { map: false, pick: null }

  const id = match[1] ?? legacyMapIds[Number(match[2]) - 1]
  return { map: true, pick: activities.find((t) => t.shortId === id) ?? null }
}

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
