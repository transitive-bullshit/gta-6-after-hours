import { activityIcon } from './activity-icon'
import L from 'leaflet'
import { mappedActivities } from '../lib/activities'
import { landmarkIcon } from './landmark-icon'
import {
  overviewFrame,
  labelLevel,
  zoomDetail,
  tileLevel,
  maxTileLevel
} from '../lib/map-scale'
import { attachTiles } from './tile-layer'
import 'leaflet.markercluster'
import type { MappedActivity as Activity } from '../lib/activities'
import { findPlace, places } from '../lib/places'

const point = (t: Activity): L.LatLngTuple => [-t.pin.y / 4, t.pin.x / 4]

type Rect = [number, number, number, number]

function createNames(
  world: AtlasMap,
  layer: HTMLElement,
  clusterLabel: (count: number) => string
) {
  const entries = places.map(([name, kind, lat, lng, icon]) => {
    const el = document.createElement('span')
    el.textContent = name

    if (icon) {
      el.className = 'storyPlace'
      el.prepend(landmarkIcon(icon))
    }

    const level = labelLevel(name, kind)
    el.style.fontSize = (level === 0 ? 16 : level <= 1 ? 14 : 12) + 'px'

    if (kind.startsWith('water')) el.className = 'water'
    const line = document.createElement('i')
    el.hidden = line.hidden = true
    layer.append(line, el)
    return { name, level, lat, lng, icon, el, line, r: 0 }
  })

  entries.sort((a, b) => a.level - b.level)
  const legend = layer.parentElement?.querySelector<HTMLElement>('.legend')
  const tools = layer.parentElement?.querySelector<HTMLElement>('.maptools')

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
        node.setAttribute('aria-label', clusterLabel(l.getChildCount()))

        rects.push([x - 24, y - 24, x + 24, y + 24])
      } else individual.push({ node, x, y })
    })

    rects.push([0, 0, 58, 102]) // Keep names clear of the zoom controls.
    const detail = zoomDetail(z, world.overviewZoom)

    const closeUp = tileLevel(z) === maxTileLevel

    if (tools) {
      rects.push([
        tools.offsetLeft - 4,
        0,
        w,
        tools.offsetTop + tools.offsetHeight + 4
      ])
    }

    if (legend) {
      rects.push([
        0,
        legend.offsetTop - 4,
        legend.offsetLeft + legend.offsetWidth + 4,
        h
      ])
    }

    // Reserve the icons first. Try each caption above, below and on either side.
    const captions = individual.map(({ node, x, y }) => {
      const caption = node.querySelector<HTMLElement>('.dot span')!
      const selected = !!node.querySelector('.chosen')
      const radius = selected ? 23 : 18
      rects.push([x - radius, y - radius, x + radius, y + radius])

      return {
        node,
        x,
        y,
        selected,
        radius,
        rx: caption.offsetWidth / 2 + 3,
        ry: caption.offsetHeight / 2 + 3
      }
    })

    captions.sort((a, b) => Number(b.selected) - Number(a.selected))

    for (const { node, x, y, rx, ry, radius } of captions) {
      const offsets = [
        [0, -radius - ry],
        [0, radius + ry],
        [radius + rx, 0],
        [-radius - rx, 0]
      ] as const

      const offset =
        x >= 0 &&
        x <= w &&
        y >= 0 &&
        y <= h &&
        offsets.find(([dx, dy]) => {
          const cx = x + dx,
            cy = y + dy

          return (
            cx >= rx &&
            cx <= w - rx &&
            cy >= ry &&
            cy <= h - ry &&
            !rects.some(
              ([l, t, r, b]) =>
                cx + rx > l && cx - rx < r && cy + ry > t && cy - ry < b
            )
          )
        })

      node.classList.toggle('compact', !offset)
      if (!offset) continue
      const [dx, dy] = offset
      node.style.setProperty('--caption-x', dx + 'px')
      node.style.setProperty('--caption-y', dy + 'px')
      rects.push([x + dx - rx, y + dy - ry, x + dx + rx, y + dy + ry])
    }

    const candidates = entries.filter(
      ({ name, level }) => name === focus || detail >= level
    )

    if (focus || closeUp)
      candidates.sort(
        (a, b) =>
          Number(b.name === focus) - Number(a.name === focus) ||
          (closeUp ? Number(!!b.icon) - Number(!!a.icon) : 0)
      )

    for (const entry of candidates) if (!entry.r) entry.el.hidden = false

    for (const entry of candidates)
      if (!entry.r && entry.el.offsetWidth)
        entry.r = entry.el.offsetWidth / 2 + 4

    for (const e of active) e.el.hidden = e.line.hidden = true
    active = []

    for (const entry of candidates) {
      const { name, lat, lng, icon, el, line } = entry
      const r = entry.r + (name === focus ? 10 : 0)
      const { x, y } = world.latLngToContainerPoint([lat, lng])
      const exact = name === focus
      el.hidden = line.hidden = true
      if (x < -180 || x > w + 180 || y < -120 || y > h + 120) continue

      // Story icons sit on their coordinates, with the caption underneath.
      const above = icon ? 16 : 11
      const below = icon ? 36 : 11

      const free = (a: number, b: number) =>
        !rects.some(
          ([l, t, right, bot]) =>
            a + r > l && a - r < right && b + below > t && b - above < bot
        )

      // At district scale only show icons that fit at their real location.
      // Reserve displaced captions and leader lines for close-ups and searches.
      const fixed = icon && !closeUp && !exact
      if (fixed && (x < r || x + r > w || y < above || y + below > h)) continue

      const sign = lng < 115 ? -1 : 1
      let offset: [number, number] | undefined

      for (const dx of fixed
        ? [0]
        : exact || icon
          ? [0, r + 54, -r - 54]
          : detail < 1.4
            ? [0, sign * (r + 35), sign * (r + 64), sign * (r + 95)]
            : [0]) {
        const dy = (
          fixed ? [0] : icon ? [0, 24, -44, 66, -88] : [0, 25, -25, 50, -60, 66]
        ).find((d) => free(x + dx, y + d))

        if (dy !== undefined) {
          offset = [dx, dy]
          break
        }
      }

      if (!offset && !exact) continue
      const [dx, dy] = offset ?? [0, 0]
      rects.push([x + dx - r, y + dy - above, x + dx + r, y + dy + below])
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

  const caption = document.createElement('span')
  caption.textContent = t.shortTitle
  el.append(activityIcon(t, done), caption)

  return L.divIcon({
    className: 'activityPin',
    iconSize: [40, 40],
    html: el
  })
}

function enableSmoothWheel(world: AtlasMap) {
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
      world.overviewZoom,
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
  overviewZoom = 0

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
      Math.max(this.overviewZoom, this.getZoom() - delta),
      { duration: 0.22 }
    )
  }
}

export function createAtlas(
  container: HTMLElement,
  names: HTMLElement,
  select: (item: Activity | null) => void,
  setCanReset: (enabled: boolean) => void,
  {
    zoomInTitle,
    zoomOutTitle,
    clusterLabel
  }: {
    zoomInTitle: string
    zoomOutTitle: string
    clusterLabel: (count: number) => string
  }
) {
  let frame = overviewFrame(container.clientWidth, container.clientHeight)

  const world = new AtlasMap(container, {
    crs: L.CRS.Simple,
    // MarkerCluster requires an integer root level for standalone pins.
    minZoom: 0,
    trackResize: false,
    maxZoom: maxTileLevel,
    attributionControl: false,
    zoomControl: false,
    maxBounds: [
      [-296, -60],
      [40, 264]
    ],
    zoomAnimation: false,
    zoomSnap: 0,
    zoomDelta: 1,
    scrollWheelZoom: false,
    fadeAnimation: false
  }).setView(frame.center, frame.zoom)

  L.control.zoom({ zoomInTitle, zoomOutTitle }).addTo(world)
  world.overviewZoom = frame.zoom
  const wheel = enableSmoothWheel(world)

  const removeTiles = attachTiles(world)

  const groups = L.markerClusterGroup({
    zoomToBoundsOnClick: false,
    spiderfyOnMaxZoom: false,
    animate: false,
    showCoverageOnHover: false,
    // Leaflet rounds fractional zooms. A 60px radius leaves about 42px
    // between standalone pins at the start of a level. Captions adapt separately.
    maxClusterRadius: 60,
    disableClusteringAtZoom: 7,
    iconCreateFunction: (c) =>
      L.divIcon({
        className: 'groupPin',
        iconSize: [44, 44],
        html: '<span class=bubble>' + c.getChildCount() + '</span>'
      })
  }).addTo(world)

  let visible: Activity[] = []
  let selected: Activity | null = null
  let signature: string | undefined
  let place: ReturnType<typeof findPlace>
  const draw = createNames(world, names, clusterLabel)

  const pins = new Map<
    string,
    { pin: L.Marker; checked: boolean; chosen: boolean }
  >()

  // Leaflet may constrain the requested center to maxBounds. Compare with
  // the actual fitted view until the map size or the results change.
  let fitted: { center: L.LatLng; zoom: number } | undefined

  function refresh() {
    const target = fitted ?? resetView()

    const moved =
      target &&
      (Math.abs(world.getZoom() - target.zoom) > 1e-6 ||
        world
          .latLngToContainerPoint(target.center)
          .distanceTo(world.getSize().divideBy(2)) > 1)

    setCanReset(Boolean(selected || moved))
    draw(place?.[0] ?? '', true)
  }

  world.on('move', () => draw(place?.[0] ?? '')).on('moveend resize', refresh)

  function showOverview() {
    world.setView(frame.center, frame.zoom, { animate: false })
  }

  // Mouse and pinch zoom are anchored to the pointer. At the limit,
  // bring the whole coastline back into view even after an off-center zoom.
  const minus = container.querySelector('.leaflet-control-zoom-out')

  function enforceOverview() {
    const zoom = world.getZoom()
    if (zoom > frame.zoom + 1e-6) return
    minus?.classList.add('leaflet-disabled')
    minus?.setAttribute('aria-disabled', 'true')

    const offset = world
      .latLngToContainerPoint(frame.center)
      .distanceTo(world.getSize().divideBy(2))

    if (zoom !== frame.zoom || offset > 1) showOverview()
  }

  world.on('zoomend', enforceOverview)
  enforceOverview()

  function resize() {
    const width = container.clientWidth,
      height = container.clientHeight

    if (!width || !height) return

    const next = overviewFrame(width, height)
    const atOverview = world.getZoom() <= frame.zoom + 0.001
    if (!world.getSize().equals(L.point(width, height))) fitted = undefined
    world.invalidateSize({ animate: false })
    if (next.zoom === frame.zoom && next.center[0] === frame.center[0]) return
    wheel.stop()
    world.stop()
    frame = next
    world.overviewZoom = frame.zoom
    if (atOverview || world.getZoom() <= frame.zoom) showOverview()
    refresh()
  }

  const observer = new ResizeObserver(resize)

  observer.observe(container)

  function scrollMap() {
    document.getElementById('views')?.scrollIntoView({ block: 'start' })
  }

  const paddingTopLeft = L.point(111, 66)
  const paddingBottomRight = L.point(62, 76)

  function resetView() {
    if (
      place?.[1] === 'state' ||
      (!place && visible.length === mappedActivities.length)
    )
      return frame

    if (place) {
      const [, kind, lat, lng] = place

      const zoom =
        kind === 'story'
          ? maxTileLevel
          : kind === 'county'
            ? 3
            : kind === 'city' || kind === 'town'
              ? 4
              : 5

      return { center: L.latLng(lat, lng), zoom }
    }

    if (!visible.length) return null

    // In CRS.Simple the projected midpoint is the bounds center. Offset it
    // for the same asymmetric padding used when opening a cluster.
    const bounds = L.latLngBounds(visible.map(point))

    const zoom = Math.min(
      7,
      world.getBoundsZoom(bounds, false, paddingTopLeft.add(paddingBottomRight))
    )

    if (zoom <= frame.zoom + 1e-6) return frame
    const offset = paddingBottomRight.subtract(paddingTopLeft).divideBy(2)

    const center = world.unproject(
      world.project(bounds.getCenter(), zoom).add(offset),
      zoom
    )

    return { center, zoom }
  }

  function fit() {
    const target = resetView()
    if (!target) return
    world.setView(target.center, target.zoom, { animate: false })
    fitted = { center: world.getCenter(), zoom: world.getZoom() }
    refresh()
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
    const { layer, originalEvent } = e as {
      layer: L.MarkerCluster
      originalEvent?: KeyboardEvent
    }

    if (e.type === 'clusterkeypress' && originalEvent?.key !== 'Enter') return
    const bounds = layer.getBounds()

    afterClose(() => {
      scrollMap()
      const before = Math.round(world.getZoom())

      world.fitBounds(bounds, {
        paddingTopLeft,
        paddingBottomRight,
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
      done: Set<string>,
      query: string
    ) {
      const nextPlace = findPlace(query)
      const placeChanged = nextPlace !== place
      place = nextPlace
      const token = items.map((t) => t.shortId).join(',')
      const changed = token !== signature
      const selectionChanged = selected !== current
      selected = current
      visible = items

      if (changed || placeChanged) fitted = undefined

      if (changed || selectionChanged || placeChanged) {
        wheel.stop()
        resize()
      }

      if (changed) {
        signature = token
        groups.clearLayers()
        pins.clear()
      }

      for (const t of items) {
        const checked = done.has(t.shortId),
          chosen = t.shortId === selected?.shortId

        const entry = pins.get(t.shortId)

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
        pins.set(t.shortId, { pin, checked, chosen })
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
