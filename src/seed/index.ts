/**
 * Boshlang'ich ma'lumotlar: dizayndagi matnlar (o'zbekcha).
 * EN va RU uchun alohida matn yozilmaydi — Payload fallback orqali o'zbekchasi ko'rsatiladi,
 * xodimlar admin panelda tarjimani kiritadi.
 *
 * Ishga tushirish:  npm run seed            (bo'sh bazani to'ldiradi)
 *                   npm run seed -- --fresh (avvalgi kontentni o'chirib, qaytadan yozadi)
 */
import config from '@payload-config'
import { getPayload, type CollectionSlug } from 'payload'

const fresh = process.argv.includes('--fresh')
const ctx = { disableRevalidate: true }

/** Oddiy xatboshilardan Lexical richText JSON yasaydi. */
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
      children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
    })),
  },
})

const F = '[Fan nomi]'

const programs = [
  {
    degree: 'B.Tech IT', level: 'bachelor', years: 4, title: 'Axborot texnologiyalari muhandisligi',
    summary: "Dasturiy ta'minot, tarmoqlar va kompyuter tizimlarini loyihalash bo'yicha amaliyotga yo'naltirilgan muhandislik dasturi.",
    skills: ['Dasturlash va algoritmlar', "Tarmoq va tizim ma'muriyati", "Ma'lumotlar bazalari", 'Bulutli texnologiyalar', 'Kiberxavfsizlik asoslari', 'Jamoaviy loyiha boshqaruvi'],
    careers: ["Dasturiy ta'minot muhandisi", 'Tarmoq muhandisi', 'DevOps / bulut muhandisi', 'IT-loyiha menejeri'],
    plan: [['Dasturlash asoslari', 'Diskret matematika', 'Kompyuter arxitekturasi', 'Ingliz tili (akademik)', 'Oliy matematika', F], ["Ma'lumotlar tuzilmasi va algoritmlar", "Ma'lumotlar bazalari", 'Operatsion tizimlar', 'Veb-dasturlash', F, F], ['Kompyuter tarmoqlari', "Dasturiy ta'minot muhandisligi", "Sun'iy intellekt asoslari", 'Kiberxavfsizlik', F, F], ['Bulutli texnologiyalar', 'Mobil dasturlash', 'Ishlab chiqarish amaliyoti', 'Bitiruv malakaviy ishi', F, F]],
  },
  {
    degree: 'B.Sc IT', level: 'bachelor', years: 4, title: 'Axborot texnologiyalari fanlari',
    summary: "Dasturlash, sun'iy intellekt, ma'lumotlar tahlili va zamonaviy IT yechimlari.",
    skills: ['Dasturlash (Python, Java)', "Algoritmlar va ma'lumotlar tuzilmasi", "Sun'iy intellekt asoslari", "Ma'lumotlar tahlili", 'Veb va mobil ilovalar', "Ilmiy tadqiqot ko'nikmalari"],
    careers: ['Dasturchi', "Ma'lumotlar tahlilchisi", 'ML muhandisi', 'IT-konsultant'],
    plan: [['Dasturlash asoslari', 'Oliy matematika', 'Diskret matematika', 'Ingliz tili (akademik)', F, F], ["Obyektga yo'naltirilgan dasturlash", "Ma'lumotlar bazalari", 'Ehtimollar va statistika', 'Veb-dasturlash', F, F], ["Sun'iy intellekt", "Mashinaviy o'qitish", 'Kompyuter tarmoqlari', 'Mobil dasturlash', F, F], ['Big Data asoslari', 'Ishlab chiqarish amaliyoti', 'Bitiruv malakaviy ishi', F, F, F]],
  },
  {
    degree: 'BBA', level: 'bachelor', years: 4, title: 'Biznes boshqaruvi',
    summary: "Menejment, marketing, moliya va tadbirkorlik sohalarida bilim va ko'nikmalar.",
    skills: ['Menejment asoslari', 'Marketing va brending', 'Moliya va buxgalteriya', 'Tadbirkorlik va startaplar', 'Biznes-tahlil', 'Muzokaralar va liderlik'],
    careers: ['Biznes-tahlilchi', 'Marketing menejeri', 'Moliyaviy tahlilchi', 'Tadbirkor'],
    plan: [['Menejment asoslari', 'Mikroiqtisodiyot', 'Biznes matematikasi', 'Ingliz tili (akademik)', F, F], ['Makroiqtisodiyot', 'Marketing', 'Buxgalteriya hisobi', 'Biznes statistikasi', F, F], ['Moliyaviy menejment', 'Inson resurslari boshqaruvi', 'Tadbirkorlik', 'Raqamli marketing', F, F], ['Strategik menejment', 'Ishlab chiqarish amaliyoti', 'Bitiruv malakaviy ishi', F, F, F]],
  },
  {
    degree: 'M.Sc IT', level: 'master', years: 2, title: 'Axborot texnologiyalari fanlari',
    summary: "Sun'iy intellekt, Big Data, bulutli arxitektura va ilmiy tadqiqotlar.",
    skills: ["Chuqur o'qitish (deep learning)", 'Big Data texnologiyalari', 'Bulutli arxitektura', 'Ilmiy tadqiqot metodologiyasi', 'Ilmiy maqola yozish', 'Loyiha rahbarligi'],
    careers: ['ML / AI muhandisi', 'Data scientist', 'Bulut arxitektori', "Tadqiqotchi / o'qituvchi"],
    plan: [['Ilmiy tadqiqot metodologiyasi', "Mashinaviy o'qitish (ilg'or)", 'Big Data tizimlari', F, F, F], ['Bulutli hisoblashlar', 'Ilmiy-pedagogik amaliyot', 'Magistrlik dissertatsiyasi', F, F, F]],
  },
  {
    degree: 'MBA', level: 'master', years: 2, title: 'Biznes boshqaruvi',
    summary: 'Strategik menejment, moliyaviy tahlil va raqamli transformatsiya.',
    skills: ['Strategik menejment', 'Korporativ moliya', 'Raqamli transformatsiya', 'Liderlik va jamoa boshqaruvi', 'Biznes-keyslar tahlili', 'Xalqaro biznes'],
    careers: ['Kompaniya rahbari', "Strategiya bo'yicha menejer", 'Moliya direktori', 'Biznes-konsultant'],
    plan: [['Strategik menejment', 'Korporativ moliya', 'Menejerlar uchun iqtisodiyot', F, F, F], ['Raqamli transformatsiya', 'Xalqaro biznes', 'Magistrlik dissertatsiyasi', F, F, F]],
  },
] as const

const newsCats = ['universitet', 'ilm-fan', 'xalqaro', 'qabul', 'sport', 'universitet', 'ilm-fan', 'xalqaro', 'universitet'] as const

const run = async () => {
  const payload = await getPayload({ config })
  const log = (m: string) => payload.logger.info(`[seed] ${m}`)

  const collections: CollectionSlug[] = ['news', 'programs', 'leaders', 'documents', 'partners', 'events', 'research-centers', 'grants', 'clubs', 'faq']

  if (fresh) {
    for (const collection of collections) {
      await payload.delete({ collection, where: { id: { exists: true } }, context: ctx, overrideAccess: true })
    }
    log("eski kontent o'chirildi")
  }

  const isEmpty = async (collection: CollectionSlug) => (await payload.count({ collection, overrideAccess: true })).totalDocs === 0
  const createAll = async (collection: CollectionSlug, docs: Record<string, unknown>[]) => {
    if (!(await isEmpty(collection))) return log(`${collection}: bo'sh emas, o'tkazib yuborildi`)
    for (const data of docs) {
      await payload.create({ collection, data: data as never, locale: 'uz', context: ctx, overrideAccess: true })
    }
    log(`${collection}: ${docs.length} ta yozuv`)
  }

  await createAll(
    'programs',
    programs.map((p, i) => ({
      title: p.title,
      degree: p.degree,
      level: p.level,
      years: p.years,
      summary: p.summary,
      description: lexical([
        "[Dasturning to'liq tavsifi: maqsadi, o'qitish yondashuvi, amaliy mashg'ulotlar va laboratoriyalar haqida 2–3 xatboshi.]",
        "[Xalqaro hamkor universitet bilan qo'shma dastur yoki diplom haqida ma'lumot, agar mavjud bo'lsa.]",
      ]),
      language: '[Ingliz / O\'zbek]',
      price: '[Narx]',
      quota: '[Soni]',
      exams: '[Fan 1], [Fan 2]',
      skills: p.skills.map((text) => ({ text })),
      careers: p.careers.map((text) => ({ text })),
      curriculum: p.plan.map((courses, y) => ({ year: y + 1, courses: courses.map((name) => ({ name, credits: '[kredit]' })) })),
      order: i,
    })),
  )

  await createAll(
    'news',
    newsCats.map((category, i) => ({
      title: `[Namuna yangilik ${i + 1} — sarlavha CMS'dan kiritiladi]`,
      slug: `namuna-yangilik-${i + 1}`,
      category,
      publishedAt: new Date(Date.UTC(2026, 10, 28 - i)).toISOString(),
      excerpt: '[Qisqa annotatsiya, bir-ikki jumla.]',
      content: lexical([
        "[Asosiy matn. Voqea qachon, qayerda va kim ishtirokida bo'lgani; natijalari va universitet uchun ahamiyati.]",
        "[Davomi: keyingi rejalar, qo'shimcha tafsilotlar.]",
      ]),
      _status: 'published',
    }))
      .concat(
        ["E'lon: dars jadvalidagi o'zgarish", "E'lon: ochiq eshiklar kuni", "E'lon: stipendiya to'lovi muddati"].map((t, i) => ({
          title: `[${t}]`,
          slug: `namuna-elon-${i + 1}`,
          category: 'universitet',
          publishedAt: new Date(Date.UTC(2026, 10, 30 - i)).toISOString(),
          excerpt: "[E'lon matni]",
          content: lexical(["[E'lon matni.]"]),
          isNotice: true,
          _status: 'published',
        })) as never[],
      ),
  )

  await createAll(
    'leaders',
    [
      ['Rektor', true],
      ["O'quv ishlari bo'yicha prorektor", false],
      ["Ilmiy ishlar va innovatsiyalar bo'yicha prorektor", false],
      ["Xalqaro aloqalar bo'yicha prorektor", false],
    ].map(([position, isRector], i) => ({ name: '[F.I.Sh.]', position, isRector, receptionHours: '[Kun, soat]', order: i })),
  )

  const docs: [string, string, boolean][] = [
    ['Universitet ustavi', 'legal', true],
    ["Ta'lim faoliyati litsenziyasi", 'legal', true],
    ['Akkreditatsiya guvohnomasi', 'legal', true],
    ['Ichki tartib qoidalari', 'legal', true],
    ['[Yil] yillik moliyaviy hisobot', 'finance', false],
    ['Audit xulosasi', 'finance', false],
    ['Xarid rejasi', 'finance', false],
    ["Byudjetdan tashqari mablag'lar hisoboti", 'finance', false],
    ["2026–2027 o'quv yili kontrakt narxlari", 'tuition', false],
    ["To'lov tartibi va muddatlari", 'tuition', false],
    ['Imtiyoz va chegirmalar nizomi', 'tuition', false],
    ['Qabul kvotalari', 'admission', false],
    ['Qabul nizomi', 'admission', false],
    ['Kirish imtihonlari dasturi', 'admission', false],
    ['Natijalar bayonnomasi', 'admission', false],
    ['Malaka talablari', 'study', false],
    ["O'quv rejalar", 'study', false],
    ['Fan dasturlari (sillabuslar)', 'study', false],
    ['Semestr jadvali', 'study', false],
    ['Bank rekvizitlari', 'requisites', true],
    ['Yuridik manzil va STIR', 'requisites', false],
  ]
  await createAll('documents', docs.map(([title, category, showOnAbout], i) => ({ title, category, showOnAbout, order: i })))

  await createAll(
    'partners',
    ['Memorandum', "Qo'shma dastur", 'Almashinuv', 'Memorandum', 'Ilmiy hamkorlik', 'Almashinuv'].map((kind, i) => ({
      name: `[Hamkor universitet nomi ${i + 1}]`,
      country: '[Mamlakat]',
      kind,
      showOnHome: i < 5,
      order: i,
    })),
  )

  await createAll('events', [
    { title: '[Konferensiya nomi]', kind: 'Xalqaro konferensiya', section: 'science' },
    { title: '[Seminar mavzusi]', kind: 'Ilmiy seminar', section: 'science' },
    { title: '[Konferensiya nomi]', kind: 'Talabalar konferensiyasi', section: 'science' },
    { title: "[Mavzu va ma'ruzachi]", kind: 'Mahorat darsi', section: 'science' },
    { title: '[Tadbir nomi]', kind: 'Madaniyat', section: 'life' },
    { title: '[Tadbir nomi]', kind: 'Sport', section: 'life' },
    { title: '[Tadbir nomi]', kind: 'Ilm-fan', section: 'life' },
    { title: '[Tadbir nomi]', kind: 'Karyera', section: 'life' },
  ])

  await createAll('research-centers', [
    { title: 'Neural AI Lab', description: "Sun'iy intellekt, mashinaviy o'qitish va ma'lumotlar tahlili bo'yicha amaliy tadqiqotlar.", head: '[F.I.Sh.]', order: 0 },
    { title: 'Cybersecurity Lab', description: "Axborot xavfsizligi, tarmoq himoyasi va kriptografiya bo'yicha tadqiqot va amaliyot.", head: '[F.I.Sh.]', order: 1 },
    { title: 'Venture Incubator', description: "Talabalar startaplarini g'oyadan bozorgacha olib chiqish dasturi.", head: '[F.I.Sh.]', order: 2 },
  ])

  await createAll('grants', [
    { title: '[Loyiha nomi]', funder: '[Tashkilot]', period: '[Yillar]', status: 'active', order: 0 },
    { title: '[Loyiha nomi]', funder: '[Tashkilot]', period: '[Yillar]', status: 'active', order: 1 },
    { title: '[Loyiha nomi]', funder: '[Tashkilot]', period: '[Yillar]', status: 'done', order: 2 },
  ])

  await createAll(
    'clubs',
    [
      ['Dasturlash klubi', 'Hakaton va olimpiadalarga tayyorgarlik.'],
      ['Biznes va startap klubi', "G'oyalar, keyslar va mentorlik."],
      ['Debat klubi', "Ingliz va o'zbek tillarida bahslar."],
      ['Zakovat', "Intellektual o'yinlar jamoasi."],
      ['Volontyorlar', 'Ijtimoiy loyihalar va xayriya.'],
      ['Sport seksiyalari', 'Futbol, voleybol, shaxmat.'],
      ['Media klub', 'Foto, video va universitet SMM.'],
      ['Ekofaol talabalar', 'Yashil kampus tashabbuslari.'],
    ].map(([title, description], i) => ({ title, description, order: i })),
  )

  await createAll(
    'faq',
    [
      ["Kirish imtihoni qanday o'tkaziladi?", "[Imtihon shakli, fanlar va baholash tartibi haqida javob.]"],
      ['Rektorat granti qanday beriladi?', '[Grant shartlari va chegirma ulushlari haqida javob.]'],
      ["Ta'lim qaysi tilda olib boriladi?", "[Ta'lim tili va til sertifikati talablari haqida javob.]"],
      ["Kontrakt to'lovini bo'lib to'lash mumkinmi?", "[To'lov jadvali haqida javob.]"],
      ["Boshqa OTMdan o'qishni ko'chirish mumkinmi?", "[O'qishni ko'chirish tartibi haqida javob.]"],
    ].map(([question, answer], i) => ({ question, answer, order: i })),
  )

  const g = async (slug: string, data: Record<string, unknown>) => {
    await payload.updateGlobal({ slug: slug as never, data: data as never, locale: 'uz', context: ctx, overrideAccess: true })
    log(`global ${slug} yangilandi`)
  }

  await g('site', {
    phone: '+998 (72) 221-58-68',
    email: 'info@sambhram.uz',
    address: "Jizzax viloyati, Jizzax shahri, Nosirov ko'chasi, 3-uy",
    workHours: 'Du–Sha, [09:00–18:00]',
    accent: '#B3132B',
    services: [
      ['HEMIS', 'Talaba axborot tizimi', ''],
      ['Talaba kabineti', 'Baholar va davomat', ''],
      ["Masofaviy ta'lim", 'LMS platformasi', ''],
      ['Dars jadvali', "Guruhlar bo'yicha", ''],
      ['Axborot-resurs markazi', 'Elektron kutubxona', ''],
      ['Rektor qabulxonasi', 'Murojaat yuborish', '/aloqa'],
      ['Grantga ariza', 'Rektorat grantlari', '/qabul'],
      ['Korporativ pochta', 'Xodimlar uchun', ''],
    ].map(([title, description, url]) => ({ title, description, url })),
    usefulLinks: [
      ["Oliy ta'lim, fan va innovatsiyalar vazirligi", 'https://edu.uz'],
      ['Davlat interaktiv xizmatlari portali', 'https://my.gov.uz'],
      ["Qonunchilik ma'lumotlari milliy bazasi", 'https://lex.uz'],
      ["Ochiq ma'lumotlar portali", 'https://data.egov.uz'],
      ['Study in Uzbekistan', 'https://studyinuzbekistan.uz'],
      ['Bilim va malakalarni baholash agentligi', 'https://uzbmb.uz'],
    ].map(([label, url]) => ({ label, url })),
    heroSlides: [
      { tag: "Xalqaro standartdagi oliy ta'lim · Jizzax", titleA: 'Ilm va innovatsiya orqali ', titleB: 'kelajak yetakchilarini', titleC: ' tayyorlaymiz', text: "Axborot texnologiyalari va biznes yo'nalishlarida bakalavriat hamda magistratura dasturlari." },
      { tag: 'Qabul 2026', titleA: "2026–2027 o'quv yili uchun ", titleB: 'qabul ochiq', titleC: '', text: 'Bakalavriat va magistratura dasturlariga hujjatlarni onlayn topshiring.' },
      { tag: 'Ilm-fan', titleA: 'Talabalar uchun ochiq ', titleB: 'tadqiqot laboratoriyalari', titleC: '', text: "Neural AI Lab, Cybersecurity Lab va Venture Incubator — g'oyadan tayyor loyihagacha." },
    ],
    stats: [
      ['1 450+', 'talaba bakalavriat va magistratura dasturlarida tahsil olmoqda'],
      ['3', 'fakultet'],
      ['53+', "professor-o'qituvchi"],
      ['20+', "xorijiy o'qituvchi"],
      ['5', "ta'lim dasturi"],
    ].map(([value, label]) => ({ value, label })),
    rectorQuote: '[Rektor murojaati — universitet missiyasi va qadriyatlari haqida 2–3 jumla.]',
  })

  await g('admission', {
    isOpen: true,
    title: "2026–2027 o'quv yili uchun qabul",
    lead: "Bakalavriat va magistratura dasturlariga onlayn ariza topshiring. Natijalar va shartnoma — shaxsiy kabinetda.",
    steps: [
      ['Onlayn ariza', "Sayt orqali ariza to'ldiring va hujjatlarni yuklang."],
      ['Kirish imtihoni', "Belgilangan sanada test yoki suhbatdan o'ting."],
      ['Natijalar', "Natijalar shaxsiy kabinet va SMS orqali e'lon qilinadi."],
      ['Shartnoma', "Shartnomani imzolang va to'lovni amalga oshiring."],
    ].map(([title, text]) => ({ title, text })),
    dates: ['Arizalar qabuli boshlanishi', 'Arizalar qabuli tugashi', 'Kirish imtihonlari', "Natijalar e'lon qilinishi"].map((label) => ({ label, date: '[Sana]' })),
    documents: ['Pasport yoki ID-karta nusxasi', 'Attestat / diplom va ilovasi', '3×4 hajmdagi fotosurat', "Til sertifikati (mavjud bo'lsa)", 'Magistratura uchun: bakalavr diplomi'].map((text) => ({ text })),
    grantNote: "Yuqori natija ko'rsatgan abituriyentlar uchun [ulush]% gacha chegirma.",
  })

  await g('about', {
    intro: "Sambhram Universiteti — Jizzaxdagi xalqaro yo'nalishdagi oliy ta'lim muassasasi. Axborot texnologiyalari va biznes sohalarida bakalavr va magistrlar tayyorlaydi.",
    mission: '[Universitet missiyasi — 1–2 jumla]',
    vision: '[Universitetning 10 yillik maqsadi]',
    values: 'Sifat. Innovatsiya. Istiqbol.',
    history: ['[Universitet tashkil etildi]', '[Birinchi talabalar qabul qilindi]', '[Magistratura dasturlari ochildi]', '[Xalqaro hamkorlik shartnomalari]'].map((text) => ({ year: '[Yil]', text })),
    faculties: ['[Axborot texnologiyalari fakulteti]', '[Biznes va boshqaruv fakulteti]', "[Magistratura bo'limi]"].map((name) => ({ name })),
    departments: ['Qabul komissiyasi', 'Registrator ofisi', "O'quv-uslubiy boshqarma", "Xalqaro aloqalar bo'limi", 'Axborot-resurs markazi', 'Karyera markazi', "Ilmiy bo'lim", 'Buxgalteriya', 'Devonxona'].map((name) => ({ name })),
  })

  await g('science', {
    intro: "Sun'iy intellekt, kiberxavfsizlik va tadbirkorlik bo'yicha tadqiqot markazlari, ilmiy nashrlar va xalqaro loyihalar.",
    stats: [['15+', 'xalqaro loyiha'], ['$500K+', 'grant fondi'], ['[N]', 'Scopus maqolalari'], ['3', 'ilmiy markaz']].map(([value, label]) => ({ value, label })),
    journal: { name: '[Jurnal nomi]', description: "[Jurnal yo'nalishi, chiqish davriyligi, indekslanishi.]" },
  })

  await g('international', {
    intro: "Hamkor universitetlar, akademik almashinuv va qo'shma ta'lim dasturlari.",
    stats: [['[N]', 'hamkor universitet'], ['[N]', 'mamlakat'], ['20+', "xorijiy o'qituvchi"], ['[N]', 'almashinuv talabasi']].map(([value, label]) => ({ value, label })),
    programs: [
      ['Akademik almashinuv', "Hamkor universitetlarda bir semestr o'qish imkoniyati."],
      ["Qo'shma ta'lim", 'Ikki diplomli (double degree) dasturlar va kredit transferi.'],
      ['Yozgi maktablar', "Xorijiy professorlar bilan qisqa muddatli intensiv kurslar."],
    ].map(([title, text]) => ({ title, text })),
    foreignNote: "Xorijiy abituriyentlar uchun qabul tartibi, viza qo'llab-quvvatlash va yashash joyi haqida ma'lumot.",
    office: { head: '[F.I.Sh.]', phone: '[Telefon]', email: '[international@sambhram.uz]', room: '[Xona raqami, qabul vaqti]' },
  })

  await g('student-life', {
    intro: "Klublar, sport, tadbirlar va qulay kampus — o'qishdan tashqari ham rivojlanish uchun.",
    facilities: [
      ['Smart kutubxona', "Elektron resurslar va o'qish zallari"],
      ['Kompyuter laboratoriyalari', 'Zamonaviy jihozlangan sinflar'],
      ['Sport majmuasi', '[Mavjud inshootlar]'],
      ['Talabalar turar joyi', '[Joylar soni va narxi]'],
    ].map(([title, text]) => ({ title, text })),
    supportTitle: 'Psixolog, karyera markazi va registrator ofisi',
    supportText: "Savolingiz bo'lsa — murojaat qiling, javob 1 ish kunida.",
  })

  await g('open-data', {
    intro: "Qonunchilik talablariga muvofiq e'lon qilinadigan hujjatlar: litsenziya, moliyaviy hisobotlar, kontrakt narxlari, qabul kvotalari va boshqalar.",
  })

  await g('contact', {
    departments: ['Rektor qabulxonasi', 'Qabul komissiyasi', 'Registrator ofisi', "Xalqaro aloqalar bo'limi", 'Buxgalteriya', 'Devonxona'].map((name) => ({ name, phone: '[Telefon]', email: '[Email]' })),
  })

  log('tayyor')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
