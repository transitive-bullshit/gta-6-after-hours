import { expect, it } from 'vitest'
import { GET as markdown } from '../app/index.md/route'
import { GET as llms } from '../app/llms.txt/route'
import robots from '../app/robots'
import { origin, pageMetadata, pages } from '../app/site'
import sitemap from '../app/sitemap'
import { structuredData } from '../app/structured-data'
import { activities, entryKey, mappedActivities } from '../lib/activities'

it('advertises only canonical HTML pages in the sitemap', () => {
  expect(robots().sitemap).toBe(origin + '/sitemap.xml')

  const canonical = (['guide', 'about'] as const).map(
    (page) => pageMetadata(page).alternates?.canonical
  )

  expect(canonical).toEqual([origin + '/', origin + '/about'])
  expect(sitemap().map(({ url }) => url)).toEqual(canonical)
})

it('keeps the ranked list and Markdown aligned with the catalog', async () => {
  const graph = structuredData('guide')['@graph']
  const page = graph.find((node) => 'mainEntity' in node)
  const list = page && 'mainEntity' in page ? page.mainEntity : undefined
  expect(list?.numberOfItems).toBe(activities.length)

  expect(list?.itemListElement.map((entry) => entry.url)).toEqual(
    activities.map((pick) => pages.guide.url + '#pick-' + entryKey(pick))
  )

  expect(await llms().text()).toContain(origin + '/index.md')
  const guide = await markdown().text()
  expect(guide.match(/^## /gm)).toHaveLength(activities.length)
  expect(guide.match(/#map\//g)).toHaveLength(mappedActivities.length)
})
