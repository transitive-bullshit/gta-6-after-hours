import { tileUrl } from '../lib/tiles'

const concurrency = 3
const settleMs = 700

interface Viewport {
  z: number
  minX: number
  minY: number
  maxX: number
  maxY: number
}

export function planTiles(view: Viewport, warmed: ReadonlySet<string>) {
  const priorities = new Map<string, number>()
  const visible = new Set<string>()

  for (let z = 1; z <= 8; z++) {
    const side = 2 ** (z - 1)
    const factor = 2 ** (z - view.z)

    for (let x = 0; x < side; x++) {
      for (let y = 0; y < side; y++) {
        const url = tileUrl(z, x, y)
        if (!url || warmed.has(url)) continue

        // Count tile rings beyond the viewport at each candidate level.
        const distance = Math.max(
          0,
          x + 1 - (view.maxX + 1) * factor,
          view.minX * factor - x,
          y + 1 - (view.maxY + 1) * factor,
          view.minY * factor - y
        )

        if (z === view.z && !distance) {
          visible.add(url)
          continue
        }

        // A repeated hash (typically water) needs only its nearest position.
        const score = distance + Math.abs(z - view.z)

        if (score < (priorities.get(url) ?? Infinity))
          priorities.set(url, score)
      }
    }
  }

  return [...priorities]
    .filter(([url]) => !visible.has(url))
    .sort((a, b) => b[1] - a[1])
    .map(([url]) => url)
}

interface Connection extends EventTarget {
  saveData?: boolean
}

export function createPrefetcher() {
  const connection = (navigator as Navigator & { connection?: Connection })
    .connection

  const warmed = new Set<string>()
  const active = new Set<string>()
  const controller = new AbortController()
  let view: Viewport | undefined
  let queue: string[] = []
  let timer: number | undefined

  const allowed = () =>
    !document.hidden &&
    !connection?.saveData &&
    !controller.signal.aborted &&
    navigator.onLine !== false

  async function cacheTile(url: string) {
    active.add(url)

    try {
      // Use the browser's HTTP cache. Never hold on to decoded background tiles.
      const response = await fetch(url, {
        cache: 'force-cache',
        priority: 'low',
        signal: controller.signal
      })

      if (response.ok) {
        await response.arrayBuffer()
        warmed.add(url)
      }
    } catch {
      // Offline, cancelled and failed requests can be retried at the next idle period.
    } finally {
      active.delete(url)
      pump()
    }
  }

  function pump() {
    while (allowed() && active.size < concurrency && queue.length) {
      const url = queue.pop()
      if (url && !active.has(url) && !warmed.has(url)) void cacheTile(url)
    }
  }

  function pause() {
    window.clearTimeout(timer)
    queue = []
    view = undefined
  }

  function schedule() {
    window.clearTimeout(timer)
    queue = []
    if (!view || !allowed()) return

    timer = window.setTimeout(() => {
      if (view && allowed()) {
        queue = planTiles(view, warmed)
        pump()
      }
    }, settleMs)
  }

  const options = { signal: controller.signal }
  document.addEventListener('visibilitychange', schedule, options)
  connection?.addEventListener('change', schedule, options)
  window.addEventListener('online', schedule, options)
  window.addEventListener('offline', schedule, options)

  return {
    update(z: number, minX: number, minY: number, maxX: number, maxY: number) {
      view = { z, minX, minY, maxX, maxY }
      schedule()
    },
    pause,
    dispose() {
      pause()
      controller.abort()
    }
  }
}
