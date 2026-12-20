export const maxTileLevel = 8
export const tileLevel = (zoom: number) =>
  Math.max(1, Math.min(maxTileLevel, Math.round(zoom)))

// Coastline and outer islands in Leaflet's simple coordinate system.
// The square tile pyramid extends far beyond this rectangle into open water.
export function overviewFrame(width: number, height: number) {
  const top = 32
  const bottom = width < 850 ? 48 : 28

  const scale = Math.max(
    1,
    Math.min((width - 56) / 102, (height - top - bottom) / 140)
  )

  return {
    zoom: Math.log2(scale),
    center: [-123 + (top - bottom) / (2 * scale), 102] as [number, number]
  }
}

const major = new Set([
  'Vice City',
  'Port Gellhorn',
  'Hamlet',
  'Key Lento',
  'Ambrosia',
  'Grayson'
])

const districtLevel = 2

const levels: Record<string, number> = {
  city: 0.7,
  town: 1,
  subcounty: 1.45,
  area: 1.8,
  district: districtLevel,
  story: districtLevel,
  water: 2.4,
  landmark: 2.8,
  water_small: 3.5
}

export function labelLevel(name: string, kind: string) {
  return major.has(name) ? 0 : (levels[kind] ?? Infinity)
}

export function zoomDetail(zoom: number, minimum: number) {
  // Fractional overview zooms can put a full button step just below 1.
  return Math.round((zoom - minimum) * 1e6) / 1e6
}
