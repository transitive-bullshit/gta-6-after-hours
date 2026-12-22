import { origin } from '../site'
import seven from './seven.json'
import images from './seven-images.json'

// Newest first. Each photo essay pairs its copy with a static Takumi render.
export const posts = [{ ...seven, ...images }]
export const blogUrl = origin + '/blog'

export function displayDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
}
