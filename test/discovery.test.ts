import { locales } from '../app/languages'
import { english } from '../app/english'
import { posts } from '../app/blog/posts'
import { topicSlugs, topics, guidePicks } from '../app/topics'
import { expect, it } from 'vitest'
import { GET as markdown } from '../app/index.md/route'
import { GET as llms } from '../app/llms.txt/route'
import robots from '../app/robots'
import { origin, pageMetadata, pageInfo } from '../app/site'
import sitemap from '../app/sitemap'
import { structuredData } from '../app/structured-data'
import { activities, listHash, mappedActivities } from '../lib/activities'

it('advertises only canonical HTML pages in the sitemap', () => {
  expect(robots().sitemap).toBe(origin + '/sitemap.xml')

  const canonical = (['guide', 'about', ...topicSlugs] as const).map(
    (page) => pageMetadata(page).alternates?.canonical
  )

  expect(canonical).toEqual([
    origin + '/',
    origin + '/about',
    ...topicSlugs.map((t) => origin + '/' + t)
  ])

  const blog = [
    origin + '/blog',
    ...posts.map((post) => origin + '/blog/' + post.slug)
  ]

  expect(sitemap()).toHaveLength(
    (canonical.length + blog.length) * locales.length
  )

  expect(sitemap().map(({ url }) => url)).toEqual(
    expect.arrayContaining([...canonical, ...blog])
  )
})

it('keeps the ranked list and Markdown aligned with the catalog', async () => {
  const graph = structuredData('guide')['@graph']
  const page = graph.find((node) => 'mainEntity' in node)
  const list = page && 'mainEntity' in page ? page.mainEntity : undefined
  if (!list || !('numberOfItems' in list)) throw Error('Missing ranked list')
  expect(list.numberOfItems).toBe(activities.length)

  expect(list.itemListElement?.map((entry) => entry.url)).toEqual(
    activities.map((pick) => origin + '/' + listHash(pick))
  )

  expect(await llms().text()).toContain(origin + '/index.md')
  const guide = await markdown().text()
  expect(guide.match(/^## /gm)).toHaveLength(activities.length)
  expect(guide.match(/#map\//g)).toHaveLength(mappedActivities.length)
})

it('publishes distinct, discoverable guides with ranked links to their own picks', async () => {
  const directory = await llms().text()

  const metadata = (['guide', 'about', ...topicSlugs] as const).map((page) =>
    pageInfo(page, 'en', english)
  )

  for (const field of ['title', 'description', 'url'] as const)
    expect(new Set(metadata.map((page) => page[field])).size).toBe(
      metadata.length
    )

  for (const slug of topicSlugs) {
    const picks = guidePicks(slug)
    expect(picks.length).toBeGreaterThan(0)
    expect(picks).toHaveLength(topics[slug].ids.length)
    expect(directory).toContain(origin + '/' + slug)

    const node = structuredData(slug)['@graph'].find(
      (entry) => 'mainEntity' in entry
    )

    if (!node || !('mainEntity' in node)) throw Error('Missing main entity')
    const entity = node.mainEntity

    if (slug === 'map') continue
    if (!('itemListElement' in entity)) throw Error('Missing list')

    expect(entity.itemListElement?.map((entry) => entry.url)).toEqual(
      picks.map((p) => origin + '/' + slug + listHash(p))
    )
  }
})

it('keeps the map limited to activities with pins', () => {
  expect(guidePicks('map')).toEqual(mappedActivities)

  expect(structuredData('map')['@graph']).toContainEqual(
    expect.objectContaining({
      mainEntity: expect.objectContaining({ '@type': 'Map' })
    })
  )
})

it('links every photo essay to unique mapped activities and rendered slides', async () => {
  const directory = await llms().text()
  expect(new Set(posts.map((p) => p.slug)).size).toBe(posts.length)

  for (const post of posts) {
    expect(directory).toContain(origin + '/blog/' + post.slug)

    expect(new Set(post.items.map((item) => item.id)).size).toBe(
      post.items.length
    )

    expect(post.slides).toHaveLength(post.items.length + 2)

    for (const item of post.items)
      expect(mappedActivities.some((p) => p.shortId === item.id)).toBe(true)
  }
})
