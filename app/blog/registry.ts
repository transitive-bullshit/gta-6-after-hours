import social from './seven-social.json'
import seven from './seven.json'
import images from './seven-images.json'

// Newest first. Each photo essay pairs its copy with a static Takumi render.
export const posts = [
  { key: 'seven', ...seven, ...images, coverId: 'b5c29a', social }
]
