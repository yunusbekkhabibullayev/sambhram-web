/**
 * sambhram.uz saytidagi real kontentni CMS'ga yozadi.
 *
 *   npm run seed:real
 *
 * Manba matnlari: src/seed/data/content.json va news.json (sambhram.uz'dan yig'ilgan).
 * Rasmlar va PDF'lar birinchi ishga tushishda sambhram.uz'dan seed-data/sambhram/ papkasiga
 * yuklab olinadi (git'ga qo'shilmaydi), keyin Payload media'ga yuklanadi. Qayta ishga tushirsa,
 * bor fayllar qayta yuklanmaydi.
 *
 * Almashtiriladi: yangiliklar, rahbariyat, hamkorlar, ilm-fan tadbirlari.
 * Yangilanadi: yo'nalishlar (daraja kodi bo'yicha), hujjatlar (real havolalar), sahifa global'lari.
 * Tegilmaydi: FAQ, klublar, grantlar, ilmiy markazlar, foydalanuvchilar, arizalar.
 */
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { getPayload, type Payload } from 'payload'

import { slugify } from '../fields/slug'
import { mediaUrl } from '../lib/media'
import content from './data/content.json'
import news from './data/news.json'
import { applyTranslations } from './translations'

const ORIGIN = 'https://www.sambhram.uz'
const ASSET_DIR = path.resolve(process.cwd(), 'seed-data/sambhram')
const ctx = { disableRevalidate: true }

type NewsItem = (typeof news)[number]

const lexical = (paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      textFormat: 0,
      children: [
        { type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 },
      ],
    })),
  },
})

/** "/media/news/main/a.jpg" -> "news__main__a.jpg" (Payload'da ham shu nom bilan saqlanadi). */
const localName = (remote: string) => remote.replace(/^\/media\//, '').replace(/\//g, '__')
const newsBySource = new Map(news.map((n) => [n.sourceId, n]))
const resolveImage = (ref: string) =>
  (ref.startsWith('NEWS:') ? newsBySource.get(Number(ref.slice(5)))?.cover : ref) ?? null

async function download(remote: string): Promise<string | null> {
  const file = path.join(ASSET_DIR, localName(remote))
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return file
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(ORIGIN + encodeURI(remote), {
        headers: { 'User-Agent': 'Mozilla/5.0 (sambhram-web seed)' },
      })
      if (!res.ok) {
        console.warn(`  ! ${res.status} ${remote}`)
        return null
      }
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()))
      return file
    } catch (err) {
      // Manba server ba'zan ulanishni uzadi — biroz kutib qayta urinamiz
      if (attempt === 4) {
        console.warn(`  ! yuklab bo'lmadi: ${remote} (${(err as Error).message})`)
        return null
      }
      await new Promise((r) => setTimeout(r, 1500 * attempt))
    }
  }
  return null
}

async function downloadAll(remotes: string[]) {
  fs.mkdirSync(ASSET_DIR, { recursive: true })
  const queue = [...new Set(remotes)]
  let done = 0
  const worker = async () => {
    for (let r = queue.shift(); r; r = queue.shift()) {
      await download(r)
      if (++done % 25 === 0) console.log(`  ${done} ta fayl tayyor`)
    }
  }
  await Promise.all(Array.from({ length: 2 }, worker))
}

function mediaUploader(payload: Payload) {
  const cache = new Map<string, number>()
  return async (remote: string | null | undefined, alt: string): Promise<number | null> => {
    if (!remote) return null
    const name = localName(remote)
    if (cache.has(name)) return cache.get(name)!
    const existing = await payload.find({
      collection: 'media',
      where: { filename: { equals: name } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    let id = existing.docs[0]?.id
    if (!id) {
      const file = path.join(ASSET_DIR, name)
      if (!fs.existsSync(file)) return null
      const doc = await payload.create({
        collection: 'media',
        data: { alt: alt.slice(0, 200) },
        filePath: file,
        locale: 'uz',
        context: ctx,
        overrideAccess: true,
      })
      id = doc.id
    }
    cache.set(name, id)
    return id
  }
}

const run = async () => {
  const payload = await getPayload({ config })
  const log = (m: string) => payload.logger.info(`[seed:real] ${m}`)
  const op = { locale: 'uz' as const, context: ctx, overrideAccess: true }

  // 1) Fayllarni yuklab olish
  const remotes = [
    ...news.flatMap((n) => [n.cover, ...n.gallery]),
    ...content.heroSlides.map((s) => resolveImage(s.image)),
    resolveImage(content.about.image),
    resolveImage(content.studentLife.image),
    ...content.partners.map((p) => p.mou),
  ].filter((x): x is string => !!x)
  log(`${new Set(remotes).size} ta fayl tekshirilmoqda (seed-data/sambhram)`)
  await downloadAll(remotes)
  const upload = mediaUploader(payload)

  // 2) Yangiliklar
  await payload.delete({ collection: 'news', where: { id: { exists: true } }, ...op })
  const used = new Set<string>()
  for (const n of news as NewsItem[]) {
    const base = slugify(n.title)
    let slug =
      (base.length > 80 ? base.slice(0, 80).replace(/-[^-]*$/, '') : base) ||
      `yangilik-${n.sourceId}`
    while (used.has(slug)) slug += `-${n.sourceId}`
    used.add(slug)
    const cover = await upload(n.cover, n.title)
    const gallery: { image: number }[] = []
    for (const [i, g] of n.gallery.entries()) {
      const id = await upload(g, `${n.title} — ${i + 1}-rasm`)
      if (id) gallery.push({ image: id })
    }
    await payload.create({
      collection: 'news',
      data: {
        title: n.title,
        slug,
        category: n.category as never,
        isNotice: n.isNotice,
        publishedAt: n.publishedAt,
        excerpt: n.excerpt,
        content: lexical(n.paragraphs) as never,
        cover,
        gallery,
        _status: 'published',
      },
      ...op,
    })
  }
  log(`yangiliklar: ${news.length} ta`)

  // 3) Yo'nalishlar (daraja kodi bo'yicha yangilanadi)
  for (const [degree, p] of Object.entries(content.programs)) {
    const found = await payload.find({
      collection: 'programs',
      where: { degree: { equals: degree } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const doc = found.docs[0]
    if (!doc) {
      log(`! ${degree} yo'nalishi bazada topilmadi — o'tkazib yuborildi`)
      continue
    }
    await payload.update({
      collection: 'programs',
      id: doc.id,
      data: {
        title: p.title,
        summary: p.summary,
        description: lexical([
          ...p.description,
          `Dastur hajmi: ${p.credits}.`,
          `Qabul talablari: ${p.requirements}.`,
        ]) as never,
        language: doc.level === 'bachelor' ? 'Ingliz tili' : doc.language,
        price: p.price,
        exams: null,
        skills: p.skills.map((text) => ({ text })),
        careers: p.careers.map((text) => ({ text })),
        curriculum: [],
      },
      ...op,
    })
  }
  log("yo'nalishlar yangilandi")

  // 4) Rahbariyat (portretlarni foydalanuvchi berdi: seed-data/sambhram/leaders__*.jpg)
  await payload.delete({ collection: 'leaders', where: { id: { exists: true } }, ...op })
  for (const [i, { photo, ...l }] of content.leaders.entries()) {
    const photoId = (await upload(photo, l.name)) ?? undefined
    await payload.create({
      collection: 'leaders',
      data: { ...l, photo: photoId, isRector: !!(l as { isRector?: boolean }).isRector, order: i },
      ...op,
    })
  }
  log(`rahbariyat: ${content.leaders.length} ta`)

  // 5) Hamkorlar (memorandum PDF'i havola sifatida)
  await payload.delete({ collection: 'partners', where: { id: { exists: true } }, ...op })
  for (const [i, p] of content.partners.entries()) {
    const pdf = await upload(p.mou, `Memorandum — ${p.name}`)
    const url = pdf
      ? (mediaUrl(
          await payload.findByID({ collection: 'media', id: pdf, depth: 0, overrideAccess: true }),
        ) ?? undefined)
      : undefined
    await payload.create({
      collection: 'partners',
      data: { name: p.name, country: p.country, kind: p.kind, url, showOnHome: true, order: i },
      ...op,
    })
  }
  log(`hamkorlar: ${content.partners.length} ta`)

  // 6) Hujjatlar: real havolalar qo'shiladi, ularning o'rnini bosadigan namunalar o'chiriladi
  await payload.delete({
    collection: 'documents',
    where: { title: { in: ["Ta'lim faoliyati litsenziyasi", 'Universitet ustavi'] } },
    ...op,
  })
  for (const [i, d] of content.documents.entries()) {
    const exists = await payload.count({
      collection: 'documents',
      where: { url: { equals: d.url } },
      overrideAccess: true,
    })
    if (!exists.totalDocs) {
      await payload.create({
        collection: 'documents',
        data: {
          ...d,
          category: d.category as never,
          publishedAt: new Date(d.publishedAt).toISOString(),
          order: -10 + i,
        },
        ...op,
      })
    }
  }
  log('hujjatlar yangilandi')

  // 7) Ilm-fan tadbirlari
  await payload.delete({ collection: 'events', where: { section: { equals: 'science' } }, ...op })
  for (const e of content.science.events) {
    await payload.create({
      collection: 'events',
      data: { ...e, date: new Date(e.date).toISOString(), section: 'science' },
      ...op,
    })
  }
  log('ilm-fan tadbirlari yozildi')

  // 8) Sahifa global'lari
  const g = async (slug: string, data: Record<string, unknown>) => {
    await payload.updateGlobal({ slug: slug as never, data: data as never, ...op })
    log(`global ${slug}`)
  }
  const pair = ([value, label]: string[]) => ({ value, label })

  const heroSlides = []
  for (const s of content.heroSlides) {
    heroSlides.push({
      tag: s.tag,
      titleA: s.titleA,
      titleB: s.titleB,
      titleC: s.titleC,
      text: s.text,
      image: await upload(resolveImage(s.image), s.alt),
    })
  }
  const site = await payload.findGlobal({ slug: 'site', depth: 0, overrideAccess: true })
  await g('site', {
    phone: content.site.phone,
    email: content.site.email,
    address: content.site.address,
    socials: { ...site.socials, ...content.site.socials },
    stats: content.site.stats.map(pair),
    rectorQuote: content.site.rectorQuote,
    // Logotiplar karsu.uz/official-logos'dan olingan: seed-data/sambhram/links__*.png
    usefulLinks: await Promise.all(
      content.site.usefulLinks.map(async ([label, url, logo]) => ({
        label,
        url,
        logo: (await upload(logo, label)) ?? undefined,
      })),
    ),
    heroSlides,
  })

  await g('admission', {
    isOpen: content.admission.isOpen,
    title: content.admission.title,
    lead: content.admission.lead,
    // 3-bosqich (suhbat yoki kirish sinovi) faqat zarur hollarda o'tkaziladi
    steps: content.admission.steps.map(([title, text], i) => ({ title, text, optional: i === 2 })),
    documents: content.admission.documents.map((text) => ({ text })),
  })

  await g('about', {
    intro: content.about.intro,
    mission: content.about.mission,
    vision: content.about.vision,
    values: content.about.values,
    valuesList: content.about.valuesList.map(([title, text]) => ({ title, text })),
    facts: content.about.facts.map(pair),
    image: await upload(resolveImage(content.about.image), 'Jizzax Sambhram universiteti binosi'),
    missionImage: await upload(
      resolveImage(content.about.missionImage),
      'Talabalar National AI Hackathon musobaqasida',
    ),
    history: content.about.history.map(([year, text]) => ({ year, text })),
    faculties: content.about.faculties.map((name) => ({ name })),
    departments: content.about.departments.map((name) => ({ name })),
  })

  await g('international', {
    intro: content.international.intro,
    stats: content.international.stats.map(pair),
    programs: await Promise.all(
      content.international.programs.map(async ([title, text, image]) => ({
        title,
        text,
        image: (await upload(image, title)) ?? undefined,
      })),
    ),
    foreignNote: content.international.foreignNote,
    office: { email: content.international.office.email },
  })

  await g('science', {
    intro: content.science.intro,
    stats: [
      ['2', 'xalqaro ilmiy-texnik anjuman (2024, 2026)'],
      ['8', 'xalqaro hamkor tashkilot'],
      ['14', "xorijiy professor-o'qituvchi"],
    ].map(pair),
  })

  await g('student-life', {
    intro: content.studentLife.intro,
    image: await upload(resolveImage(content.studentLife.image), 'Talabalar hayoti'),
    facilities: content.studentLife.facilities.map(([title, text]) => ({ title, text })),
    supportTitle: content.studentLife.supportTitle,
    supportText: content.studentLife.supportText,
  })

  await g('contact', {
    departments: content.contactDepartments.map(([name, phone, email]) => ({
      name,
      phone: phone || undefined,
      email,
    })),
  })

  await applyTranslations(payload)
  log('tarjimalar (en, ru)')

  log('tayyor')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
