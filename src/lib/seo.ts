import type { Metadata } from 'next'

import { defaultLocale, locales, type Locale } from '@/i18n/locales'

/**
 * Saytning to'liq manzili (canonical, ulashish havolalari, og:image, sitemap).
 * Vercel'da production domeni Vercel'ning o'zidan olinadi: NEXT_PUBLIC_SERVER_URL eski yoki boshqa
 * domenni ko'rsatib qolsa ham havolalar sayt ochilgan domenga olib boradi (o'z domeni ulansa — o'sha).
 */
export const serverURL = (
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
).replace(/\/$/, '')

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

/** Qidiruv natijasida kesilmasligi uchun matnni so'z chegarasida qisqartiradi (oxiriga "…") */
export const clip = (text: string | null | undefined, max: number): string | undefined => {
  const s = (text ?? '').replace(/\s+/g, ' ').trim()
  if (!s) return undefined
  if (s.length <= max) return s
  const cut = s.slice(0, max - 1)
  const sp = cut.lastIndexOf(' ')
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,.;:—–-]+$/, '')}…`
}

/** Meta tavsif: ~155 belgi */
export const metaDesc = (text: string | null | undefined) => clip(text, 155)
