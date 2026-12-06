import type { CollectionConfig, Field } from 'payload'

import { anyone, editors, publishedOrLoggedIn } from '../access'
import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'

const order: Field = {
  name: 'order',
  label: 'Tartib raqami',
  type: 'number',
  defaultValue: 0,
  admin: { position: 'sidebar', description: 'Kichik raqam oldinda chiqadi.' },
}

const editorAccess = { read: anyone, create: editors, update: editors, delete: editors }

export const NEWS_CATEGORIES = [
  { label: 'Universitet hayoti', value: 'universitet' },
  { label: 'Ilm-fan', value: 'ilm-fan' },
  { label: 'Xalqaro aloqalar', value: 'xalqaro' },
  { label: 'Qabul', value: 'qabul' },
  { label: 'Sport', value: 'sport' },
] as const

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'Yangilik', plural: "Yangiliklar va e'lonlar" },
  admin: {
    group: 'Kontent',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'isNotice', 'publishedAt', '_status'],
  },
  versions: { drafts: true },
  access: { ...editorAccess, read: publishedOrLoggedIn },
  hooks: revalidateHooks,
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', label: 'Sarlavha', type: 'text', required: true, localized: true },
    slugField(),
    {
      name: 'category',
      label: 'Turkum',
      type: 'select',
      required: true,
      defaultValue: 'universitet',
      options: [...NEWS_CATEGORIES],
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      label: 'Sana',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } },
    },
    {
      name: 'isNotice',
      label: "Muhim e'lon",
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: "Belgilansa, \"Muhim e'lonlar\" blokida chiqadi." },
    },
    { name: 'cover', label: 'Asosiy rasm', type: 'upload', relationTo: 'media' },
    { name: 'excerpt', label: 'Qisqa annotatsiya (lid)', type: 'textarea', localized: true, maxLength: 300 },
    { name: 'content', label: 'Matn', type: 'richText', localized: true },
    {
      name: 'gallery',
      label: 'Fotogalereya',
      type: 'array',
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
    },
  ],
}

export const Programs: CollectionConfig = {
  slug: 'programs',
  labels: { singular: "Ta'lim yo'nalishi", plural: "Ta'lim yo'nalishlari" },
  admin: { group: "Ta'lim", useAsTitle: 'title', defaultColumns: ['title', 'degree', 'level', 'years'] },
  access: editorAccess,
  hooks: revalidateHooks,
  defaultSort: 'order',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', label: 'Nomi', type: 'text', required: true, localized: true },
        { name: 'degree', label: 'Daraja kodi', type: 'text', required: true, admin: { description: 'Masalan: B.Tech IT, MBA' } },
      ],
    },
    slugField('degree'),
    {
      type: 'row',
      fields: [
        {
          name: 'level',
          label: 'Daraja',
          type: 'select',
          required: true,
          options: [
            { label: 'Bakalavriat', value: 'bachelor' },
            { label: 'Magistratura', value: 'master' },
          ],
        },
        { name: 'years', label: "O'qish muddati (yil)", type: 'number', required: true, min: 1, max: 6 },
      ],
    },
    { name: 'summary', label: 'Qisqa tavsif', type: 'textarea', localized: true },
    { name: 'description', label: "To'liq tavsif", type: 'richText', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'language', label: "Ta'lim tili", type: 'text', localized: true },
        { name: 'price', label: 'Kontrakt (yillik)', type: 'text' },
        { name: 'quota', label: 'Qabul kvotasi', type: 'text' },
      ],
    },
    { name: 'exams', label: 'Kirish imtihoni fanlari', type: 'text', localized: true },
    { name: 'skills', label: "Nimalarni o'rganasiz", type: 'array', fields: [{ name: 'text', type: 'text', required: true, localized: true }] },
    { name: 'careers', label: 'Karyera imkoniyatlari', type: 'array', fields: [{ name: 'text', type: 'text', required: true, localized: true }] },
    {
      name: 'curriculum',
      label: "O'quv reja",
      type: 'array',
      admin: { description: 'Har bir kurs uchun alohida qator.' },
      fields: [
        { name: 'year', label: 'Kurs', type: 'number', required: true, min: 1, max: 6 },
        {
          name: 'courses',
          label: 'Fanlar',
          type: 'array',
          fields: [
            { name: 'name', label: 'Fan nomi', type: 'text', required: true, localized: true },
            { name: 'credits', label: 'Kredit', type: 'text' },
          ],
        },
      ],
    },
    { name: 'curriculumPdf', label: "O'quv reja (PDF)", type: 'upload', relationTo: 'media' },
    { name: 'cover', label: 'Muqova rasmi', type: 'upload', relationTo: 'media' },
    order,
  ],
}

export const Leaders: CollectionConfig = {
  slug: 'leaders',
  labels: { singular: 'Rahbar', plural: 'Rahbariyat' },
  admin: { group: 'Universitet', useAsTitle: 'name', defaultColumns: ['name', 'position', 'order'] },
  access: editorAccess,
  hooks: revalidateHooks,
  defaultSort: 'order',
  fields: [
    { name: 'name', label: 'F.I.Sh.', type: 'text', required: true },
    slugField('name'),
    { name: 'position', label: 'Lavozimi', type: 'text', required: true, localized: true },
    { name: 'degree', label: 'Ilmiy darajasi / unvoni', type: 'text', localized: true },
    { name: 'receptionHours', label: 'Qabul kunlari', type: 'text', localized: true },
    { name: 'photo', label: 'Portret', type: 'upload', relationTo: 'media' },
    { name: 'bio', label: 'Biografiya', type: 'textarea', localized: true, admin: { description: "Xatboshilarni bo'sh qator bilan ajrating." } },
    {
      name: 'career',
      label: 'Mehnat faoliyati',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'period', label: 'Yillar', type: 'text', required: true },
            { name: 'text', label: 'Lavozim va joy', type: 'text', required: true, localized: true },
          ],
        },
      ],
    },
    {
      name: 'responsibilities',
      label: 'Vazifalari',
      type: 'array',
      fields: [{ name: 'text', label: 'Vazifa', type: 'text', required: true, localized: true }],
    },
    { name: 'isRector', label: 'Rektor (bosh sahifada murojaat bilan chiqadi)', type: 'checkbox', defaultValue: false },
    order,
  ],
}

export const DOCUMENT_CATEGORIES = [
  { label: 'Huquqiy hujjatlar', value: 'legal' },
  { label: 'Moliyaviy hisobotlar', value: 'finance' },
  { label: 'Kontrakt narxlari', value: 'tuition' },
  { label: 'Qabul', value: 'admission' },
  { label: "O'quv jarayoni", value: 'study' },
  { label: 'Rekvizitlar', value: 'requisites' },
] as const

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Hujjat', plural: "Hujjatlar (ochiq ma'lumotlar)" },
  admin: { group: 'Universitet', useAsTitle: 'title', defaultColumns: ['title', 'category', 'publishedAt'] },
  access: editorAccess,
  hooks: revalidateHooks,
  defaultSort: 'order',
  fields: [
    { name: 'title', label: 'Hujjat nomi', type: 'text', required: true, localized: true },
    { name: 'category', label: "Bo'lim", type: 'select', required: true, options: [...DOCUMENT_CATEGORIES] },
    { name: 'file', label: 'Fayl (PDF)', type: 'upload', relationTo: 'media' },
    {
      name: 'url',
      label: 'Tashqi havola',
      type: 'text',
      admin: { description: "Fayl yuklanmagan bo'lsa ishlatiladi, masalan lex.uz yoki license.gov.uz sahifasi." },
    },
    { name: 'publishedAt', label: 'Joylangan sana', type: 'date', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } } },
    { name: 'showOnAbout', label: "\"Universitet haqida\" sahifasida ham ko'rsatish", type: 'checkbox', defaultValue: false },
    order,
  ],
}

export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: 'Hamkor', plural: 'Hamkorlar' },
  admin: { group: 'Universitet', useAsTitle: 'name', defaultColumns: ['name', 'country', 'kind'] },
  access: editorAccess,
  hooks: revalidateHooks,
  defaultSort: 'order',
  fields: [
    { name: 'name', label: 'Nomi', type: 'text', required: true },
    { name: 'country', label: 'Mamlakat', type: 'text', localized: true },
    { name: 'kind', label: 'Hamkorlik turi', type: 'text', localized: true, admin: { description: "Masalan: Memorandum, Qo'shma dastur" } },
    { name: 'logo', label: 'Logotip', type: 'upload', relationTo: 'media' },
    { name: 'url', label: 'Sayt manzili', type: 'text' },
    { name: 'showOnHome', label: "Bosh sahifada ko'rsatish", type: 'checkbox', defaultValue: true },
    order,
  ],
}

export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Tadbir', plural: 'Tadbirlar' },
  admin: { group: 'Kontent', useAsTitle: 'title', defaultColumns: ['title', 'kind', 'section', 'date'] },
  access: editorAccess,
  hooks: revalidateHooks,
  defaultSort: 'date',
  fields: [
    { name: 'title', label: 'Nomi', type: 'text', required: true, localized: true },
    { name: 'kind', label: 'Turi', type: 'text', localized: true, admin: { description: 'Masalan: Xalqaro konferensiya, Sport' } },
    { name: 'date', label: 'Sana', type: 'date', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } } },
    {
      name: 'section',
      label: 'Qaysi sahifada',
      type: 'select',
      required: true,
      defaultValue: 'life',
      options: [
        { label: 'Ilm-fan', value: 'science' },
        { label: 'Talabalar hayoti', value: 'life' },
      ],
    },
    { name: 'link', label: 'Batafsil havola', type: 'text' },
  ],
}

export const ResearchCenters: CollectionConfig = {
  slug: 'research-centers',
  labels: { singular: 'Ilmiy markaz', plural: 'Ilmiy markazlar' },
  admin: { group: 'Ilm-fan', useAsTitle: 'title' },
  access: editorAccess,
  hooks: revalidateHooks,
  defaultSort: 'order',
  fields: [
    { name: 'title', label: 'Nomi', type: 'text', required: true },
    { name: 'description', label: 'Tavsif', type: 'textarea', localized: true },
    { name: 'head', label: 'Rahbar', type: 'text' },
    { name: 'photo', label: 'Rasm', type: 'upload', relationTo: 'media' },
    order,
  ],
}

export const Grants: CollectionConfig = {
  slug: 'grants',
  labels: { singular: 'Grant loyihasi', plural: 'Grantlar va loyihalar' },
  admin: { group: 'Ilm-fan', useAsTitle: 'title', defaultColumns: ['title', 'funder', 'period', 'status'] },
  access: editorAccess,
  hooks: revalidateHooks,
  defaultSort: 'order',
  fields: [
    { name: 'title', label: 'Loyiha nomi', type: 'text', required: true, localized: true },
    { name: 'funder', label: 'Moliyalashtiruvchi', type: 'text' },
    { name: 'period', label: 'Muddat', type: 'text' },
    {
      name: 'status',
      label: 'Holati',
      type: 'select',
      defaultValue: 'active',
      options: [
        { label: 'Davom etmoqda', value: 'active' },
        { label: 'Yakunlangan', value: 'done' },
      ],
    },
    order,
  ],
}

export const Clubs: CollectionConfig = {
  slug: 'clubs',
  labels: { singular: 'Klub', plural: "Klub va to'garaklar" },
  admin: { group: 'Talabalar', useAsTitle: 'title' },
  access: editorAccess,
  hooks: revalidateHooks,
  defaultSort: 'order',
  fields: [
    { name: 'title', label: 'Nomi', type: 'text', required: true, localized: true },
    { name: 'description', label: 'Tavsif', type: 'text', localized: true },
    order,
  ],
}

export const Faq: CollectionConfig = {
  slug: 'faq',
  labels: { singular: 'Savol', plural: "Ko'p beriladigan savollar" },
  admin: { group: 'Qabul', useAsTitle: 'question' },
  access: editorAccess,
  hooks: revalidateHooks,
  defaultSort: 'order',
  fields: [
    { name: 'question', label: 'Savol', type: 'text', required: true, localized: true },
    { name: 'answer', label: 'Javob', type: 'textarea', required: true, localized: true },
    order,
  ],
}

export const contentCollections = [News, Programs, Leaders, Documents, Partners, Events, ResearchCenters, Grants, Clubs, Faq]
