'use client'
import { languages, locales } from './languages'
import { localPath } from './i18n'

export function LanguagePicker({
  locale,
  label
}: {
  locale: string
  label: string
}) {
  return (
    <label className='languagePicker'>
      <svg
        aria-hidden='true'
        width='18'
        height='18'
        viewBox='0 0 24 24'
        stroke='currentColor'
        fill='none'
        strokeWidth='1.7'
      >
        <circle cx='12' cy='12' r='10' />
        <ellipse cx='12' cy='12' rx='4.5' ry='10' />
        <path d='M2 12h20' />
      </svg>
      <select
        aria-label={label}
        value={locale}
        onChange={(e) => {
          const path =
            locale === 'en'
              ? location.pathname
              : location.pathname.slice(locale.length + 1) || '/'

          location.assign(
            localPath(e.target.value, path) + location.search + location.hash
          )
        }}
      >
        {locales.map((l) => (
          <option value={l} lang={l} key={l}>
            {languages[l]}
          </option>
        ))}
      </select>
    </label>
  )
}
