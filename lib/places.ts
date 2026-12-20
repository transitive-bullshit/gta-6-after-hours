import geography from './labels.json'
import { landmarks, type LandmarkIcon } from './landmarks'
import titles from './short-titles.json'

type Place = [string, string, number, number, LandmarkIcon?]

export const places: Place[] = [...(geography as Place[])]
const normalize = (s: string) => s.trim().toLowerCase().replace(/[’']/g, '')
const names = new Map(places.map((place) => [normalize(place[0]), place]))

for (const [name, icon, x, y, aliases] of landmarks) {
  const place: Place = [name, 'story', -y / 4, x / 4, icon]
  places.push(place)
  for (const alias of [name, ...aliases]) names.set(normalize(alias), place)
  const [base, chapter] = name.split(' · Ch. ')

  if (base && chapter) {
    names.set(normalize(base), place)
    names.set('chapter ' + chapter, place)
    names.set('chapter ' + chapter + ' safehouse', place)
  }
}

export const findPlace = (query: string) => names.get(normalize(query))
export const shortTitles: Record<string, string> = titles
