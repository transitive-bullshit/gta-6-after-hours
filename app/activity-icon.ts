import type { MappedActivity } from '../lib/activities'

// Solid 24-unit silhouettes stay legible inside the small map blips.
const symbols = {
  car: 'M2 10 5 4h14l3 6 1 2v7h-2v2h-4v-2H7v2H3v-2H1v-7Zm4.5-3L5 11h14l-1.5-4ZM4 14v2h4v-2Zm12 0v2h4v-2Z',
  plane: 'M10 9V4Q12-2 14 4v5l9 5v3l-9-3v5l3 2v2l-5-1-5 1v-2l3-2v-5l-9 3v-3Z',
  boat: 'M5 11V5h5V2h4v3h5v6l-3-1V8H8v2Zm-4 2 11-4 11 4-4 7-3-1-4 2-4-2-3 1Z',
  camera:
    'M2 6h5l2-3h6l2 3h5v15H2Zm10 3a5 5 0 1 0 0 10 5 5 0 1 0 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 1 0 0-6Z',
  star: 'M12 1l3.1 7.2L23 9l-6 5.3 1.8 7.7L12 18l-6.8 4L7 14.3 1 9l7.9-.8Z',
  house: 'M1 11 12 2l11 9h-3v10h-6v-7h-4v7H4V11Z',
  gem: 'M1 9l5-6h12l5 6-11 13Zm5-1h4l2-4h-5Zm1 3 5 8-2-8Z',
  tank: 'M2.25 13h16q6 0 3 5l-3 3H5.25l-3-3q-3-3 0-5Zm2 3 2 2h11l2-2ZM3.25 11l2-6h8l2 2h8v3h-8v1Z',
  music: 'M7 5 21 2v14a3.5 3.5 0 1 1-3-3.46V7l-8 1.7V19a3.5 3.5 0 1 1-3-3.46Z',
  paw: 'M4.2 18q0-3 5-7 3-3 6 0 5 4 5 7 0 4-5 3l-3-1-3 1q-5 1-5-3ZM1.2 9a2.3 3 0 1 0 4.6 0A2.3 3 0 1 0 1.2 9Zm5-4a2.4 3.5 0 1 0 4.8 0A2.4 3.5 0 1 0 6.2 5Zm7 0a2.4 3.5 0 1 0 4.8 0A2.4 3.5 0 1 0 13.2 5Zm5 4a2.3 3 0 1 0 4.6 0A2.3 3 0 1 0 18.2 9Z',
  Mystery:
    'M4 9C4-1 20-1 20 8c0 5-6 5-6 8h-5c0-5 6-6 6-8s-5-3-6 1ZM9 18h5v5H9Z',
  Action: 'M11.5 1h8l-6 8h7L5.5 24l4-11H3.5Z',
  Comedy:
    'M1 12a11 11 0 1 0 22 0 11 11 0 1 0-22 0Zm6-6h3v5H7Zm7 0h3v5h-3ZM5 13h14c-1 9-13 9-14 0Z',
  Story: 'M2 3h20v14H11l-7 5v-5H2Zm4 6v3h3V9Zm5 0v3h3V9Zm5 0v3h3V9Z',
  Secrets:
    'M1 12Q12-5 23 12 12 29 1 12Zm6 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0Zm2 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z',
  done: 'M.5 13l4-4 5 5L19.5 3l4 4-14 15Z'
}

const overrides: Record<string, keyof typeof symbols> = {
  cb9feb: 'tank',
  c314b8: 'car',
  b5c29a: 'car',
  f6a821: 'Secrets',
  '15e40c': 'car',
  '4dadc0': 'paw',
  f3e15c: 'plane',
  d401d0: 'star',
  cc4d70: 'car',
  '70ae56': 'car',
  fbc806: 'car',
  '96d66f': 'car',
  '54aadb': 'car',
  '640172': 'car',
  '449e8c': 'plane',
  f2e474: 'plane',
  b35c95: 'boat',
  '74cab0': 'boat',
  '311a28': 'boat',
  '9110d7': 'boat',
  '0bbc72': 'paw',
  e909f3: 'paw',
  '4c2559': 'paw',
  '9db0ff': 'paw',
  '17e043': 'house',
  '0c33b6': 'house',
  '51c708': 'house',
  '6faabb': 'gem',
  ad7c21: 'gem',
  '5b63c1': 'gem',
  f50809: 'gem',
  e1b3e2: 'music',
  dac512: 'music',
  bbb0c2: 'camera',
  cc87c1: 'camera'
}

export function activityIcon(pick: MappedActivity, done: boolean) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const path = document.createElementNS(ns, 'path')
  const symbol = done ? 'done' : (overrides[pick.shortId] ?? pick.cat)
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  path.setAttribute('fill-rule', 'evenodd')

  path.setAttribute(
    'd',
    symbols[symbol as keyof typeof symbols] ?? symbols.star
  )

  svg.append(path)
  return svg
}
