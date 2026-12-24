import seven from './seven.json'
import images from './seven-images.json'

// Newest first. Each photo essay pairs its copy with a static Takumi render.
export const posts = [{ key: 'seven', coverId: 'b5c29a', ...seven, ...images }]
