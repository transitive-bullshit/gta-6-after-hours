import { english } from './english'
import { isLocale } from './languages'

export async function loadMessages(locale: string): Promise<typeof english> {
  if (!isLocale(locale)) throw Error('Unsupported locale')
  if (locale === 'en') return english

  return (
    (await import('../messages/' + locale + '.json')) as {
      default: typeof english
    }
  ).default
}
