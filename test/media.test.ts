import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { activities } from '../lib/activities'
import tiles from '../lib/tiles.json'

it('ships all runtime media under the expected immutable paths', () => {
  const files = [
    tiles.overview,
    ...activities.map((t) => t.img),
    ...tiles.hashes.map((hash) => '/tiles/' + hash + '.webp')
  ]

  for (const file of files) {
    const hash = createHash('sha256')
      .update(readFileSync('public' + file))
      .digest('hex')

    const expected = hash.slice(0, file.startsWith('/images/') ? 20 : 16)
    expect(file).toContain(expected + '.')
  }
})
