import type { Locale } from '@/i18n/locales'

type L = Record<Locale, string>

/** Rasmiy Telegram kanaldagi video fikrlar (post raqami = fayl nomi public/videos/fikrlar ichida). */
const RAW: { id: number; dur: string; name: L; sub: L }[] = [
  {
    id: 5547,
    dur: '0:31',
    name: { uz: 'Abituriyent', en: 'Applicant', ru: 'Абитуриент' },
    sub: { uz: 'Baxmal tumani', en: 'Bakhmal district', ru: 'Бахмальский район' },
  },
  {
    id: 5551,
    dur: '0:52',
    name: {
      uz: 'Magistraturaga talabgor',
      en: 'Master’s applicant',
      ru: 'Поступающий в магистратуру',
    },
    sub: {
      uz: 'Jizzax politexnika bakalavri',
      en: 'Jizzakh Polytechnic graduate',
      ru: 'Бакалавр Джизакского политеха',
    },
  },
  {
    id: 5563,
    dur: '0:45',
    name: { uz: 'Talabaning otasi', en: 'A student’s father', ru: 'Отец студентки' },
    sub: {
      uz: 'Koreyadan o‘qishni ko‘chirish',
      en: 'Transferring from Korea',
      ru: 'Перевод из Кореи',
    },
  },
  {
    id: 5565,
    dur: '0:43',
    name: { uz: 'Yangi talaba', en: 'New student', ru: 'Новый студент' },
    sub: { uz: '1-bosqich', en: 'First year', ru: '1 курс' },
  },
  {
    id: 5566,
    dur: '1:00',
    name: { uz: 'Bo‘lajak magistrant', en: 'Future master’s student', ru: 'Будущий магистрант' },
    sub: { uz: 'Biznes boshqaruvi', en: 'Business Administration', ru: 'Бизнес-администрирование' },
  },
  {
    id: 5570,
    dur: '0:49',
    name: { uz: 'Abituriyent', en: 'Applicant', ru: 'Абитуриент' },
    sub: { uz: 'Bakalavriat, 1-kurs', en: 'Bachelor’s, first year', ru: 'Бакалавриат, 1 курс' },
  },
  {
    id: 5571,
    dur: '0:51',
    name: { uz: 'Qabul kunidan', en: 'From admission day', ru: 'В день приёма' },
    sub: { uz: '50% grant haqida', en: 'About the 50% grant', ru: 'О гранте 50%' },
  },
  {
    id: 5576,
    dur: '1:05',
    name: { uz: 'Qabul kunidan', en: 'From admission day', ru: 'В день приёма' },
    sub: {
      uz: 'Sharoitlar bilan tanishuv',
      en: 'Seeing the campus',
      ru: 'Знакомство с условиями',
    },
  },
  {
    id: 5577,
    dur: '0:48',
    name: {
      uz: 'Abituriyentning buvisi',
      en: 'An applicant’s grandmother',
      ru: 'Бабушка абитуриента',
    },
    sub: {
      uz: 'Nevarasini olib keldi',
      en: 'Brought her grandchild',
      ru: 'Привела внука',
    },
  },
  {
    id: 5579,
    dur: '0:40',
    name: { uz: 'Navbatdagi abituriyent', en: 'Another applicant', ru: 'Ещё один абитуриент' },
    sub: { uz: 'Talabalar safida', en: 'Now a student', ru: 'Теперь студент' },
  },
]

export type Reel = {
  id: number
  dur: string
  name: string
  sub: string
  src: string
  poster: string
}

export const testimonials = (locale: Locale): Reel[] =>
  RAW.map((r) => ({
    id: r.id,
    dur: r.dur,
    name: r.name[locale],
    sub: r.sub[locale],
    src: `/videos/fikrlar/${r.id}.mp4`,
    poster: `/videos/fikrlar/${r.id}.jpg`,
  }))
