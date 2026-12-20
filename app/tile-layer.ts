import { tileLevel } from '../lib/map-scale'
import type L from 'leaflet'
import { overview, tileUrl } from '../lib/tiles'
import { createPrefetcher } from './prefetch'

interface Tile {
  z: number
  x: number
  y: number
  url: string
}

interface Decoded extends Tile {
  image: HTMLImageElement
}

const edge = 512
const cacheLimit = 32
const simultaneous = 10

// One backing surface keeps the old level visible while a sharper one loads.
// Leaflet continues to own interaction, projection, controls and markers.
export function attachTiles(world: L.Map) {
  const canvas = document.createElement('canvas')
  const surface = canvas.getContext('2d', { alpha: false })
  if (!surface) throw new Error('Canvas unavailable')
  const ctx = surface

  canvas.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'

  canvas.setAttribute('aria-hidden', 'true')
  world.getContainer().prepend(canvas)

  const warm = createPrefetcher()
  const cache = new Map<string, Decoded>()
  const pending = new Map<string, HTMLImageElement>()
  const failed = new Map<string, number>()
  const base = new Image()
  let baseReady = false
  let disposed = false
  let frame = 0
  let retryTimer: number | undefined
  const inView = new Set<string>()

  function retry() {
    retryTimer = undefined
    redraw()
  }

  function redraw() {
    if (disposed || frame) return

    frame = requestAnimationFrame(() => {
      frame = 0
      paint()
    })
  }

  function load(queue: Tile[]) {
    while (queue.length && pending.size < simultaneous) {
      const tile = queue.shift()
      if (!tile || pending.has(tile.url) || cache.has(tile.url)) continue
      if ((failed.get(tile.url) ?? 0) > Date.now()) continue
      const image = new Image()
      pending.set(tile.url, image)
      image.fetchPriority = 'high'
      image.src = tile.url

      void image
        .decode()
        .then(
          () => {
            if (disposed) return
            cache.set(tile.url, { ...tile, image })
            failed.delete(tile.url)

            if (cache.size > cacheLimit) {
              const oldest = [...cache.keys()].find((url) => !inView.has(url))
              if (oldest) cache.delete(oldest)
            }
          },
          () => {
            if (!disposed) {
              failed.set(tile.url, Date.now() + 15000)

              if (retryTimer === undefined)
                retryTimer = window.setTimeout(retry, 15050)
            }
          }
        )
        .finally(() => {
          pending.delete(tile.url)
          redraw()
        })
    }
  }

  function paint(notify = false) {
    const zoom = world.getZoom()
    const level = tileLevel(zoom)
    const { x: width, y: height } = world.getSize()
    if (!width || !height) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)

    const w = Math.round(width * dpr),
      h = Math.round(height * dpr)

    if (canvas.width !== w) canvas.width = w
    if (canvas.height !== h) canvas.height = h
    const origin = world.latLngToContainerPoint([0, 0])
    const size = edge * 2 ** (zoom - level)

    const minX = Math.floor(-origin.x / size),
      maxX = Math.ceil((width - origin.x) / size) - 1

    const minY = Math.floor(-origin.y / size),
      maxY = Math.ceil((height - origin.y) / size) - 1

    const visible: Tile[] = []

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        const url = tileUrl(level, x, y)
        if (url) visible.push({ z: level, x, y, url })
      }
    }

    ctx.fillStyle = '#015a90'
    ctx.fillRect(0, 0, w, h)

    if (baseReady) {
      const span = 256 * 2 ** zoom * dpr
      ctx.drawImage(base, origin.x * dpr, origin.y * dpr, span, span)
    }

    // Reproject cached lower and higher detail tiles, nearest level last.
    // Round shared edges in device pixels to avoid seams at fractional zoom.
    const fallback = visible.every((t) => cache.has(t.url))
      ? []
      : [...cache.values()].filter(
          (t) => t.z !== level && (!baseReady || t.z >= 3)
        )

    fallback.sort((a, b) => Math.abs(b.z - level) - Math.abs(a.z - level))

    for (const tile of [...fallback, ...visible]) {
      const decoded = cache.get(tile.url)
      if (!decoded) continue
      const side = edge * 2 ** (zoom - tile.z)

      const left = origin.x + side * tile.x,
        top = origin.y + side * tile.y

      if (left >= width || top >= height || left + side <= 0 || top + side <= 0)
        continue

      const x = Math.round(left * dpr),
        y = Math.round(top * dpr)

      const right = Math.round((left + side) * dpr),
        bottom = Math.round((top + side) * dpr)

      ctx.drawImage(decoded.image, x, y, right - x, bottom - y)
      cache.delete(tile.url)
      cache.set(tile.url, decoded)
    }

    inView.clear()

    for (const tile of visible) {
      inView.add(tile.url)
      const later = failed.get(tile.url)

      if (later && later > Date.now() && retryTimer === undefined)
        retryTimer = window.setTimeout(retry, later - Date.now() + 50)
    }

    load(visible)
    if (notify) warm.update(level, minX, minY, maxX, maxY)
  }

  function changed() {
    paint(true)
  }

  base.fetchPriority = 'high'
  base.src = overview

  void base.decode().then(
    () => {
      baseReady = true
      redraw()
    },
    () => {}
  )

  world.on('move resize', changed)
  changed()

  return () => {
    disposed = true
    world.off('move resize', changed)
    warm.dispose()
    window.clearTimeout(retryTimer)
    cancelAnimationFrame(frame)
    for (const image of pending.values()) image.removeAttribute('src')
    pending.clear()
    cache.clear()
    canvas.remove()
  }
}
