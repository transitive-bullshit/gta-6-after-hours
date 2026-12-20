import { findPlace, shortTitles } from '../lib/places'
import { expect, it } from 'vitest'
import {
  activities,
  filterPicks,
  parseProgress,
  entryKey,
  mapHash,
  readRoute
} from '../lib/activities'
import { overview, tileUrl } from '../lib/tiles'
import { planTiles } from '../app/prefetch'

it('keeps stable checklist IDs independent of rank', () => {
  expect(new Set(activities.map((p) => p.id)).size).toBe(77)
  const done = parseProgress('[26,26,-5]')
  expect([...done]).toEqual([26])

  expect(filterPicks('All', 'All picks', '', done)).toHaveLength(
    activities.length - 1
  )

  expect(filterPicks('All', 'Chaos', 'bunker')[0]?.id).toBe(26)
  expect(parseProgress('invalid').size).toBe(0)
})

it('includes local images, sources and every map level', () => {
  expect(overview).toMatch(/^\/overview-[a-f0-9]{16}\.webp$/)

  for (const [i, p] of activities.entries()) {
    expect(p.rank).toBe(i + 1)
    expect(p.img).toMatch(/^\/images\/[a-f0-9]{20}\.(jpg|webp)$/)
    expect(p.links.length).toBeGreaterThan(0)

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
  expect(filterPicks('All', 'All picks', 'VCIA')[0]?.title).toBe('Dodos Rising')
  for (const { id } of activities) expect(shortTitles[id]).toMatch(/[a-z]/i)
})

it('keeps bookmarked map links stable across ranking changes', () => {
  // Original public /#map/1 through /#map/77 bookmarks, in URL order.
  const originalIds = [
    26, 2, 1, 4, 3, 6, 28, 27, 5, 11, 29, 15, 8, 31, 7, 16, 9, 30, 12, 40, 19,
    10, 33, 54, 18, 32, 13, 37, 39, 42, 14, 17, 35, 41, 43, 49, 36, 20, 34, 65,
    53, 45, 21, 46, 50, 52, 56, 38, 47, 63, 25, 22, 55, 48, 51, 57, 59, 44, 58,
    60, 23, 24, 61, 66, 67, 68, 62, 64, 70, 69, 71, 72, 73, 74, 75, 76, 77
  ]

  expect(
    originalIds.map((_, i) => readRoute('#map/' + (i + 1)).pick?.id)
  ).toEqual(originalIds)
})

it('filters for new and existing collectible hunts', () => {
  const picks = filterPicks('All', 'Collectibles', '')

  expect(picks.map((p) => p.id).sort((a, b) => a - b)).toEqual([
    25, 40, 54, 63, 68, 70, 71, 72, 73, 74, 75, 76, 77
  ])

  expect(filterPicks('All', 'Collectibles', 'Midas')[0]?.id).toBe(77)
})

it('uses unique short-name links independent of rankings', () => {
  expect(new Set(activities.map((t) => t.shortId)).size).toBe(activities.length)
  expect(new Set(activities.map((t) => t.slug)).size).toBe(activities.length)

  for (const pick of activities) {
    expect(pick.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    expect(pick.shortId).toMatch(/^[a-f0-9]{6}$/)
    expect(entryKey({ ...pick, rank: 999 })).toBe(entryKey(pick))
    expect(readRoute(mapHash(pick)).pick).toBe(pick)
  }
})

it('resolves the original Kraken bookmark and renamed links to the same card', () => {
  const kraken = readRoute('#map/42').pick
  expect(mapHash(kraken)).toBe('#map/kraken-wreck-74cab0')
  expect(readRoute('#map/old-name-74cab0').pick).toBe(kraken)
  expect(readRoute('#map')).toEqual({ map: true, pick: null })
  expect(readRoute('#map/999')).toEqual({ map: true, pick: null })
  expect(readRoute('')).toEqual({ map: false, pick: null })
})
