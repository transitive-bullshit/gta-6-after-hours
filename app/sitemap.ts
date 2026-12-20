import type { MetadataRoute } from 'next'
import { pages } from './site'

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(pages).map(({ url }) => ({ url }))
}
