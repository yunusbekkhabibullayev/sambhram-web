import type { Field } from 'payload'

export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[ʻʼ'‘’`]/g, '')
    .replace(/[^a-z0-9а-яёўқғҳ]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)

/** Sarlavhadan avtomatik yasaladigan, URL uchun slug maydoni. */
export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: "Bo'sh qoldirilsa sarlavhadan avtomatik yasaladi.",
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value)
        const source = data?.[from]
        if (typeof source === 'string' && source.trim()) return slugify(source)
        return value
      },
    ],
  },
})
