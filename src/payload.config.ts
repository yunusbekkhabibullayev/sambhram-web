import { postgresAdapter } from '@payloadcms/db-postgres'
import { searchPlugin } from '@payloadcms/plugin-search'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { ru } from '@payloadcms/translations/languages/ru'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { migrations } from './migrations'
import { fileURLToPath } from 'url'

import { anyone } from './access'
import { contentCollections } from './collections/content'
import { Applications, Messages } from './collections/forms'
import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { globals } from './globals'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export default buildConfig({
  serverURL,
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' — Sambhram CMS' },
  },
  i18n: { supportedLanguages: { ru, en }, fallbackLanguage: 'ru' },
  localization: {
    locales: [
      { code: 'uz', label: "O'zbekcha" },
      { code: 'en', label: 'English' },
      { code: 'ru', label: 'Русский' },
    ],
    defaultLocale: 'uz',
    fallback: true,
  },
  collections: [Users, Media, ...contentCollections, Applications, Messages],
  globals,
  editor: lexicalEditor(),
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Dev'da sxema avtomatik (push); production'da src/migrations ishga tushishda bajariladi.
    prodMigrations: migrations,
  }),
  sharp,
  csrf: [serverURL],
  plugins: [
    // Vercel'da fayllar Vercel Blob'da saqlanadi (token bo'lsagina yoqiladi); lokal va Docker'da — media papkasi
    vercelBlobStorage({
      enabled: !!process.env.BLOB_READ_WRITE_TOKEN,
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
    searchPlugin({
      collections: ['news', 'programs', 'documents'],
      localize: true,
      defaultPriorities: { programs: 30, news: 20, documents: 10 },
      searchOverrides: {
        labels: { singular: 'Qidiruv yozuvi', plural: 'Qidiruv indeksi' },
        admin: { group: 'Tizim' },
        access: { read: anyone },
        fields: ({ defaultFields }) => [
          ...defaultFields,
          { name: 'slug', type: 'text', admin: { readOnly: true } },
        ],
      },
      beforeSync: ({ originalDoc, searchDoc }) => ({
        ...searchDoc,
        slug: originalDoc?.slug,
      }),
    }),
    seoPlugin({
      collections: ['news', 'programs'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) =>
        `${(doc as { title?: string })?.title ?? ''} — Sambhram Universiteti`,
      generateDescription: ({ doc }) =>
        (doc as { excerpt?: string; summary?: string })?.excerpt ??
        (doc as { summary?: string })?.summary ??
        '',
    }),
  ],
})
