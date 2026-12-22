import config from '@fisch0920/config/oxfmt'
import { Buffer } from 'node:buffer'
import console from 'node:console'
import { createHash, randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'

import { format } from 'oxfmt'
import sharp from 'sharp'

const input = process.argv[2]

if (!input)
  throw new Error('Usage: node scripts/import-assets.mjs path/to/Leonida.html')

const root = fileURLToPath(new URL('../', import.meta.url))
const html = readFileSync(input, 'utf8')

function extract(prefix, suffix) {
  const start = html.indexOf(prefix)
  const end = html.indexOf(suffix, start + prefix.length)
  if (start < 0 || end < 0) throw new Error('Missing guide section ' + prefix)
  return JSON.parse(html.slice(start + prefix.length, end))
}

const activities = extract('const data=', ';\nconst $=')
const labels = extract('const geography=', ', namesLayer=')

const [index, images] = extract(
  '<script id="tiles" type="application/json">',
  '</script>'
)

const existing = JSON.parse(
  readFileSync(join(root, 'lib/activities.json'), 'utf8')
)

const byShortId = new Map(existing.map((pick) => [pick.shortId, pick]))
const reserved = new Set(byShortId.keys())
const imported = new Set()

for (const { shortId } of activities) {
  if (shortId == null) continue

  if (typeof shortId !== 'string' || !/^[a-f0-9]{6}$/.test(shortId))
    throw new Error('Invalid short ID: ' + shortId)

  reserved.add(shortId)
}

function newShortId() {
  let id

  do {
    id = randomBytes(3).toString('hex')
  } while (reserved.has(id))

  reserved.add(id)
  return id
}

const directories = new Set()

function save(path, bytes) {
  const file = join(root, path)
  const dir = dirname(file)

  if (!directories.has(dir)) {
    mkdirSync(dir, { recursive: true })
    directories.add(dir)
  }

  writeFileSync(file, bytes)
}

for (const pick of activities) {
  const comma = pick.img.indexOf(',')
  const type = pick.img.slice(0, comma)
  const bytes = Buffer.from(pick.img.slice(comma + 1), 'base64')

  const webp =
    type === 'data:image/webp;base64' &&
    bytes.toString('ascii', 8, 12) === 'WEBP'

  const jpeg =
    type === 'data:image/jpeg;base64' && bytes.readUInt16BE() === 0xffd8

  if (!webp && !jpeg) throw new Error('Unsupported image for ' + pick.title)
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 20)
  pick.img = '/images/' + hash + (webp ? '.webp' : '.jpg')
  save('public' + pick.img, bytes)

  for (const k of ['title', 'why', 'area', 'start']) {
    pick[k] = pick[k]
      .replaceAll('&quot;', '"')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&amp;', '&')
  }

  delete pick.search
  delete pick.id
  delete pick.rank
  delete pick.sTier

  const previous = pick.shortId
    ? byShortId.get(pick.shortId)
    : (existing.find((entry) => entry.title === pick.title) ??
      existing.find((entry) => entry.img === pick.img))

  pick.shortId ??= previous?.shortId ?? newShortId()
  pick.tier ??= previous?.tier ?? 'C'
  pick.shortTitle ??= previous?.shortTitle ?? pick.title

  if (imported.has(pick.shortId))
    throw new Error('Duplicate short ID: ' + pick.shortId)

  imported.add(pick.shortId)

  if (pick.pin) {
    delete pick.pin.id
    delete pick.pin.rank
    delete pick.pin.source
  }
}

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex').slice(0, 16)
}

const hashes = images.map((image, id) => {
  const bytes = Buffer.from(image, 'base64')

  if (bytes.toString('ascii', 8, 12) !== 'WEBP')
    throw new Error('Invalid tile ' + id)

  const hash = digest(bytes)
  save('public/tiles/' + hash + '.webp', bytes)
  return hash
})

const rows = {}
const layers = []

for (const [coordinate, id] of Object.entries(index)) {
  if (!/^\d+\/\d+\/\d+$/.test(coordinate) || !hashes[id])
    throw new Error('Invalid tile ' + coordinate)

  const [z, x, y] = coordinate.split('/').map(Number)
  const key = z + '/' + y
  rows[key] ??= []
  rows[key][x] = id

  if (z === 2)
    layers.push({
      input: Buffer.from(images[id], 'base64'),
      left: x * 1024,
      top: y * 1024
    })
}

// The source stores only occupied tiles. Trim empty margins per row and
// use three base-36 characters per tile ID, reserving "..." for holes.
const compact = {}

for (const [key, row] of Object.entries(rows)) {
  const start = row.findIndex((id) => id !== undefined)

  const ids = Array.from(row.slice(start), (id) =>
    id === undefined ? '...' : id.toString(36).padStart(3, '0')
  ).join('')

  compact[key] = { start, ids }
}

const mosaic = await sharp({
  create: { width: 2048, height: 2048, channels: 3, background: '#015a90' }
})
  .composite(layers)
  .webp({ quality: 94 })
  .toBuffer()

const overview = '/overview-' + digest(mosaic) + '.webp'
save('public' + overview, mosaic)

save(
  'lib/tiles.json',
  (
    await format(
      'tiles.json',
      JSON.stringify({ overview, hashes, rows: compact }),
      config
    )
  ).code
)

save(
  'lib/activities.json',
  (await format('activities.json', JSON.stringify(activities), config)).code
)

save(
  'lib/labels.json',
  (await format('labels.json', JSON.stringify(labels), config)).code
)

console.log(
  'Imported',
  activities.length,
  'picks,',
  labels.length,
  'labels and',
  Object.keys(index).length,
  'tiles'
)
