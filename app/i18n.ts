import { locales } from './languages'

export const origin = 'https://gta-6-after-hours.transitivebullsh.it'

export function localPath(locale: string, path: string) {
  return locale === 'en' ? path : '/' + locale + (path === '/' ? '' : path)
}

export function alternates(locale: string, path: string) {
  const languages: Record<string, string> = {}
  for (const code of locales) languages[code] = origin + localPath(code, path)
  languages['x-default'] = origin + path
  return { canonical: origin + localPath(locale, path), languages }
}

export function ogLocale(locale: string) {
  const { language, region } = new Intl.Locale(locale).maximize()
  return language + '_' + region
}

export function brandName(locale: string, subtitle: string) {
  return 'Leonida' + (['ja', 'ko', 'zh'].includes(locale) ? '' : ' ') + subtitle
}
