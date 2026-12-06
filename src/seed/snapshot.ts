/**
 * Bazadagi kontentni JSON'ga eksport qiladi (bazasiz demo rejimi uchun) va rasmlarni public/media'ga ko'chiradi.
 * Ishga tushirish: npm run snapshot  (lokal Postgres ishlab turgan bo'lishi kerak)
 * Natija: src/data/snapshot.json — DATABASE_URL bo'lmasa sayt ma'lumotni shu fayldan oladi (src/lib/cms.ts).
 */
import fs from 'fs'
import path from 'path'
import { getPayload, type CollectionSlug } from 'payload'

import config from '@payload-config'
import { locales } from '@/i18n/locales'

const COLLECTIONS: CollectionSlug[] = [
  'news',
  'programs',
  'leaders',
  'documents',
  'partners',
  'events',
  'research-centers',
  'grants',
  'clubs',
  'faq',
  'search',
]

const payload = await getPayload({ config })
const out: {
  globals: Record<string, Record<string, unknown>>
  collections: Record<string, Record<string, unknown[]>>
} = { globals: {}, collections: {} }

for (const g of payload.config.globals) {
  out.globals[g.slug] = {}
  for (const locale of locales)
    out.globals[g.slug][locale] = await payload.findGlobal({
      slug: g.slug,
      locale,
      fallbackLocale: 'uz',
      depth: 2,
    })
}

for (const c of COLLECTIONS) {
  out.collections[c] = {}
  for (const locale of locales) {
    const res = await payload.find({
      collection: c,
      locale,
      fallbackLocale: 'uz',
      depth: 2,
      pagination: false,
    })
    out.collections[c][locale] = res.docs
  }
}

// Fayl manzillari: "http://host/api/media/file/x.jpg" → "/media/x.jpg" (public papkadan beriladi)
const json = JSON.stringify(out).replace(/(https?:\/\/[^/"]+)?\/api\/media\/file\//g, '/media/')
const dataDir = path.resolve('src/data')
fs.mkdirSync(dataDir, { recursive: true })
fs.writeFileSync(path.join(dataDir, 'snapshot.json'), json)

const mediaSrc = path.resolve(process.env.MEDIA_DIR || 'media')
const mediaDst = path.resolve('public/media')
fs.rmSync(mediaDst, { recursive: true, force: true })
fs.cpSync(mediaSrc, mediaDst, { recursive: true })

console.log(
  `snapshot.json: ${(json.length / 1024).toFixed(0)} KB; rasmlar: ${fs.readdirSync(mediaDst).length} ta fayl`,
)
process.exit(0)
