import config from '@payload-config'
import { getPayload, type CollectionSlug, type GlobalSlug, type Where } from 'payload'
import { cache } from 'react'

import type { Locale } from '@/i18n/locales'
import type { Config } from '@/payload-types'

export const getPayloadClient = cache(async () => getPayload({ config }))

type Globals = Config['globals']
type Collections = Config['collections']

/** Global (sahifa sozlamalari) — bitta so'rov ichida keshlanadi. */
export const getGlobal = cache(
  async <S extends GlobalSlug>(slug: S, locale: Locale): Promise<Globals[S]> => {
    const payload = await getPayloadClient()
    return (await payload.findGlobal({ slug, locale, fallbackLocale: 'uz', depth: 1 })) as Globals[S]
  },
)

type ListOptions = { where?: Where; sort?: string; limit?: number; page?: number; depth?: number }

export const list = async <S extends CollectionSlug>(collection: S, locale: Locale, opts: ListOptions = {}) => {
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

export const findBySlug = async <S extends 'news' | 'programs' | 'leaders'>(collection: S, slug: string, locale: Locale) => {
  const { docs } = await list(collection, locale, { where: { slug: { equals: slug } }, limit: 1, depth: 2 })
  return docs[0] ?? null
}

export { cmsHref, isExternal, mediaAlt, mediaUrl } from './media'
