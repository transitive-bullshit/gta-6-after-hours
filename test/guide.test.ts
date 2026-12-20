import { findPlace, shortTitles } from '../lib/places'
import { expect, it } from 'vitest'
import { activities, filterPicks, parseProgress } from '../lib/activities'
import { overview, tileUrl } from '../lib/tiles'
import { planTiles } from '../app/prefetch'

it('keeps stable checklist IDs independent of rank', () => {
  expect(new Set(activities.map((p) => p.id)).size).toBe(70)
  const done = parseProgress('[26,26,-5]')
  expect([...done]).toEqual([26])
  expect(filterPicks('All', 'All picks', '', done)).toHaveLength(69)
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
