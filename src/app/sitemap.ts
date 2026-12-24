import type { MetadataRoute } from 'next'

import { STAFF, staffSlug } from '@/data/staff'
import { locales } from '@/i18n/locales'
import { list } from '@/lib/cms'
import { serverURL } from '@/lib/seo'

// Build paytida bazaga ulanmaslik uchun so'rov paytida yaratiladi.
export const dynamic = 'force-dynamic'

const STATIC = [
  '',
  '/universitet',
  '/talim',
  '/qabul',
  '/yangiliklar',
  '/universitet/xodimlar',
  '/xalqaro',
  '/talabalar-hayoti',
  '/talabalar-hayoti/axborot-resurs-markazi',
  '/ochiq-malumotlar',
  '/aloqa',
]

/** Har bir til alohida yozuv (uz, en, ru), har birida uchala tilning hreflang havolalari */
const entry = (path: string, lastModified?: string | Date): MetadataRoute.Sitemap =>
  locales.map((locale) => ({
    url: `${serverURL}/${locale}${path}`,
    lastModified,
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [l, `${serverURL}/${l}${path}`])),
    },
  }))

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items: MetadataRoute.Sitemap = STATIC.flatMap((p) => entry(p))
  // Professor-o'qituvchilar sahifalari kod ichidagi ro'yxatdan (src/data/staff.ts), bazaga bog'liq emas
  for (const s of STAFF) items.push(...entry(`/universitet/xodimlar/${staffSlug(s.name)}`))
  try {
    const [news, programs, leaders] = await Promise.all([
      list('news', 'uz', { where: { _status: { equals: 'published' } }, limit: 5000, depth: 0 }),
      list('programs', 'uz', { limit: 500, depth: 0 }),
      list('leaders', 'uz', { limit: 100, depth: 0 }),
    ])
    for (const p of programs.docs) if (p.slug) items.push(...entry(`/talim/${p.slug}`, p.updatedAt))
    for (const l of leaders.docs)
      if (l.slug) items.push(...entry(`/universitet/rahbariyat/${l.slug}`, l.updatedAt))
    for (const n of news.docs)
      if (n.slug) items.push(...entry(`/yangiliklar/${n.slug}`, n.updatedAt))
  } catch (err) {
    console.error('[sitemap]', err)
  }
  return items
}
