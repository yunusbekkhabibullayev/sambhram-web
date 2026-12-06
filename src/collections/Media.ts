import type { CollectionConfig } from 'payload'

import { anyone, editors } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Fayl', plural: 'Media va fayllar' },
  admin: { group: 'Kontent', defaultColumns: ['filename', 'alt', 'mimeType', 'updatedAt'] },
  access: {
    read: anyone,
    create: editors,
    update: editors,
    delete: editors,
  },
  fields: [
    {
      name: 'alt',
      label: 'Muqobil matn (rasm tavsifi)',
      type: 'text',
      localized: true,
      admin: { description: "Ko'zi ojizlar va qidiruv tizimlari uchun. PDF uchun hujjat nomini yozing." },
    },
  ],
  upload: {
    // Production'da Docker volume shu papkaga ulanadi (MEDIA_DIR=/app/media).
    staticDir: process.env.MEDIA_DIR || 'media',
    mimeTypes: ['image/*', 'application/pdf'],
    imageSizes: [
      { name: 'thumb', width: 320 },
      { name: 'card', width: 800 },
      { name: 'hero', width: 1920 },
    ],
    adminThumbnail: 'thumb',
    focalPoint: true,
  },
}
