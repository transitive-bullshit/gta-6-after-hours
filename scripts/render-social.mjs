import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { Renderer } from '@takumi-rs/core'
import sharp from 'sharp'
import activities from '../lib/activities.json' with { type: 'json' }

const renderer = new Renderer()

for (const [name, slug, weight] of [
  ['Big', 'big-shoulders', 900],
  ['Mono', 'ibm-plex-mono', 700],
  ['Body', 'inter', 600]
]) {
  const file = `node_modules/@fontsource/${slug}/files/${slug}-latin-${weight}-normal.woff2`
  await renderer.registerFont({ name, weight, data: readFileSync(file) })
}

const ink = '#231e36'
const cream = '#faf6eb'
const caption = `${activities.length} things to do after the credits`

async function artwork(svg, x, y, width, height) {
  const png = await sharp(Buffer.from(svg), { density: 360 })
    .resize(width, height, { fit: 'fill' })
    .png()
    .toBuffer()

  return `<img style="position:absolute;left:${x}px;top:${y}px;width:${width}px;height:${height}px" src="data:image/png;base64,${png.toString('base64')}"/>`
}

// Leave room for the stacked headline by dropping the left palm and lifting the birds.
const skyline = readFileSync('public/preview.svg', 'utf8')
  .replace(/<use href="#p" transform="translate\(89[^>]+>/, '')
  .replace('d="M95 61', 'transform="translate(-28 -30)" d="M95 61')

const stars = Array.from(
  { length: 5 },
  (_, i) =>
    `<path transform="translate(${i * 48} 0)" fill="#ffca65" d="M19 0L24 13L38 14L27 23L31 37L19 29L7 37L11 23L0 14L14 13Z"/>`
).join('')

const strip = `<svg xmlns="http://www.w3.org/2000/svg" width="234" height="38" viewBox="0 0 234 38">${stars}</svg>`

function text(label, x, y, font, size, weight, spacing, color) {
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:1300px;height:${size * 1.4}px;font-family:${font};font-size:${size}px;line-height:1;font-weight:${weight};color:${color};letter-spacing:${spacing}px;white-space:nowrap">${label}</div>`
}

const html = `<div style="width:1200px;height:630px;position:relative;overflow:hidden;background:${cream}">
  ${text('GRAND THEFT AUTO VI', 58, 48, 'Mono', 24, 700, 2, ink)}
  <div style="position:absolute;left:390px;top:60px;width:750px;height:3px;background:${ink}"></div>
  ${text('LEONIDA', 53, 104, 'Big', 170, 900, -4.25, ink)}
  ${text('AFTER HOURS', 52, 270, 'Big', 141, 900, -3.525, '#cb3551')}
  ${await artwork(skyline, 598, 169, 602, 318)}
  <div style="position:absolute;left:0;top:487px;width:1200px;height:143px;background:${ink}"></div>
  ${text(caption, 58, 541, 'Body', 33, 600, -1, cream)}
  ${await artwork(strip, 904, 539, 234, 38)}
</div>`

const width = 1200
const height = 630
const png = await renderer.render(html, { width, height, format: 'png' })
const hash = createHash('sha256').update(png).digest('hex').slice(0, 20)
const url = `/images/${hash}.png`
const alt = `Grand Theft Auto VI · Leonida After Hours · ${caption}`
writeFileSync('public' + url, png)

writeFileSync(
  'lib/social-image.json',
  JSON.stringify({ url, width, height, alt }, null, 2) + '\n'
)
