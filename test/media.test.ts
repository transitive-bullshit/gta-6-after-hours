import { posts } from '../app/blog/posts'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { activities } from '../lib/activities'
import socialImage from '../lib/social-image.json'
import tiles from '../lib/tiles.json'

it('ships all runtime media under the expected immutable paths', () => {
  const files = [
    tiles.overview,
    socialImage.url,
    ...posts.flatMap((post) => [post.og, ...post.slides]),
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

it('has a static import for every activity image', async () => {
  const { photos } = await import('../lib/photos')

  expect(Object.keys(photos).sort()).toEqual(
    [...new Set(activities.map((t) => t.img))].sort()
  )
})
