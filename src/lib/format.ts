import type { Locale } from '@/i18n/locales'

const intlLocale: Record<Locale, string> = { uz: 'uz-Latn-UZ', en: 'en-GB', ru: 'ru-RU' }

/** 28.11.2026 ko'rinishidagi sana (barcha tillarda bir xil, aniq va qisqa). */
export const formatDate = (iso: string | null | undefined, locale: Locale): string => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(intlLocale[locale], { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Tashkent' }).format(d)
}

/** Kalendar belgisi uchun: kun va oy qisqartmasi. */
export const dayMonth = (iso: string | null | undefined, locale: Locale): { day: string; month: string } | null => {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  const day = new Intl.DateTimeFormat(intlLocale[locale], { day: '2-digit', timeZone: 'Asia/Tashkent' }).format(d)
  const month = new Intl.DateTimeFormat(intlLocale[locale], { month: 'short', timeZone: 'Asia/Tashkent' }).format(d)
  return { day, month }
}

export const telHref = (phone: string | null | undefined) => (phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : undefined)
