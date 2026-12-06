/** Client komponentlarda ham ishlatsa bo'ladigan sof yordamchilar (Payload import qilinmaydi). */
import type { Locale } from '@/i18n/locales'
import type { Media } from '@/payload-types'

/** Payload serverURL qo'shgan "http://host/api/media/..." ni nisbiy "/api/media/..." ga keltiradi. */
const relative = (url: string | null | undefined): string | null => (url ? url.replace(/^https?:\/\/[^/]+(?=\/api\/media\/)/, '') : null)

/** Media maydonidan (id yoki obyekt) rasm manzilini oladi. */
export const mediaUrl = (m: number | Media | null | undefined, size?: 'thumb' | 'card' | 'hero'): string | null => {
  if (!m || typeof m === 'number') return null
  if (size && m.sizes?.[size]?.url) return relative(m.sizes[size]!.url)
  return relative(m.url)
}

export const mediaAlt = (m: number | Media | null | undefined): string =>
  m && typeof m !== 'number' ? (m.alt ?? '') : ''

/** CMS'dagi havola: ichki (/qabul) bo'lsa til prefiksi qo'shiladi, bo'sh bo'lsa null. */
export const cmsHref = (url: string | null | undefined, locale: Locale): string | null => {
  if (!url || !url.trim()) return null
  if (url.startsWith('/')) return `/${locale}${url}`
  return url
}

export const isExternal = (href: string) => /^https?:\/\//.test(href)
