import { blogUrl, posts } from '../blog/posts'
import { topicSlugs } from '../topics'
import { origin, pages, siteName } from '../site'

export const dynamic = 'force-static'

export function GET() {
  return new Response(
    `# ${siteName}

> An unofficial guide to Grand Theft Auto VI side quests, secrets and activities after the main story, by Travis Fischer.

The ranking is subjective. Some activities happen by chance or do not count toward 100% completion. The guide includes spoilers.

## Guide

- [Ranked activities](${origin}/index.md): Descriptions, starting directions, hints, map links and sources.
- [Interactive guide](${pages.guide.url}): Filter the list, explore the map and track completed activities in the browser.
${topicSlugs.map((slug) => `- [${pages[slug].title}](${pages[slug].url}): ${pages[slug].description}`).join('\n')}
- [About and credits](${pages.about.url}): Selection criteria, map attribution and image sources.

## [Blog](${blogUrl})

${posts.map((post) => `- [${post.title}](${blogUrl}/${post.slug}): ${post.description}`).join('\n')}
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  )
}
