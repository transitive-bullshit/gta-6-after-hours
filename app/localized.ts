import { useMessages } from 'next-intl'
import { localizedActivities, localizedTopics } from './dictionaries'

export function useActivities() {
  return localizedActivities(useMessages())
}

export function useTopics() {
  return localizedTopics(useMessages())
}
