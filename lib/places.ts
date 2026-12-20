import geography from './labels.json'
import titles from './short-titles.json'

export const places = geography as [string, string, number, number][]
const names = new Map(places.map((place) => [place[0].toLowerCase(), place]))
export const findPlace = (query: string) =>
  names.get(query.trim().toLowerCase())
export const shortTitles: Record<string, string> = titles
