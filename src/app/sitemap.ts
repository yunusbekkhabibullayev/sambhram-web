import type { MetadataRoute } from 'next'

import { locales } from '@/i18n/locales'
import { getPayloadClient } from '@/lib/cms'
import { serverURL } from '@/lib/seo'

// Build paytida bazaga ulanmaslik uchun so'rov paytida yaratiladi.
export const dynamic = 'force-dynamic'

const STATIC = ['', '/universitet', '/talim', '/qabul', '/yangiliklar', '/ilm-fan', '/xalqaro', '/talabalar-hayoti', '/ochiq-malumotlar', '/aloqa']

const entry = (path: string, lastModified?: string | Date): MetadataRoute.Sitemap[number] => ({
  url: `${serverURL}/uz${path}`,
  lastModified,
  alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${serverURL}/${l}${path}`])) },
})

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items: MetadataRoute.Sitemap = STATIC.map((p) => entry(p))
  try {
    const payload = await getPayloadClient()
    const [news, programs, leaders] = await Promise.all([
      payload.find({ collection: 'news', where: { _status: { equals: 'published' } }, limit: 5000, depth: 0, select: { slug: true, updatedAt: true } }),
      payload.find({ collection: 'programs', limit: 500, depth: 0, select: { slug: true, updatedAt: true } }),
      payload.find({ collection: 'leaders', limit: 100, depth: 0, select: { slug: true, updatedAt: true } }),
    ])
    for (const p of programs.docs) if (p.slug) items.push(entry(`/talim/${p.slug}`, p.updatedAt))
    for (const l of leaders.docs) if (l.slug) items.push(entry(`/universitet/rahbariyat/${l.slug}`, l.updatedAt))
    for (const n of news.docs) if (n.slug) items.push(entry(`/yangiliklar/${n.slug}`, n.updatedAt))
  } catch (err) {
    console.error('[sitemap]', err)
  }
  return items
}
