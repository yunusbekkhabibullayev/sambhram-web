import config from '@payload-config'
import { getPayload, type CollectionSlug, type GlobalSlug, type Where } from 'payload'
import { cache } from 'react'

import type { Locale } from '@/i18n/locales'
import type { Config } from '@/payload-types'

import { snapshotFind, snapshotGlobal } from './snapshot'

/** Bazaga ulanish sozlanmagan (masalan Vercel demo) — kontent src/data/snapshot.json'dan o'qiladi. */
export const demoMode = !process.env.DATABASE_URL

export const getPayloadClient = cache(async () => getPayload({ config }))

type Globals = Config['globals']
type Collections = Config['collections']

/** Global (sahifa sozlamalari) — bitta so'rov ichida keshlanadi. */
export const getGlobal = cache(
  async <S extends GlobalSlug>(slug: S, locale: Locale): Promise<Globals[S]> => {
    if (demoMode) return snapshotGlobal(slug, locale) as unknown as Globals[S]
    const payload = await getPayloadClient()
    return (await payload.findGlobal({
      slug,
      locale,
      fallbackLocale: 'uz',
      depth: 1,
    })) as Globals[S]
  },
)

type ListOptions = { where?: Where; sort?: string; limit?: number; page?: number; depth?: number }

export const list = async <S extends CollectionSlug>(
  collection: S,
  locale: Locale,
  opts: ListOptions = {},
) => {
  if (demoMode) {
    const res = snapshotFind(collection, locale, opts)
    return { ...res, docs: res.docs as unknown as Collections[S][] }
  }
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection,
    locale,
    fallbackLocale: 'uz',
    depth: opts.depth ?? 1,
    limit: opts.limit ?? 100,
    page: opts.page,
    sort: opts.sort,
    where: opts.where,
    pagination: true,
  })
  return res as Omit<typeof res, 'docs'> & { docs: Collections[S][] }
}

export const findBySlug = async <S extends 'news' | 'programs' | 'leaders'>(
  collection: S,
  slug: string,
  locale: Locale,
) => {
  // Kirillcha harfli slug URL'da kodlangan holda keladi (2023-%D0%B9...) — bazadagi ko'rinishga qaytariladi
  let key = slug
  try {
    key = decodeURIComponent(slug)
  } catch {}
  const { docs } = await list(collection, locale, {
    where: { slug: { equals: key } },
    limit: 1,
    depth: 2,
  })
  return docs[0] ?? null
}

export { cmsHref, isExternal, mediaAlt, mediaUrl } from './media'
