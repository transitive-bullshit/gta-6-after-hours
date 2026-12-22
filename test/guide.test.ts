import { findPlace } from '../lib/places'
import { expect, it } from 'vitest'
import {
  activities,
  tiers,
  filterPicks,
  mappedActivities,
  parseProgress,
  entryKey,
  listHash,
  mapHash,
  readRoute
} from '../lib/activities'
import { overview, tileUrl } from '../lib/tiles'
import { planTiles } from '../app/prefetch'

it('gives every activity a unique short ID', () => {
  const ids = new Set<string>()

  for (const pick of activities) {
    expect(pick).not.toHaveProperty('id')
    expect(pick.shortId).toMatch(/^[a-f0-9]{6}$/)

    expect(ids).not.toContain(pick.shortId)
    ids.add(pick.shortId)
  }
})

it('stores only known short IDs and hides completed picks regardless of rank', () => {
  const done = parseProgress('["cb9feb","cb9feb","74cab0","unknown",26]')
  expect(done).toEqual(new Set(['cb9feb', '74cab0']))
  expect(parseProgress(JSON.stringify([...done]))).toEqual(done)

  expect(filterPicks('All picks', '', done)).toHaveLength(activities.length - 2)

  const bunker = filterPicks('Chaos', 'bunker')[0]
  expect(bunker?.shortId).toBe('cb9feb')
  expect(filterPicks('Chaos', 'bunker', done)).not.toContain(bunker)
  expect(parseProgress('invalid').size).toBe(0)
})

it('includes local images, sources and every map level', () => {
  expect(overview).toMatch(/^\/overview-[a-f0-9]{16}\.webp$/)

  for (const p of activities) {
    expect(p.img).toMatch(/^\/images\/[a-f0-9]{20}\.(jpg|webp)$/)
    expect(p.links.length).toBeGreaterThan(0)

    if (!p.pin) continue

    for (let z = 1; z <= 8; z++) {
      const unit = 2048 / 2 ** z

      expect(
        tileUrl(z, Math.floor(p.pin.x / unit), Math.floor(p.pin.y / unit))
      ).toMatch(/^\/tiles\/[a-f0-9]{16}\.webp$/)
    }
  }
})

it('deduplicates queued tiles and skips visible and warmed images', () => {
  const visible = tileUrl(1, 0, 0)!
  const warmed = tileUrl(2, 0, 0)!

  const queue = planTiles(
    { z: 1, minX: 0, minY: 0, maxX: 0, maxY: 0 },
    new Set([warmed])
  )

  expect(new Set(queue).size).toBe(queue.length)
  expect(queue).not.toContain(visible)
  expect(queue).not.toContain(warmed)
  expect(queue.length).toBeGreaterThan(4000)
})

it('distinguishes VCIA from Dodos Rising and names every marker', () => {
  expect(findPlace(' vcia ')?.slice(2)).toEqual([-133.2515625, 107.4328125])
  expect(filterPicks('All picks', 'VCIA')[0]?.title).toBe('Dodos Rising')
  for (const pick of mappedActivities) expect(pick.shortTitle).toMatch(/[a-z]/i)
})

it('filters for new and existing collectible hunts', () => {
  const picks = filterPicks('Collectibles', '')

  expect(picks.map((p) => p.shortId).sort()).toEqual([
    '05ae78',
    '249f68',
    '6faabb',
    '70ae56',
    'ad7c21',
    'b35c95',
    'ca4b01',
    'cc4d70',
    'd4160b',
    'e1b3e2',
    'ea2093',
    'ed2396',
    'f50809',
    'fd00e0'
  ])

  expect(filterPicks('Collectibles', 'Midas')[0]?.shortId).toBe('6faabb')
})

it('restores the tier board from either default view', () => {
  expect(readRoute('').view).toBe('list')
  expect(readRoute('', true).view).toBe('map')
  expect(readRoute('#list', true).view).toBe('list')

  for (const mapFirst of [true, false]) {
    expect(readRoute('#tiers', mapFirst)).toEqual({ view: 'tiers', pick: null })
  }
})

it('uses unique short-name links independent of rankings', () => {
  expect(new Set(activities.map((t) => t.slug)).size).toBe(activities.length)

  for (const pick of activities) {
    expect(pick.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)

    expect(entryKey({ ...pick, tier: pick.tier === 'S' ? 'C' : 'S' })).toBe(
      entryKey(pick)
    )

    expect(readRoute(mapHash(pick)).pick).toBe(pick.pin ? pick : null)
  }
})

it('opens list links by stable ID even without a pin or on a map-first page', () => {
  for (const pick of activities) {
    expect(listHash(pick)).toBe('#list/' + entryKey(pick))
    expect(readRoute(listHash(pick), true)).toEqual({ view: 'list', pick })
    expect(readRoute('#list/old-name-' + pick.shortId).pick).toBe(pick)
    expect(readRoute('#pick-' + entryKey(pick)).pick).toBe(pick)
  }

  expect(readRoute('#list/42').pick).toBeNull()
})

it('resolves map links by short ID only', () => {
  const kraken = readRoute('#map/kraken-wreck-74cab0').pick
  expect(mapHash(kraken)).toBe('#map/kraken-wreck-74cab0')
  expect(readRoute('#map/old-name-74cab0').pick).toBe(kraken)
  expect(readRoute('#map')).toEqual({ view: 'map', pick: null })
  expect(readRoute('#map/42')).toEqual({ view: 'list', pick: null })
  expect(readRoute('')).toEqual({ view: 'list', pick: null })
})

it('keeps the cheat sheet searchable and checkable without a map location', () => {
  const [cheats] = filterPicks('All picks', 'cheat codes')
  expect(cheats?.shortId).toBe('df8bfb')
  expect(cheats?.pin).toBeNull()
  expect(mappedActivities).toHaveLength(activities.length - 1)
  expect(parseProgress('["df8bfb"]').has('df8bfb')).toBe(true)
  expect(cheats?.codes?.[0]).toEqual({ name: '$250,000', sequence: '↑→↓←↑←↓→' })
  expect(readRoute('#map/cheat-codes-' + cheats?.shortId).pick).toBeNull()
})

it('lists every activity exactly once in S, A, B, C order', () => {
  expect(tiers).toEqual(['S', 'A', 'B', 'C'])

  const groups = tiers.map((tier) => {
    const picks = filterPicks(tier + '-tier', '')
    expect(picks.length).toBeGreaterThan(0)
    expect(picks.every((p) => p.tier === tier)).toBe(true)
    return picks
  })

  expect(groups.flat()).toEqual(activities)
})

it('finds each S-tier mission under its questline without duplicating progress', () => {
  const chains = {
    '238665': ['Gellhorn’s Missing Tourists', 'Missing Persons'],
    '0b7402': ['Manhunt (Hyde Island)'],
    '8331d8': ['Defeat Satan'],
    f08176: ['UFO Abduction'],
    '5de433': ['Project Rumba'],
    e7dc10: ['The Final Flush'],
    '449e8c': [
      'Check Out McKittrick Farm',
      'Collect Chemicals for Kyle',
      'Buddy?'
    ],
    '93d820': [
      'Thrillbillies',
      'Twist Wrist, Smash, Grab',
      'Mall Rats',
      'The Impaler',
      'Hometown Heroes'
    ],
    '4c2559': [
      'Skunk Apeology 101',
      'Search for Tree Effigies',
      'Help Kirk Find Mr. Mangrove'
    ],
    f067a7: [
      'Climbing the Cellerichain',
      'Pay the Cellerica Fee',
      'Peach!',
      'Read the Label',
      'Puff Puff Pass'
    ]
  }

  for (const [id, names] of Object.entries(chains)) {
    for (const name of names) {
      expect(filterPicks('S-tier', name).map((t) => t.shortId)).toEqual([id])
    }
  }
})

it('indexes related keywords for every activity', () => {
  for (const pick of activities) {
    expect(pick.tags.trim()).not.toBe('')
    expect(filterPicks('All picks', pick.tags)).toContain(pick)
  }
})

it.each([
  ['UFO', 'f08176'],
  ['aliens', 'f08176'],
  ['flying saucer', 'f08176'],
  ['The Starlet Motel lights', 'f08176'],
  ['giant squid', '74cab0'],
  ['time travel', '79e686'],
  ['Sasquatch', '4c2559']
])('finds the right activity when searching for %s', (query, id) => {
  expect(filterPicks('All picks', query)[0]?.shortId).toBe(id)
})

it('keeps old motel links pointing at the UFO marker', () => {
  const pick = readRoute('#map/motel-lights-f08176').pick
  expect(pick?.shortTitle).toContain('UFO')
  expect(mapHash(pick)).toBe('#map/ufo-abduction-f08176')
})

it('filters by category in the same menu as tiers and collections', () => {
  for (const category of ['Story', 'Comedy', 'Mystery', 'Secrets', 'Action']) {
    const picks = filterPicks(category, '')
    expect(picks.length).toBeGreaterThan(0)
    expect(picks).toEqual(activities.filter((pick) => pick.cat === category))
  }

  expect(
    filterPicks('Story', 'kitty litter').map((pick) => pick.shortId)
  ).toEqual(['9d2d50'])

  expect(filterPicks('Comedy', 'kitty litter')).toEqual([])
})
