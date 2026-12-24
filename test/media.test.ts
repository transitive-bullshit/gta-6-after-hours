import sharp from 'sharp'
import { locales } from '../app/languages'
import { pageMetadata } from '../app/site'
import { structuredData } from '../app/structured-data'
import { origin } from '../app/i18n'
import { loadMessages } from '../app/messages'
import { postSocialImage, posts } from '../app/blog/posts'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { activities } from '../lib/activities'
import socialImages from '../lib/social-image.json'
import tiles from '../lib/tiles.json'

it('ships all runtime media under the expected immutable paths', () => {
  const files = [
    tiles.overview,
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

it('ships distinct 1200 × 630 share cards for each language', async () => {
  const files = locales.flatMap((locale) => [
    socialImages[locale].url,
    ...posts.map((post) => postSocialImage(post, locale))
  ])

  const paths = files.map((file) => new URL(file, origin).pathname)
  expect(new Set(paths).size).toBe(files.length)

  for (const file of files) {
    const { pathname, search } = new URL(file, origin)
    expect(pathname).toMatch(/^\/social\/(?:[a-z0-9-]+\/)?[a-z]{2}\.(png|jpg)$/)
    const bytes = readFileSync('public' + pathname)

    expect(search).toBe(
      '?v=' + createHash('sha256').update(bytes).digest('hex').slice(0, 12)
    )

    expect(await sharp(bytes).metadata()).toMatchObject({
      width: 1200,
      height: 630
    })
  }
})

it.each(locales)(
  'uses the %s guide card across social metadata',
  async (locale) => {
    const messages = await loadMessages(locale)
    const meta = pageMetadata('guide', locale, messages)
    const image = socialImages[locale]
    expect(image.alt).toContain(messages.guide.afterHours)
    expect(meta.openGraph?.images).toEqual([expect.objectContaining(image)])
    expect(meta.twitter?.images).toEqual(meta.openGraph?.images)

    expect(structuredData('guide', locale, messages)['@graph']).toContainEqual(
      expect.objectContaining({ image: origin + image.url })
    )
  }
)
