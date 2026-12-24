export const languages = {
  en: 'English',
  es: 'Español',
  th: 'ไทย',
  zh: '简体中文',
  ja: '日本語',
  de: 'Deutsch',
  it: 'Italiano',
  pt: 'Português',
  ru: 'Русский',
  fr: 'Français',
  ko: '한국어',
  id: 'Bahasa Indonesia',
  vi: 'Tiếng Việt',
  tr: 'Türkçe',
  pl: 'Polski',
  nl: 'Nederlands',
  hi: 'हिन्दी',
  uk: 'Українська',
  ms: 'Bahasa Melayu',
  sv: 'Svenska'
}

export type Locale = keyof typeof languages

export const locales = Object.keys(languages) as Locale[]

export function isLocale(s: string): s is Locale {
  return Object.hasOwn(languages, s)
}

export function brandName(locale: string, subtitle: string) {
  return 'Leonida' + (['ja', 'ko', 'zh'].includes(locale) ? '' : ' ') + subtitle
}
