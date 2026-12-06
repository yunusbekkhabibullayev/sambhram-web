import type { Payload } from 'payload'

import tr from './data/translations.json'

/**
 * "Universitet haqida" (matnlar, tarix, tuzilma) va rahbarlar uchun inglizcha/ruscha matnlar.
 * Massivlar (qadriyatlar, raqamlar) qatorlari tillar orasida umumiy: o'zbekcha qatorlarning
 * id'lari bilan yuboriladi, aks holda qatorlar almashib o'zbekcha matn o'chib ketadi.
 */
export async function applyTranslations(payload: Payload) {
  const ctx = { disableRevalidate: true }
  const uz = await payload.findGlobal({ slug: 'about', locale: 'uz', depth: 0, overrideAccess: true })
  for (const locale of ['en', 'ru'] as const) {
    const a = tr.about[locale]
    await payload.updateGlobal({
      slug: 'about',
      locale,
      context: ctx,
      overrideAccess: true,
      data: {
        intro: a.intro,
        mission: a.mission,
        vision: a.vision,
        values: a.values,
        valuesList: (uz.valuesList ?? []).map((row, i) => ({ id: row.id, title: a.valuesList[i]?.[0] ?? row.title, text: a.valuesList[i]?.[1] ?? row.text })),
        facts: (uz.facts ?? []).map((row, i) => ({ id: row.id, value: row.value, label: a.facts[i] ?? row.label })),
        history: (uz.history ?? []).map((row, i) => ({ id: row.id, year: row.year, text: a.history[i] ?? row.text })),
        faculties: (uz.faculties ?? []).map((row, i) => ({ id: row.id, name: a.faculties[i] ?? row.name })),
        departments: (uz.departments ?? []).map((row, i) => ({ id: row.id, name: a.departments[i] ?? row.name })),
      },
    })
  }
  // Foydali havolalar nomlari (qatorlar id'si bilan, logo va havola umumiy)
  const site = await payload.findGlobal({ slug: 'site', locale: 'uz', depth: 0, overrideAccess: true })
  for (const locale of ['en', 'ru'] as const) {
    await payload.updateGlobal({
      slug: 'site',
      locale,
      context: ctx,
      overrideAccess: true,
      data: {
        usefulLinks: (site.usefulLinks ?? []).map((row, i) => ({ id: row.id, url: row.url, logo: row.logo, label: tr.usefulLinks[locale][i] ?? row.label })),
      },
    })
  }
  for (const [slug, byLocale] of Object.entries(tr.leaders)) {
    for (const [locale, [position, degree, receptionHours]] of Object.entries(byLocale) as ['en' | 'ru', string[]][]) {
      await payload.update({ collection: 'leaders', where: { slug: { equals: slug } }, locale, context: ctx, overrideAccess: true, data: { position, degree, receptionHours } })
    }
  }
}
