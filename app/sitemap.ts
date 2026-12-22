import { blogUrl, posts } from './blog/posts'
import type { MetadataRoute } from 'next'
import { pages } from './site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...Object.values(pages).map(({ url }) => ({ url })),
    { url: blogUrl },
    ...posts.map((post) => ({ url: blogUrl + '/' + post.slug }))
  ]
}
