import { readFileSync } from 'node:fs'
import { Renderer } from '@takumi-rs/core'
import sharp from 'sharp'

// Art-directed line breaks for the seven-things cover, in reading order.
const lines = {
  es: '7 cosas que|probablemente|te perdiste en GTA 6',
  th: '7 สิ่งที่คุณ|อาจพลาด|ใน GTA 6',
  zh: 'GTA 6 中|你可能错过的|7件事',
  ja: 'GTA 6で|見逃しがちな|7つのこと',
  de: '7 Dinge, die du|in GTA 6 wahrscheinlich|verpasst hast',
  it: '7 cose che|probabilmente|ti sei perso in GTA 6',
  pt: '7 coisas que você|provavelmente|perdeu em GTA 6',
  ru: '7 вещей, которые|вы, вероятно,|пропустили в GTA 6',
  fr: '7 trucs que vous|avez sûrement ratés|dans GTA 6',
  ko: 'GTA 6에서|아마 놓쳤을|7가지',
  id: '7 hal yang mungkin|kamu lewatkan|di GTA 6',
  vi: '7 điều bạn|có thể đã bỏ lỡ|trong GTA 6',
  tr: 'GTA 6’da|muhtemelen|kaçırdığın 7 şey',
  pl: '7 rzeczy, które|prawdopodobnie|przegapiłeś w GTA 6',
  nl: '7 dingen die je|waarschijnlijk|gemist hebt in GTA 6',
  hi: 'GTA 6 में शायद|आपने ये 7 चीज़ें|मिस की हों',
  uk: '7 речей, які ти,|мабуть, пропустив|у GTA 6',
  ms: '7 perkara yang|mungkin anda|terlepas dalam GTA 6',
  sv: '7 saker du|troligen missade|i GTA 6'
}

const scripts = {
  ja: ['jp', 'japanese'],
  zh: ['sc', 'chinese-simplified'],
  ko: ['kr', 'korean'],
  th: ['thai', 'thai'],
  hi: ['devanagari', 'devanagari']
}

export async function localArtwork(locale) {
  const renderer = new Renderer()
  const messages = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'))
  const script = scripts[locale]
  const cyrillic = ['ru', 'uk'].includes(locale)

  async function font(name, family, subset, weight) {
    const file = `node_modules/@fontsource/${family}/files/${family}-${subset}-${weight}-normal.woff2`
    await renderer.registerFont({ name, weight, data: readFileSync(file) })
  }

  if (script) await font('Local', 'noto-sans-' + script[0], script[1], 700)

  for (const subset of ['latin', 'latin-ext', 'vietnamese', 'cyrillic']) {
    await font('Body' + subset, 'inter', subset, 600)

    if (subset !== 'cyrillic')
      await font('Big' + subset, 'big-shoulders', subset, 900)
  }

  // Fit the actual glyph bounds so accents and combining marks stay inside the artwork.
  async function label(value, x, center, width, height, color, display = true) {
    const big = display && !script && !cyrillic

    const family = big
      ? 'Biglatin,Biglatin-ext,Bigvietnamese'
      : (script ? 'Local,' : '') +
        'Bodylatin,Bodylatin-ext,Bodyvietnamese,Bodycyrillic'

    const weight = big ? 900 : script ? 700 : 600
    const html = `<div style="padding:40px;font-family:${family};font-size:144px;line-height:1.5;font-weight:${weight};color:${color};white-space:nowrap">${value}</div>`

    const png = await renderer.render(html, {
      width: 5000,
      height: 320,
      format: 'png'
    })

    const { data, info } = await sharp(png)
      .trim({ threshold: 1 })
      .resize(width, height, { fit: 'inside' })
      .png()
      .toBuffer({ resolveWithObject: true })

    return `<img style="position:absolute;left:${x}px;top:${Math.round(center - info.height / 2)}px;width:${info.width}px;height:${info.height}px" src="data:image/png;base64,${data.toString('base64')}"/>`
  }

  const subtitle = messages.guide.afterHours
  const caption = messages.site.title.replace(/^GTA 6\s*[:：]\s*/, '')
  const upper = (value) => value.toLocaleUpperCase(locale)
  const headline = lines[locale].split('|')

  if (
    headline.join('').replaceAll(' ', '') !==
    messages.articles.sevenTitle.replaceAll(' ', '')
  )
    throw Error('Update share card breaks for ' + locale)

  return { label, subtitle, caption, headline, upper }
}
