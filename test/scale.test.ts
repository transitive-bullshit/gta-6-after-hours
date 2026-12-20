import { expect, it } from 'vitest'
import {
  labelLevel,
  overviewFrame,
  zoomDetail,
  tileLevel,
  maxTileLevel
} from '../lib/map-scale'
import { landmarks } from '../lib/landmarks'
import { tileUrl } from '../lib/tiles'
import { findPlace, places } from '../lib/places'

it('keeps the coastline within a small margin on phones and desktops', () => {
  for (const [width, height] of [
    [1200, 860],
    [1150, 490],
    [350, 460],
    [360, 205]
  ] as const) {
    const { zoom, center } = overviewFrame(width, height)
    const scale = 2 ** zoom
    const top = height / 2 + (center[0] + 53.79) * scale
    const bottom = height / 2 - (center[0] + 190.36) * scale
    expect(top).toBeGreaterThan(20)
    expect(bottom).toBeGreaterThan(20)

    expect(
      Math.max((136.57 * scale) / height, (94.47 * scale) / width)
    ).toBeGreaterThan(0.6)
  }
})

it('reveals progressively smaller places above the overview', () => {
  expect(
    places.filter(([name, kind]) => labelLevel(name, kind) === 0)
  ).toHaveLength(6)

  expect(labelLevel('Vice City', 'city')).toBeLessThan(
    labelLevel('Belville', 'town')
  )

  expect(labelLevel('Belville', 'town')).toBeLessThan(
    labelLevel('Ocean Beach', 'district')
  )

  expect(labelLevel('Ocean Beach', 'district')).toBeLessThan(
    labelLevel('Big Pine', 'landmark')
  )
})

it('reveals towns exactly one zoom step above a fractional overview', () => {
  const { zoom } = overviewFrame(1150, 492)
  expect(zoomDetail(zoom + 1, zoom)).toBe(labelLevel('Belville', 'town'))
})

it('makes story icons eligible alongside Crosstown after two zoom steps', () => {
  const district = findPlace('Crosstown')!
  const level = labelLevel(district[0], district[1])
  expect(level).toBe(2)
  for (const [name] of landmarks) expect(labelLevel(name, 'story')).toBe(level)
})

it('keeps the story landmarks searchable and aligned with the detailed tiles', () => {
  expect(tileLevel(7.49)).toBeLessThan(maxTileLevel)
  expect(tileLevel(7.5)).toBe(maxTileLevel)

  for (const [name, icon, x, y] of landmarks) {
    expect(findPlace(name)).toEqual([name, 'story', -y / 4, x / 4, icon])

    expect(
      tileUrl(maxTileLevel, Math.floor(x / 8), Math.floor(y / 8))
    ).toBeDefined()
  }

  expect(findPlace('Delights')?.[4]).toBe('club')
  expect(findPlace("Moses' garage")).toBe(findPlace('Moses'))
  expect(findPlace('Tropik Haze')).toBe(findPlace('Yasmani'))

  for (let chapter = 1; chapter <= 5; chapter++) {
    const home = findPlace('chapter ' + chapter)
    expect(home?.[4]).toBe('home')
    expect(findPlace(home?.[0].split(' · ')[0] ?? '')).toBe(home)
  }
})
