import type { Locale } from '@/i18n/locales'

const intlLocale: Record<Locale, string> = { uz: 'uz-Latn-UZ', en: 'en-GB', ru: 'ru-RU' }

/**
 * Kontrakt narxi CMS'da bitta matn ("17 000 000 so‘m / yil") — tilga bog'liq emas.
 * Shu ko'rinishdagi qiymatning birligi tanlangan tilga o'giriladi, boshqa matn o'zgarmaydi.
 */
export const localizePrice = (price: string, unit: string): string => {
  const m = price.trim().match(/^([\d\s  .,]+)\s*so[‘’'`ʻ]?m\s*\/\s*yil$/i)
  return m ? `${m[1].trim()} ${unit}` : price
}

/** 28.11.2026 ko'rinishidagi sana (barcha tillarda bir xil, aniq va qisqa). */
export const formatDate = (iso: string | null | undefined, locale: Locale): string => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const parts = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Tashkent',
  }).formatToParts(d)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('day')}.${get('month')}.${get('year')}`
}

/** Kalendar belgisi uchun: kun va oy qisqartmasi. */
export const dayMonth = (
  iso: string | null | undefined,
  locale: Locale,
): { day: string; month: string } | null => {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  const day = new Intl.DateTimeFormat(intlLocale[locale], {
    day: '2-digit',
    timeZone: 'Asia/Tashkent',
  }).format(d)
  const month = new Intl.DateTimeFormat(intlLocale[locale], {
    month: 'short',
    timeZone: 'Asia/Tashkent',
  }).format(d)
  return { day, month }
}

/** Tadbir sanasi uchun: yil va hafta kuni (bosh harf bilan), masalan { year: '2027', weekday: 'Payshanba' }. */
export const yearWeekday = (
  iso: string | null | undefined,
  locale: Locale,
): { year: string; weekday: string } | null => {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(intlLocale[locale], { ...o, timeZone: 'Asia/Tashkent' }).format(d)
  const weekday = fmt({ weekday: 'long' })
  return {
    year: fmt({ year: 'numeric' }),
    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
  }
}

/** Kamida 7 raqam bo'lsa tel: havola, aks holda (masalan "[Telefon]" placeholder) undefined. */
export const telHref = (phone: string | null | undefined) => {
  const v = phone?.replace(/[^\d+]/g, '') ?? ''
  return v.replace(/\D/g, '').length >= 7 ? `tel:${v}` : undefined
}

/** To'g'ri email bo'lsa mailto: havola, aks holda undefined. */
export const mailHref = (email: string | null | undefined) =>
  email && /^[^\s@[\]]+@[^\s@[\]]+\.[^\s@[\]]+$/.test(email.trim())
    ? `mailto:${email.trim()}`
    : undefined

/**
 * CMS matnida hali to'ldirilmagan joy ("[ulush]%" kabi kvadrat qavsdagi belgi) bo'lsa null qaytaradi —
 * saytda chala matn ko'rinmasin. Admin panelda to'ldirilgach o'zi chiqadi.
 */
export const filled = (text: string | null | undefined): string | null =>
  text && text.trim() && !/\[[^\]]+\]/.test(text) ? text : null

/**
 * Slayder sarlavhasi uchun: oxiridagi "..." / "…" olib tashlanadi, butunlay katta harf bilan
 * yozilgan sarlavha oddiy yozuvga keltiriladi (birinchi harf katta). Ma'lumotning o'zi o'zgarmaydi.
 */
export const displayTitle = (title: string, locale: string): string => {
  let s = title.trim().replace(/\s*(\.{2,}|…)$/u, '')
  const letters = s.replace(/[^\p{L}]/gu, '')
  const upper = letters.replace(/[^\p{Lu}]/gu, '')
  if (letters.length > 8 && upper.length / letters.length > 0.7) {
    s = s.toLocaleLowerCase(locale)
    s = s.replace(/\p{L}/u, (c) => c.toLocaleUpperCase(locale))
  }
  return s
}

/** CMS sarlavhasini ko'rsatish uchun tozalash: boshidagi emoji va oxiridagi "..." / "…" olib tashlanadi */
export const cleanTitle = (s?: string | null): string => {
  const t = (s ?? '')
    .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '')
    .replace(/\s*(\.{3}|…)\s*$/, '')
  // Butunlay katta harflarda yozilgan sarlavha ("REKTOR KUBOGI" ...) — oddiy yozuvga: faqat birinchi
  // harf katta. 4+ harfli so'zlarning hammasi katta bo'lsagina (qisqartmalar — IT, AI — tegilmaydi)
  const words = t.match(/\p{L}{4,}/gu) ?? []
  if (words.length < 2 || words.some((w) => w !== w.toUpperCase())) return t
  const lower = t.toLocaleLowerCase('uz')
  const i = lower.search(/\p{L}/u)
  return i < 0 ? lower : lower.slice(0, i) + lower[i].toLocaleUpperCase('uz') + lower.slice(i + 1)
}

/** "12 IYN 2026" ko'rinishidagi qisqa sana (oy nuqtasiz) */
export const shortDate = (iso: string | null | undefined, locale: Locale): string | null => {
  const dm = dayMonth(iso, locale)
  const yw = yearWeekday(iso, locale)
  return dm && yw ? `${dm.day} ${dm.month.replace('.', '')} ${yw.year}` : null
}
