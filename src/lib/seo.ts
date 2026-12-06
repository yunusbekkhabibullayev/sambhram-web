import type { Metadata } from 'next'

import { defaultLocale, locales, type Locale } from '@/i18n/locales'

export const serverURL = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(
  /\/$/,
  '',
)

/** canonical + hreflang (uz/en/ru va x-default) — `path` til prefiksisiz, masalan "/qabul". */
export const alternates = (locale: Locale, path: string): Metadata['alternates'] => {
  const p = path === '/' ? '' : path
  return {
    canonical: `/${locale}${p}`,
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, `/${l}${p}`])),
      'x-default': `/${defaultLocale}${p}`,
    },
  }
}
