import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { Renderer } from '@takumi-rs/core'
import sharp from 'sharp'
import picks from '../lib/activities.json' with { type: 'json' }
import post from '../app/blog/seven.json' with { type: 'json' }

const renderer = new Renderer()

for (const [name, slug, weight] of [
  ['Big', 'big-shoulders', 900],
  ['Mono', 'ibm-plex-mono', 700],
  ['Body', 'inter', 600]
]) {
  const file = `node_modules/@fontsource/${slug}/files/${slug}-latin-${weight}-normal.woff2`
  await renderer.registerFont({ name, weight, data: readFileSync(file) })
}

const ink = '#171327',
  paper = '#fff8eb',
  pink = '#ff7389',
  gold = '#ffd071'

const out = 'work/' + post.slug

const src = post.items.map(
  ({ id }) => 'public' + picks.find((p) => p.shortId === id).img
)

function box(x, y, w, h, bg, extra = '') {
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${bg};${extra}"></div>`
}

function line(label, x, y, size, font = 'Big', color = paper) {
  const spacing = font === 'Mono' ? 1.6 : -size * 0.017
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:1800px;height:${size * 1.4}px;font-family:${font};font-weight:${font === 'Big' ? 900 : font === 'Body' ? 600 : 700};font-size:${size}px;line-height:1;letter-spacing:${spacing}px;color:${color};white-space:nowrap">${label}</div>`
}

async function photo(path, w, h, x = 0, y = 0) {
  const image = await sharp(path)
    .resize(w, h)
    .modulate({ brightness: path.startsWith('docs') ? 1 : 1.27 })
    .jpeg({ quality: 95 })
    .toBuffer()

  return `<img src="data:image/jpeg;base64,${image.toString('base64')}" style="position:absolute;top:${y}px;left:${x}px;width:${w}px;height:${h}px"/>`
}

async function render(content, width, height) {
  const html = `<div style="width:${width}px;height:${height}px;position:relative;overflow:hidden;background:${ink}">${content}</div>`
  const png = await renderer.render(html, { width, height, format: 'png' })

  return sharp(png)
    .jpeg({ quality: 93, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toBuffer()
}

function publish(image) {
  const hash = createHash('sha256').update(image).digest('hex').slice(0, 20)
  const path = '/images/' + hash + '.jpg'
  writeFileSync('public' + path, image)
  return path
}

function brand(y) {
  return (
    box(68, y, 62, 43, pink, 'transform:skewX(-12deg)') +
    line('VI', 86, y + 5, 32, 'Big', ink) +
    line('LEONIDA AFTER HOURS', 150, y + 8, 28, 'Mono')
  )
}

const slides = []

for (const height of [1350, 1920]) {
  const tall = height === 1920
  const dir = out + '/' + (tall ? 'tiktok' : 'instagram-threads')
  mkdirSync(dir, { recursive: true })
  const y = tall ? 846 : 606
  const top = tall ? 190 : 56
  const foot = tall ? 1478 : 1238

  for (let i = 0; i < post.items.length + 2; i++) {
    const item = post.items[i - 1]
    let body

    if (item || !i) {
      const bottom = y + 130
      body = await photo(i ? src[i - 1] : src[1], 1080, bottom)

      body += box(
        0,
        0,
        1080,
        top + 165,
        'linear-gradient(180deg, #100b20d9, #100b2000)'
      )

      body += box(
        0,
        y - 210,
        1080,
        341,
        'linear-gradient(180deg, #17132700, #171327)'
      )

      body += brand(top)

      if (item) {
        body +=
          box(69, y - 36, 142, 54, gold) +
          line('0' + i + ' / 07', 81, y - 23, 25, 'Mono', ink)

        body += line(item.place.toUpperCase(), 232, y - 24, 27, 'Mono', gold)

        body +=
          line(item.headline[0], 63, y + 46, 112) +
          line(item.headline[1], 63, y + 160, 112, 'Big', pink)

        body += item.lines
          .map((s, j) => line(s, 69, y + 324 + j * 54, tall ? 38 : 40, 'Body'))
          .join('')
      } else {
        body += line('7', 54, y - 59, 313, 'Big', gold)

        body +=
          line('THINGS YOU', 218, y - 28, 130) +
          line('PROBABLY', 218, y + 102, 130)

        body +=
          line('MISSED IN', 62, y + 253, 133) +
          line('GTA 6', 622, y + 253, 133, 'Big', pink)

        body += line('How many have you found?', 70, y + 452, 44, 'Body')
      }
    } else {
      body =
        brand(top) +
        (await photo('docs/screenshots/map.webp', 1100, 480, -10, top + 101))

      body += box(0, top + 96, 1080, 9, gold) + box(0, top + 576, 1080, 9, gold)
      const base = tall ? 866 : 686

      body +=
        line('FIND ALL SEVEN', 62, base, 119) +
        line('ON THE MAP', 62, base + 124, 119, 'Big', pink)

      body +=
        line(
          'Open a pin for directions and check',
          68,
          base + 299,
          42,
          'Body'
        ) + line('off each stop as you go.', 68, base + 355, 42, 'Body')

      body += line(
        'gta-6-after-hours.transitivebullsh.it',
        68,
        base + 460,
        34,
        'Mono',
        gold
      )
    }

    const n = post.items.length + 2

    for (let j = 0; j < n; j++)
      body += box(70 + j * 69, foot + 16, 59, 7, j === i ? gold : '#625a76')

    body += line(
      i === n - 1 ? 'SAVE THIS' : 'SWIPE  >',
      750,
      foot,
      32,
      'Mono',
      gold
    )

    const jpeg = await render(body, 1080, height)
    writeFileSync(`${dir}/0${i + 1}.jpg`, jpeg)
    if (!tall) slides.push(publish(jpeg))
  }
}

const og = await render(
  (await photo(src[1], 780, 630, 420)) +
    box(420, 0, 410, 630, 'linear-gradient(90deg,#171327,#17132700)') +
    brand(52) +
    line('7 THINGS YOU', 64, 149, 100) +
    line('PROBABLY MISSED', 64, 257, 99) +
    line('IN GTA 6', 64, 372, 138, 'Big', pink),
  1200,
  630
)

writeFileSync(
  'app/blog/seven-images.json',
  JSON.stringify({ slides, og: publish(og) }, null, 2) + '\n'
)
