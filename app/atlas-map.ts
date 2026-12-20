import L from 'leaflet'
import { attachTiles } from './tile-layer'
import 'leaflet.markercluster'
import type { Activity } from '../lib/activities'
import { findPlace, places, shortTitles } from '../lib/places'

const point = (t: Activity): L.LatLngTuple => [-t.pin.y / 4, t.pin.x / 4]

const overview = new Set([
  'Vice City',
  'Port Gellhorn',
  'Hamlet',
  'Key Lento',
  'Millport',
  'Grayson',
  'Capri',
  'Ambrosia',
  'Belville',
  'Southwind'
])

const zooms: Record<string, number> = {
  city: 0,
  town: 0,
  area: 2,
  district: 3,
  water: 3,
  landmark: 4,
  water_small: 5,
  subcounty: 2
}

type Rect = [number, number, number, number]

function createNames(world: L.Map, layer: HTMLElement) {
  const entries = places.map(([name, kind, lat, lng]) => {
    const el = document.createElement('span')
    el.textContent = name

    el.style.fontSize =
      (kind === 'city' ? 15 : kind === 'town' ? 14 : 12) + 'px'

    if (kind.startsWith('water')) el.className = 'water'
    const line = document.createElement('i')
    el.hidden = line.hidden = true
    layer.append(line, el)
    return { name, kind, lat, lng, el, line, r: 0 }
  })

  let zoom = -1
  let active: typeof entries = []

  function draw(focus: string, force = false) {
    const z = world.getZoom()
    const { x: w, y: h } = world.getSize()

    // During a drag every anchor translates equally. Reuse the existing layout.
    if (!force && zoom === z) {
      for (const { lat, lng, el, line } of active) {
        const p = world.latLngToContainerPoint([lat, lng])
        el.style.left = line.style.left = p.x + 'px'
        el.style.top = line.style.top = p.y + 'px'
      }

      return
    }

    zoom = z
    const rects: Rect[] = []

    const individual: { node: HTMLElement; x: number; y: number }[] = []

    world.eachLayer((l) => {
      if (!(l instanceof L.Marker)) return
      const node = l.getElement()
      if (!node) return
      const { x, y } = world.latLngToContainerPoint(l.getLatLng())

      if (l instanceof L.MarkerCluster) {
        node.setAttribute(
          'aria-label',
          'Zoom to ' + l.getChildCount() + ' picks'
        )

        rects.push([x - 24, y - 24, x + 24, y + 24])
      } else individual.push({ node, x, y })
    })

    for (const { node, x, y } of individual) {
      const flip = rects.some(
        ([left, top, right, bottom]) =>
          x + 49 > left && x - 49 < right && y > top && y - 45 < bottom
      )

      node.classList.toggle('below', flip)
      rects.push([x - 49, flip ? y : y - 45, x + 49, flip ? y + 45 : y])
    }

    if (layer.hidden) return

    const candidates = entries.filter(
      ({ name, kind }) =>
        name === focus ||
        ((z >= 1.5 || overview.has(name)) && z >= (zooms[kind] ?? 99) - 0.5)
    )

    if (focus)
      candidates.sort(
        (a, b) => Number(b.name === focus) - Number(a.name === focus)
      )

    for (const entry of candidates) if (!entry.r) entry.el.hidden = false

    for (const entry of candidates)
      if (!entry.r && entry.el.offsetWidth)
        entry.r = entry.el.offsetWidth / 2 + 4

    for (const e of active) e.el.hidden = e.line.hidden = true
    active = []

    for (const entry of candidates) {
      const { name, lat, lng, el, line } = entry
      const r = entry.r + (name === focus ? 10 : 0)
      const { x, y } = world.latLngToContainerPoint([lat, lng])
      const exact = name === focus
      el.hidden = line.hidden = true
      if (x < -180 || x > w + 180 || y < -120 || y > h + 120) continue

      const free = (a: number, b: number) =>
        !rects.some(
          ([l, t, right, bot]) =>
            a + r > l && a - r < right && b + 11 > t && b - 11 < bot
        )

      const sign = lng < 115 ? -1 : 1
      let offset: [number, number] | undefined

      for (const dx of exact
        ? [0, r + 54, -r - 54]
        : z < 3
          ? [0, sign * (r + 35), sign * (r + 64), sign * (r + 95)]
          : [0]) {
        const dy = [0, 25, -25, 50, -60, 66].find((d) => free(x + dx, y + d))

        if (dy !== undefined) {
          offset = [dx, dy]
          break
        }
      }

      if (!offset && !exact) continue
      const [dx, dy] = offset ?? [0, 0]
      rects.push([x + dx - r, y + dy - 11, x + dx + r, y + dy + 11])
      el.hidden = false
      el.style.left = line.style.left = x + 'px'
      el.style.top = line.style.top = y + 'px'
      el.style.marginLeft = dx + 'px'
      el.style.marginTop = dy + 'px'
      el.classList.toggle('matched', exact)

      if (dx || dy) {
        line.hidden = false
        line.style.width = Math.hypot(dx, dy) + 'px'
        line.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)'
      }

      active.push(entry)
    }
  }

  return draw
}

function iconFor(t: Activity, done: boolean, selected: boolean) {
  const el = document.createElement('span')

  el.className = [
    'dot',
    t.pin.kind === 'Start' ? '' : 'area',
    done ? 'checked' : '',
    selected ? 'chosen' : ''
  ].join(' ')

  el.textContent = shortTitles[t.id] ?? t.title

  return L.divIcon({
    className: 'activityPin',
    iconSize: [94, 42],
    iconAnchor: [47, 42],
    html: el
  })
}

function enableSmoothWheel(world: L.Map) {
  const container = world.getContainer()

  let target: number,
    anchor: L.Point,
    frame: number | null = null

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame)
    frame = null
  }

  function step() {
    const current = world.getZoom(),
      gap = target - current

    const last = Math.abs(gap) < 0.003

    world.setZoomAround(anchor, last ? target : current + gap * 0.28, {
      animate: false
    })

    frame =
      last || world.getZoom() === current ? null : requestAnimationFrame(step)
  }

  function wheel(e: WheelEvent) {
    if (
      !e.deltaY ||
      !(e.target instanceof Element) ||
      e.target.closest('.leaflet-control')
    )
      return

    e.preventDefault()
    anchor = world.mouseEventToContainerPoint(e)

    const scale =
      e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? container.clientHeight : 1

    const delta = Math.max(
      -1,
      Math.min(1, (e.deltaY * scale) / (e.ctrlKey ? 45 : 280))
    )

    target = Math.max(
      0,
      Math.min(8, (frame ? target : world.getZoom()) - delta)
    )

    if (!frame) {
      world.stop()
      frame = requestAnimationFrame(step)
    }
  }

  container.addEventListener('wheel', wheel, { passive: false })
  container.addEventListener('pointerdown', stop, true)

  return {
    stop,
    dispose() {
      stop()
      container.removeEventListener('wheel', wheel)
      container.removeEventListener('pointerdown', stop, true)
    }
  }
}

// Leaflet's default CSS zoom animation moves only its DOM panes.
// Drive the map itself on every frame so the canvas and pins move together.
class AtlasMap extends L.Map {
  override zoomIn(delta = 1) {
    return this.flyTo(
      this.getCenter(),
      Math.min(this.getMaxZoom(), this.getZoom() + delta),
      { duration: 0.22 }
    )
  }

  override zoomOut(delta = 1) {
    return this.flyTo(
      this.getCenter(),
      Math.max(this.getMinZoom(), this.getZoom() - delta),
      { duration: 0.22 }
    )
  }
}

export function createAtlas(
  container: HTMLElement,
  names: HTMLElement,
  select: (item: Activity | null) => void
) {
  const world = new AtlasMap(container, {
    crs: L.CRS.Simple,
    minZoom: 0,
    maxZoom: 8,
    attributionControl: false,
    maxBounds: [
      [-296, -40],
      [40, 264]
    ],
    zoomAnimation: false,
    zoomSnap: 0,
    zoomDelta: 1,
    scrollWheelZoom: false,
    fadeAnimation: false
  }).setView([-128, 112], 1)

  const wheel = enableSmoothWheel(world)

  const removeTiles = attachTiles(world)

  const groups = L.markerClusterGroup({
    zoomToBoundsOnClick: false,
    spiderfyOnMaxZoom: false,
    animate: false,
    showCoverageOnHover: false,
    maxClusterRadius: (z) => (z >= 6 ? 88 : 79),
    disableClusteringAtZoom: 7,
    iconCreateFunction: (c) =>
      L.divIcon({
        className: 'groupPin',
        iconSize: [38, 38],
        html: '<span class=bubble>' + c.getChildCount() + '</span>'
      })
  }).addTo(world)

  let visible: Activity[] = []
  let selected: Activity | null = null
  let signature: string | undefined
  let place: ReturnType<typeof findPlace>
  const draw = createNames(world, names)

  const pins = new Map<
    number,
    { pin: L.Marker; checked: boolean; chosen: boolean }
  >()

  function refresh() {
    draw(place?.[0] ?? '', true)
  }

  world.on('move', () => draw(place?.[0] ?? '')).on('moveend resize', refresh)

  const observer = new ResizeObserver(() => {
    world.invalidateSize({ animate: false })
  })

  observer.observe(container)

  function scrollMap() {
    document.getElementById('views')?.scrollIntoView({ block: 'start' })
  }

  function fit() {
    if (place) {
      const [, kind, lat, lng] = place

      world.setView(
        [lat, lng],
        kind === 'state'
          ? 1
          : kind === 'county'
            ? 3
            : kind === 'city' || kind === 'town'
              ? 4
              : 5,
        { animate: false }
      )
    } else if (visible.length)
      world.fitBounds(visible.map(point), {
        paddingTopLeft: [111, 66],
        paddingBottomRight: [62, 76],
        maxZoom: 7,
        animate: false
      })
  }

  let pendingFit: (() => void) | undefined

  function afterClose(action: () => void) {
    wheel.stop()

    if (selected) {
      pendingFit = action
      select(null)
    } else action()
  }

  groups.on('clusterclick clusterkeypress', (e) => {
    const { layer, originalEvent } = e as L.LeafletEvent & {
      layer: L.MarkerCluster
      originalEvent?: KeyboardEvent
    }

    if (e.type === 'clusterkeypress' && originalEvent?.key !== 'Enter') return
    const bounds = layer.getBounds()

    afterClose(() => {
      scrollMap()
      const before = Math.round(world.getZoom())

      world.fitBounds(bounds, {
        paddingTopLeft: [111, 66],
        paddingBottomRight: [62, 76],
        maxZoom: 7,
        animate: false
      })

      if (Math.round(world.getZoom()) === before && world.hasLayer(layer))
        layer.spiderfy()

      if (e.type === 'clusterkeypress') container.focus({ preventScroll: true })
    })
  })

  return {
    fitPins() {
      afterClose(fit)
    },
    update(
      items: Activity[],
      current: Activity | null,
      done: Set<number>,
      query: string
    ) {
      const nextPlace = findPlace(query)
      const placeChanged = nextPlace !== place
      place = nextPlace
      const token = items.map((t) => t.id).join(',')
      const changed = token !== signature
      const selectionChanged = selected !== current
      selected = current
      visible = items

      if (changed || selectionChanged || placeChanged) {
        wheel.stop()
        world.invalidateSize({ animate: false })
      }

      if (changed) {
        signature = token
        groups.clearLayers()
        pins.clear()
      }

      for (const t of items) {
        const checked = done.has(t.id),
          chosen = t.id === selected?.id

        const entry = pins.get(t.id)

        if (entry && entry.checked === checked && entry.chosen === chosen)
          continue

        const icon = iconFor(t, checked, chosen)
        const title = t.title
        const pin = entry?.pin ?? L.marker(point(t), { title, icon })

        if (entry) pin.setIcon(icon)
        else {
          pin
            .on('click', () => {
              select(t)
              scrollMap()
            })
            .on('add', () =>
              pin.getElement()?.setAttribute('aria-label', title)
            )
        }

        pin.setZIndexOffset(chosen ? 1000 : 0)
        pins.set(t.id, { pin, checked, chosen })
      }

      if (changed)
        groups.addLayers(Array.from(pins.values(), (entry) => entry.pin))

      if (selected && (changed || selectionChanged))
        world.setView(point(selected), Math.max(7, world.getZoom()), {
          animate: false
        })
      else if (changed || placeChanged) fit()
      else if (!selected && pendingFit) pendingFit()
      else if (selectionChanged && document.activeElement === document.body)
        container.focus({ preventScroll: true })

      pendingFit = undefined
      refresh()
    },
    dispose() {
      observer.disconnect()
      wheel.dispose()
      removeTiles()
      world.remove()
      names.replaceChildren()
    }
  }
}
