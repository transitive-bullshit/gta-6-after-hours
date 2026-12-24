import { isLocale } from '../languages'
import { mappedActivities } from '../../lib/activities'
import { posts } from './registry'
export { posts }

export function displayDate(date: string, locale: string) {
  return new Date(date).toLocaleDateString(locale, {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
}

export function postSocialImage(post: (typeof posts)[number], locale: string) {
  return post.social[isLocale(locale) ? locale : 'en']
}

// Keep the in-page photos on immutable paths for next/image.
export function postImage(post: (typeof posts)[number], locale: string) {
  if (locale === 'en') return post.og
  const cover = mappedActivities.find((pick) => pick.shortId === post.coverId)
  if (!cover) throw Error('Missing blog cover ' + post.coverId)
  return cover.img
}
