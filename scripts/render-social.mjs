import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { Renderer } from '@takumi-rs/core'
import sharp from 'sharp'

import { brandName, locales } from '../app/languages.ts'
import { localArtwork } from './localized-social.mjs'
import englishCover from '../app/blog/seven-images.json' with { type: 'json' }
import seven from '../app/blog/seven.json' with { type: 'json' }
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
const caption = 'What to do after the credits roll'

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

const city = await artwork(skyline, 598, 169, 602, 318)
const rating = await artwork(strip, 904, 539, 234, 38)

function guide(title, tagline) {
  return `<div style="width:1200px;height:630px;position:relative;overflow:hidden;background:${cream}">
  ${text('GRAND THEFT AUTO VI', 58, 48, 'Mono', 24, 700, 2, ink)}
  <div style="position:absolute;left:390px;top:60px;width:750px;height:3px;background:${ink}"></div>
  ${text('LEONIDA', 53, 104, 'Big', 170, 900, -4.25, ink)}
  ${title}
  ${city}
  <div style="position:absolute;left:0;top:487px;width:1200px;height:143px;background:${ink}"></div>
  ${tagline}
  ${rating}
</div>`
}

const width = 1200
const height = 630
const blogPath = '/social/' + seven.slug
mkdirSync('public' + blogPath, { recursive: true })

function publish(url, data) {
  const version = createHash('sha256').update(data).digest('hex').slice(0, 12)
  writeFileSync('public' + url, data)
  return url + '?v=' + version
}

async function render(url, html) {
  const png = await renderer.render(html, { width, height, format: 'png' })

  const data = url.endsWith('.jpg')
    ? await sharp(png)
        .jpeg({ quality: 93, mozjpeg: true, chromaSubsampling: '4:4:4' })
        .toBuffer()
    : png

  return publish(url, data)
}

const images = {
  en: {
    url: await render(
      '/social/en.png',
      guide(
        text('AFTER HOURS', 52, 270, 'Big', 141, 900, -3.525, '#cb3551'),
        text(caption, 58, 541, 'Body', 33, 600, -1, cream)
      )
    ),
    alt: `Grand Theft Auto VI · Leonida After Hours · ${caption}`
  }
}

const covers = {
  en: publish(blogPath + '/en.jpg', readFileSync('public' + englishCover.og))
}

const still = activities.find((p) => p.shortId === seven.items[1].id)

const photo = await sharp('public' + still.img)
  .resize(780, 630)
  .modulate({ brightness: 1.27 })
  .jpeg({ quality: 95 })
  .toBuffer()

for (const locale of locales) {
  if (locale === 'en') continue

  const { label, subtitle, caption, headline, upper } =
    await localArtwork(locale)

  const brand = brandName(locale, subtitle)
  const title = await label(upper(subtitle), 58, 342, 535, 119, '#cb3551')
  const tagline = await label(caption, 58, 558, 805, 36, cream, false)

  images[locale] = {
    url: await render('/social/' + locale + '.png', guide(title, tagline)),
    alt: `Grand Theft Auto VI · ${brand} · ${caption}`
  }

  const rows = await Promise.all(
    headline.map((row, i) =>
      label(
        upper(row),
        66,
        195 + i * 125,
        640,
        103,
        i === 2 ? '#ff7389' : '#fff8eb'
      )
    )
  )

  const blog = `<div style="width:1200px;height:630px;position:relative;overflow:hidden;background:#171327">
 <img style="position:absolute;left:420px;top:0;width:780px;height:630px" src="data:image/jpeg;base64,${photo.toString('base64')}"/>
 <div style="position:absolute;left:420px;top:0;width:435px;height:630px;background:linear-gradient(90deg,#171327,#17132700)"></div>
 <div style="position:absolute;left:68px;top:52px;width:62px;height:43px;background:#ff7389;transform:skewX(-12deg)"></div>
 ${text('VI', 86, 57, 'Big', 32, 900, -0.5, ink)}
 ${await label('LEONIDA' + upper(brand.slice('Leonida'.length)), 150, 74, 460, 27, '#fff8eb', false)}
 ${rows.join('')}
 </div>`

  covers[locale] = await render(blogPath + '/' + locale + '.jpg', blog)
}

writeFileSync('lib/social-image.json', JSON.stringify(images, null, 2) + '\n')

writeFileSync(
  'app/blog/seven-social.json',
  JSON.stringify(covers, null, 2) + '\n'
)
