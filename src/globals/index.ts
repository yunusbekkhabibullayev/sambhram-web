import type { Field, GlobalConfig } from 'payload'

import { anyone, editors } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

const access = { read: anyone, update: editors }
const hooks = { afterChange: [revalidateGlobal] }

const text = (name: string, label: string, extra: Partial<Field> = {}): Field =>
  ({ name, label, type: 'text', localized: true, ...extra }) as Field
const area = (name: string, label: string, extra: Partial<Field> = {}): Field =>
  ({ name, label, type: 'textarea', localized: true, ...extra }) as Field
const stats = (name = 'stats', label = 'Raqamlar'): Field => ({
  name,
  label,
  type: 'array',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'value', label: 'Qiymat', type: 'text', required: true },
        text('label', 'Izoh'),
      ],
    },
  ],
})

export const ACCENTS = [
  { label: "To'q qizil (asosiy)", value: '#B3132B' },
  { label: "Ko'k", value: '#0B4FA8' },
  { label: 'Yashil', value: '#0F6B5C' },
  { label: "To'q ko'k", value: '#1E2A44' },
]

export const Site: GlobalConfig = {
  slug: 'site',
  label: 'Sayt sozlamalari',
  admin: { group: 'Sozlamalar' },
  access,
  hooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Aloqa',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'phone', label: 'Telefon', type: 'text' },
                { name: 'email', label: 'Email', type: 'text' },
              ],
            },
            text('address', 'Manzil'),
            text('workHours', 'Ish vaqti'),
            {
              name: 'socials',
              label: 'Ijtimoiy tarmoqlar',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'telegram', type: 'text' },
                    { name: 'instagram', type: 'text' },
                    { name: 'youtube', type: 'text' },
                    { name: 'facebook', type: 'text' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Ko‘rinish',
          fields: [
            {
              name: 'accent',
              label: 'Asosiy rang',
              type: 'select',
              defaultValue: '#B3132B',
              options: ACCENTS,
            },
          ],
        },
        {
          label: 'Tizimlar',
          description: 'Tashqi tizimlarga havolalar (HEMIS, LMS va boshqalar).',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'hemisUrl', label: 'HEMIS', type: 'text' },
                { name: 'lmsUrl', label: 'Masofaviy ta’lim (LMS)', type: 'text' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'scheduleUrl', label: 'Dars jadvali', type: 'text' },
                { name: 'applicationStatusUrl', label: 'Ariza holatini tekshirish', type: 'text' },
              ],
            },
            {
              name: 'services',
              label: 'Interaktiv xizmatlar (bosh sahifa)',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [text('title', 'Nomi', { required: true }), text('description', 'Izoh')],
                },
                {
                  name: 'url',
                  label: 'Havola',
                  type: 'text',
                  admin: { description: 'Ichki sahifa uchun: /aloqa, /qabul' },
                },
              ],
            },
            {
              name: 'usefulLinks',
              label: 'Foydali havolalar',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    text('label', 'Nomi', { required: true }),
                    { name: 'url', label: 'Havola', type: 'text' },
                  ],
                },
                {
                  name: 'logo',
                  label: 'Logotip (kvadrat, shaffof fon tavsiya etiladi)',
                  type: 'upload',
                  relationTo: 'media',
                },
              ],
            },
          ],
        },
        {
          label: 'Bosh sahifa',
          fields: [
            {
              name: 'heroSlides',
              label: 'Hero slaydlari',
              type: 'array',
              admin: {
                description: 'Sarlavha 3 qismdan: boshi + ajratilgan (rangli) qism + oxiri.',
              },
              fields: [
                text('tag', 'Yorliq'),
                {
                  type: 'row',
                  fields: [
                    text('titleA', 'Sarlavha boshi'),
                    text('titleB', 'Rangli qism'),
                    text('titleC', 'Sarlavha oxiri'),
                  ],
                },
                area('text', 'Matn'),
                { name: 'image', label: 'Rasm (1920×1080)', type: 'upload', relationTo: 'media' },
              ],
            },
            stats('stats', 'Universitet raqamlarda'),
            area('rectorQuote', 'Rektor murojaati'),
          ],
        },
      ],
    },
  ],
}

export const Admission: GlobalConfig = {
  slug: 'admission',
  label: 'Qabul sahifasi',
  admin: { group: 'Sahifalar' },
  access,
  hooks,
  fields: [
    { name: 'isOpen', label: 'Qabul ochiq', type: 'checkbox', defaultValue: true },
    text('title', 'Sarlavha'),
    area('lead', 'Kirish matni'),
    {
      name: 'steps',
      label: 'Qabul bosqichlari',
      type: 'array',
      fields: [
        text('title', 'Bosqich', { required: true }),
        area('text', 'Izoh'),
        {
          name: 'optional',
          label: 'Zarur hollarda (majburiy emas)',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Belgilansa, saytda bosqich ostida "Zarur hollarda" yorlig\'i chiqadi.',
          },
        },
      ],
    },
    {
      name: 'dates',
      label: 'Muhim sanalar',
      type: 'array',
      fields: [
        { type: 'row', fields: [text('label', 'Nomi', { required: true }), text('date', 'Sana')] },
      ],
    },
    {
      name: 'documents',
      label: 'Kerakli hujjatlar',
      type: 'array',
      fields: [text('text', 'Hujjat', { required: true })],
    },
    area('grantNote', 'Rektorat grantlari haqida'),
  ],
}

export const About: GlobalConfig = {
  slug: 'about',
  label: 'Universitet haqida',
  admin: { group: 'Sahifalar' },
  access,
  hooks,
  fields: [
    area('intro', 'Universitet haqida matni', {
      admin: { description: "Xatboshilarni bo'sh qator bilan ajrating." },
    }),
    {
      name: 'image',
      label: 'Bosh bino rasmi (sahifa boshida)',
      type: 'upload',
      relationTo: 'media',
    },
    {
      type: 'row',
      fields: [
        area('mission', 'Missiya'),
        area('vision', 'Vizyon'),
        area('values', 'Qadriyatlar (shior)'),
      ],
    },
    { name: 'missionImage', label: 'Missiya yonidagi rasm', type: 'upload', relationTo: 'media' },
    stats('facts', 'Raqamlar (qizil blok)'),
    {
      name: 'valuesList',
      label: 'Qadriyatlar (kartalar)',
      type: 'array',
      fields: [
        { type: 'row', fields: [text('title', 'Nomi', { required: true }), area('text', 'Izoh')] },
      ],
    },
    {
      name: 'history',
      label: 'Tarix',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'year', label: 'Yil', type: 'text' },
            text('text', 'Voqea', { required: true }),
          ],
        },
      ],
    },
    {
      name: 'faculties',
      label: 'Fakultetlar',
      type: 'array',
      fields: [text('name', 'Nomi', { required: true })],
    },
    {
      name: 'departments',
      label: "Bo'lim va markazlar",
      type: 'array',
      fields: [text('name', 'Nomi', { required: true })],
    },
  ],
}

export const Science: GlobalConfig = {
  slug: 'science',
  label: 'Ilm-fan sahifasi',
  admin: { group: 'Sahifalar' },
  access,
  hooks,
  fields: [
    area('intro', 'Kirish matni'),
    stats(),
    {
      name: 'journal',
      label: 'Ilmiy jurnal',
      type: 'group',
      fields: [
        { name: 'name', label: 'Nomi', type: 'text' },
        area('description', 'Tavsif'),
        {
          type: 'row',
          fields: [
            { name: 'latestUrl', label: "So'nggi son havolasi", type: 'text' },
            { name: 'submitUrl', label: 'Maqola yuborish havolasi', type: 'text' },
          ],
        },
      ],
    },
  ],
}

export const International: GlobalConfig = {
  slug: 'international',
  label: 'Xalqaro aloqalar sahifasi',
  admin: { group: 'Sahifalar' },
  access,
  hooks,
  fields: [
    area('intro', 'Kirish matni'),
    stats(),
    {
      name: 'programs',
      label: 'Dasturlar',
      type: 'array',
      fields: [
        text('title', 'Nomi', { required: true }),
        area('text', 'Tavsif'),
        { name: 'image', label: 'Rasm', type: 'upload', relationTo: 'media' },
      ],
    },
    area('foreignNote', 'Xorijiy fuqarolar uchun matn'),
    { name: 'englishUrl', label: 'Inglizcha versiya havolasi', type: 'text' },
    {
      name: 'office',
      label: "Xalqaro aloqalar bo'limi",
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'head', label: "Bo'lim boshlig'i", type: 'text' },
            { name: 'phone', label: 'Telefon', type: 'text' },
            { name: 'email', label: 'Email', type: 'text' },
          ],
        },
        text('room', 'Xona va qabul vaqti'),
      ],
    },
  ],
}

export const StudentLife: GlobalConfig = {
  slug: 'student-life',
  label: 'Talabalar hayoti sahifasi',
  admin: { group: 'Sahifalar' },
  access,
  hooks,
  fields: [
    area('intro', 'Kirish matni'),
    { name: 'image', label: 'Asosiy rasm', type: 'upload', relationTo: 'media' },
    {
      name: 'facilities',
      label: 'Kampus',
      type: 'array',
      fields: [
        text('title', 'Nomi', { required: true }),
        text('text', 'Izoh'),
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
    text('supportTitle', 'Yordam bloki sarlavhasi'),
    area('supportText', 'Yordam bloki matni'),
  ],
}

export const OpenData: GlobalConfig = {
  slug: 'open-data',
  label: "Ochiq ma'lumotlar sahifasi",
  admin: { group: 'Sahifalar' },
  access,
  hooks,
  fields: [
    area('intro', 'Kirish matni'),
    { name: 'surveyUrl', label: "So'rovnoma havolasi", type: 'text' },
  ],
}

export const Contact: GlobalConfig = {
  slug: 'contact',
  label: 'Aloqa sahifasi',
  admin: { group: 'Sahifalar' },
  access,
  hooks,
  fields: [
    {
      name: 'departments',
      label: "Bo'limlar telefonlari",
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            text('name', "Bo'lim", { required: true }),
            { name: 'phone', label: 'Telefon', type: 'text' },
            { name: 'email', label: 'Email', type: 'text' },
          ],
        },
      ],
    },
    { name: 'mapUrl', label: 'Xarita havolasi (Google/Yandex)', type: 'text' },
    { name: 'mapEmbedUrl', label: 'Xarita embed manzili (iframe src)', type: 'text' },
  ],
}

export const globals = [
  Site,
  Admission,
  About,
  Science,
  International,
  StudentLife,
  OpenData,
  Contact,
]
