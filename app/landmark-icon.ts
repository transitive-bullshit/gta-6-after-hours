import type { LandmarkIcon } from '../lib/landmarks'

const paths: Record<LandmarkIcon, string> = {
  home: 'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  club: 'M3 4h18l-9 10L3 4Zm9 10v7m-5 0h10M7 8h10',
  garage:
    'M21 6a6 6 0 0 1-7.6 7.6L6 21a2.2 2.2 0 0 1-3-3l7.4-7.4A6 6 0 0 1 18 3l-4 4 3 3Z',
  diamond: 'M2 9l5-6h10l5 6-10 12L2 9Zm0 0h20M9 4 7.5 9 12 21l4.5-12L15 4',
  anchor:
    'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM12 8v13M7 11h10M2 14q1 6 10 7 9-1 10-7m-20 0 4 2m16-2-4 2',
  contact: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0Z',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3'
}

export function landmarkIcon(kind: LandmarkIcon) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const path = document.createElementNS(ns, 'path')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('class', kind)
  path.setAttribute('d', paths[kind])
  svg.append(path)
  return svg
}
