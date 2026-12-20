import tiles from './tiles.json'

export const overview: string = tiles.overview

const rows: Record<string, { start: number; ids: string }> = tiles.rows

export function tileUrl(z: number, x: number, y: number): string | undefined {
  const row = rows[`${z}/${y}`]
  if (!row || !Number.isInteger(x)) return
  const offset = (x - row.start) * 3
  if (offset < 0 || offset >= row.ids.length) return

  const hash =
    tiles.hashes[Number.parseInt(row.ids.slice(offset, offset + 3), 36)]

  return hash ? `/tiles/${hash}.webp` : undefined
}
