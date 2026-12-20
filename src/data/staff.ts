/**
 * Professor-o'qituvchilar ro'yxati — rasmiy sambhram.uz/university/xodimlar sahifasidan.
 * Portretlar rasmiy saytdan olinadi. role: lavozim kaliti (messages: staff.roles.*),
 * dept: kafedra kaliti (messages: staff.depts.*), bo'sh — saytda ko'rsatilmagan.
 */
import type { Locale } from '@/i18n/locales'

export type StaffRole = 'prof' | 'dots' | 'senior' | 'teacher' | ''
export type StaffMember = {
  name: string
  role: StaffRole
  dept: 'ite' | ''
  phd: boolean
  photo: string
  /** Xodim sahifasi uchun batafsil ma'lumot (rasmiy saytdagi profilidan); bo'lmasa — faqat asosiy qism */
  detail?: StaffDetail
}

type L = Record<Locale, string>
export type StaffDetail = {
  /** Lavozim (rol nomidan aniqroq, masalan "Fakultet dekani") */
  position?: L
  faculty?: L
  /** Ism ostidagi ilmiy yo'nalish qatori */
  field?: L
  email?: string
  orcid?: string
  scholar?: string
  metrics?: { hIndex: number; papers: number; citations: number }
  subjects?: L[]
  areas?: L[]
  /** Paragraflar */
  bio?: L[]
  articles?: { title: string; source: string; index: string; url?: string }[]
  /** Yangisi birinchi */
  career?: { period: string; role: L; org: L }[]
}

/** Ismdan havola: "Alishev Sherqo‘zi Abdumannonovich" → "alishev-sherqozi-abdumannonovich" (rasmiy saytdagi kabi) */
export const staffSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[‘’'`ʻʼ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const ALISHEV: StaffDetail = {
  position: { uz: 'Fakultet dekani', en: 'Dean of the Faculty', ru: 'Декан факультета' },
  faculty: {
    uz: 'Axborot texnologiyalari muhandisligi fakulteti',
    en: 'Faculty of Information Technology Engineering',
    ru: 'Факультет инженерии информационных технологий',
  },
  field: {
    uz: 'Texnologik jarayonlar va ishlab chiqarishlarni avtomatlashtirish va boshqarish. Tizimli tahlil, boshqaruv va axborotni qayta ishlash.',
    en: 'Automation and control of technological processes and production. Systems analysis, control and information processing.',
    ru: 'Автоматизация и управление технологическими процессами и производствами. Системный анализ, управление и обработка информации.',
  },
  email: 'sheralishev1985@gmail.com',
  orcid: 'https://orcid.org/0000-0001-9939-1432',
  scholar: 'https://scholar.google.com/citations?user=9ccHoMsAAAAJ',
  metrics: { hIndex: 8, papers: 50, citations: 131 },
  subjects: [
    { uz: 'Narsalar interneti', en: 'Internet of Things', ru: 'Интернет вещей' },
    { uz: 'Sun’iy intellekt', en: 'Artificial intelligence', ru: 'Искусственный интеллект' },
    { uz: 'Bulutli hisoblash', en: 'Cloud computing', ru: 'Облачные вычисления' },
    { uz: 'Web dasturlash', en: 'Web programming', ru: 'Веб-программирование' },
    {
      uz: 'Inson boshqaruv interfeysi',
      en: 'Human–computer interface',
      ru: 'Человеко-машинный интерфейс',
    },
    { uz: 'Kompyuter tarmoqlari', en: 'Computer networks', ru: 'Компьютерные сети' },
  ],
  areas: [
    { uz: 'Sun’iy intellekt', en: 'Artificial intelligence', ru: 'Искусственный интеллект' },
    { uz: 'Narsalar interneti', en: 'Internet of Things', ru: 'Интернет вещей' },
    {
      uz: 'Intellektual tibbiy monitoring tizimlari',
      en: 'Intelligent medical monitoring systems',
      ru: 'Интеллектуальные системы медицинского мониторинга',
    },
    {
      uz: 'Kiberrisklarni boshqarish',
      en: 'Cyber risk management',
      ru: 'Управление киберрисками',
    },
    {
      uz: 'Texnologik jarayonlarni avtomatlashtirish',
      en: 'Automation of technological processes',
      ru: 'Автоматизация технологических процессов',
    },
  ],
  bio: [
    {
      uz: 'Sambhram universiteti Axborot texnologiyalari muhandisligi fakulteti dekani, falsafa doktori (PhD), dotsent. Jizzax davlat pedagogika institutini va Samarqand davlat universiteti magistraturasini tamomlagan.',
      en: 'Dean of the Faculty of Information Technology Engineering at Sambhram University, Doctor of Philosophy (PhD), associate professor. He graduated from Jizzakh State Pedagogical Institute and completed a master’s degree at Samarkand State University.',
      ru: 'Декан факультета инженерии информационных технологий Университета Самбхрам, доктор философии (PhD), доцент. Окончил Джизакский государственный педагогический институт и магистратуру Самаркандского государственного университета.',
    },
    {
      uz: 'Jizzax politexnika instituti va Jizzax davlat pedagogika universitetida o‘qituvchi, katta o‘qituvchi va katta ilmiy xodim bo‘lib ishlagan. 2024-yildan Sambhram universitetida kafedra mudiri, 2026-yildan fakultet dekani.',
      en: 'He worked as a teacher, senior teacher and senior researcher at Jizzakh Polytechnic Institute and Jizzakh State Pedagogical University. Since 2024 he has headed a department at Sambhram University, and since 2026 he has been dean of the faculty.',
      ru: 'Работал преподавателем, старшим преподавателем и старшим научным сотрудником в Джизакском политехническом институте и Джизакском государственном педагогическом университете. С 2024 года — заведующий кафедрой Университета Самбхрам, с 2026 года — декан факультета.',
    },
    {
      uz: 'Ilmiy qiziqishlari — jarayonlarni avtomatlashtirish va boshqarish, tizimli tahlil, sun’iy intellekt, narsalar interneti va intellektual tibbiy monitoring. 50 dan ortiq ilmiy maqola muallifi.',
      en: 'His research interests are process automation and control, systems analysis, artificial intelligence, the Internet of Things and intelligent medical monitoring. He is the author of more than 50 scientific papers.',
      ru: 'Научные интересы — автоматизация и управление процессами, системный анализ, искусственный интеллект, интернет вещей и интеллектуальный медицинский мониторинг. Автор более 50 научных статей.',
    },
  ],
  articles: [
    {
      title:
        'Predictive cyber risk management using artificial intelligence: Implications for audit and compliance',
      source: 'Taylor & Francis',
      index: 'Scopus',
    },
    {
      title:
        'Architectural approaches and multi-criteria classification of real-time intelligent medical monitoring systems',
      source: 'Uzbekistan Open Conference, 2026',
      index: 'Google Scholar',
    },
    {
      title: 'Explainable multimodal AI in cardiovascular disease prediction',
      source: 'Uzbekistan Open Conference, 2025',
      index: 'Google Scholar',
    },
  ],
  career: [
    {
      period: '2026',
      role: { uz: 'Fakultet dekani', en: 'Dean of the Faculty', ru: 'Декан факультета' },
      org: {
        uz: 'Sambhram universiteti, Axborot texnologiyalari muhandisligi fakulteti',
        en: 'Sambhram University, Faculty of Information Technology Engineering',
        ru: 'Университет Самбхрам, факультет инженерии информационных технологий',
      },
    },
    {
      period: '2025–2026',
      role: { uz: 'Kafedra mudiri', en: 'Head of Department', ru: 'Заведующий кафедрой' },
      org: {
        uz: 'Sambhram universiteti, Axborot texnologiyalari muhandisligi kafedrasi',
        en: 'Sambhram University, Department of Information Technology Engineering',
        ru: 'Университет Самбхрам, кафедра инженерии информационных технологий',
      },
    },
    {
      period: '2024–2025',
      role: { uz: 'Kafedra mudiri', en: 'Head of Department', ru: 'Заведующий кафедрой' },
      org: {
        uz: 'Sambhram universiteti, NTM Axborot texnologiyalari muhandisligi kafedrasi',
        en: 'Sambhram University, NTM Department of Information Technology Engineering',
        ru: 'Университет Самбхрам, кафедра инженерии информационных технологий НТМ',
      },
    },
    {
      period: '2022–2024',
      role: { uz: 'O‘qituvchi', en: 'Lecturer', ru: 'Преподаватель' },
      org: {
        uz: 'Jizzax davlat pedagogika universiteti, Informatika va raqamli ta’lim texnologiyalari kafedrasi',
        en: 'Jizzakh State Pedagogical University, Department of Informatics and Digital Education Technologies',
        ru: 'Джизакский государственный педагогический университет, кафедра информатики и цифровых образовательных технологий',
      },
    },
    {
      period: '2020–2022',
      role: { uz: 'O‘qituvchi', en: 'Lecturer', ru: 'Преподаватель' },
      org: {
        uz: 'Jizzax davlat pedagogika instituti, Informatika va uni o‘qitish metodikasi kafedrasi',
        en: 'Jizzakh State Pedagogical Institute, Department of Informatics and Its Teaching Methods',
        ru: 'Джизакский государственный педагогический институт, кафедра информатики и методики её преподавания',
      },
    },
    {
      period: '2017–2020',
      role: {
        uz: 'Katta ilmiy xodim',
        en: 'Senior Researcher',
        ru: 'Старший научный сотрудник',
      },
      org: {
        uz: 'Jizzax politexnika instituti, “Informatsion texnologiyalar” kafedrasi',
        en: 'Jizzakh Polytechnic Institute, Department of Information Technologies',
        ru: 'Джизакский политехнический институт, кафедра «Информационные технологии»',
      },
    },
    {
      period: '2012–2017',
      role: { uz: 'O‘qituvchi', en: 'Lecturer', ru: 'Преподаватель' },
      org: {
        uz: 'Jizzax davlat pedagogika instituti, Informatika o‘qitish metodikasi kafedrasi',
        en: 'Jizzakh State Pedagogical Institute, Department of Methods of Teaching Informatics',
        ru: 'Джизакский государственный педагогический институт, кафедра методики преподавания информатики',
      },
    },
    {
      period: '2011–2012',
      role: { uz: 'Katta o‘qituvchi', en: 'Senior Lecturer', ru: 'Старший преподаватель' },
      org: {
        uz: 'Jizzax viloyat pedagog kadrlarni qayta tayyorlash va malakasini oshirish instituti, Informatika va axborot texnologiyalari kafedrasi',
        en: 'Jizzakh Regional Institute for Retraining and Advanced Training of Teachers, Department of Informatics and Information Technologies',
        ru: 'Джизакский областной институт переподготовки и повышения квалификации педагогов, кафедра информатики и информационных технологий',
      },
    },
    {
      period: '2009–2011',
      role: { uz: 'Magistrant', en: 'Master’s student', ru: 'Магистрант' },
      org: {
        uz: 'Samarqand davlat universiteti',
        en: 'Samarkand State University',
        ru: 'Самаркандский государственный университет',
      },
    },
    {
      period: '2008–2009',
      role: { uz: 'Dasturchi-muhandis', en: 'Software Engineer', ru: 'Инженер-программист' },
      org: {
        uz: 'Jizzax politexnika instituti, Informatika va axborot texnologiyalari kafedrasi',
        en: 'Jizzakh Polytechnic Institute, Department of Informatics and Information Technologies',
        ru: 'Джизакский политехнический институт, кафедра информатики и информационных технологий',
      },
    },
    {
      period: '2004–2008',
      role: { uz: 'Talaba', en: 'Student', ru: 'Студент' },
      org: {
        uz: 'Jizzax davlat pedagogika instituti',
        en: 'Jizzakh State Pedagogical Institute',
        ru: 'Джизакский государственный педагогический институт',
      },
    },
  ],
}

const M = 'https://www.sambhram.uz/media/'

export const STAFF: StaffMember[] = [
  {
    name: 'Alishev Sherqo‘zi Abdumannonovich',
    role: 'dots',
    dept: '',
    phd: true,
    photo: M + 'staff/photos/Edit_the_uploaded_photo_of_96c8abc4.jpg',
    detail: ALISHEV,
  },
  {
    name: 'Dinakaran Sabapathy',
    role: 'dots',
    dept: 'ite',
    phd: true,
    photo: M + 'staff/photos/Corporate_portrait_creation_prompt_a39aa654.jpg',
  },
  {
    name: 'Sourabh Bhardwaj',
    role: 'prof',
    dept: 'ite',
    phd: true,
    photo: M + 'foreign_teachers/Creating_corporate_portrait_b718055e.jpg',
  },
  {
    name: 'Dr. J. Esther',
    role: 'dots',
    dept: 'ite',
    phd: true,
    photo: M + 'foreign_teachers/Creating_official_corporate_port_5207efa5.jpg',
  },
  {
    name: 'D. Bharath Reddy',
    role: 'prof',
    dept: '',
    phd: true,
    photo: M + 'foreign_teachers/Corporate_portrait_generation_pr_c3c295b6.jpg',
  },
  {
    name: 'Radhakrishnan M',
    role: 'prof',
    dept: '',
    phd: true,
    photo: M + 'foreign_teachers/Corporate_portrait_creation_prompt_8b858508.jpg',
  },
  {
    name: 'S. Manivannan',
    role: 'prof',
    dept: '',
    phd: true,
    photo: M + 'foreign_teachers/Creating_official_corporate_port_3e67dc80.jpg',
  },
  {
    name: 'Dilli Samadhi',
    role: 'dots',
    dept: '',
    phd: true,
    photo: M + 'foreign_teachers/Corporate_portrait_creation_inst_a2e029f2.jpg',
  },
  {
    name: 'Dr. Venkatarathnam Nakka',
    role: 'prof',
    dept: '',
    phd: true,
    photo: M + 'foreign_teachers/Corporate_portrait_creation_inst_a2c04c36.jpg',
  },
  {
    name: 'Subhadhanuraja G',
    role: 'dots',
    dept: '',
    phd: true,
    photo: M + 'foreign_teachers/Corporate_portrait_creation_prompt_0c0720d7.jpg',
  },
  {
    name: 'Dr. Mahamani Mahadevan',
    role: 'prof',
    dept: '',
    phd: true,
    photo: M + 'foreign_teachers/Corporate_portrait_generation_in_767cd6b4_2K.jpg',
  },
  {
    name: 'Dr. Krishnasamy Srinivasan',
    role: 'prof',
    dept: '',
    phd: true,
    photo: M + 'foreign_teachers/image.png_ab7987c2.jpg',
  },
  {
    name: 'Deepoo Siby',
    role: 'prof',
    dept: '',
    phd: true,
    photo: M + 'foreign_teachers/Creating_official_corporate_port_05a1a03f_2K.jpg',
  },
  {
    name: 'Dr. S. Sivasubramanian',
    role: 'dots',
    dept: '',
    phd: true,
    photo: M + 'foreign_teachers/Creating_official_corporate_port_88687ed6.jpg',
  },
  {
    name: 'Bobobekov Shokir Ravshanovich',
    role: 'senior',
    dept: 'ite',
    phd: false,
    photo: M + 'staff/photos/image.png_5628a516.jpg',
  },
  {
    name: 'Esanova Dilshoda Ma’rifjon qizi',
    role: '',
    dept: '',
    phd: false,
    photo: M + 'staff/photos/image.png_1173ad29_2K.jpg',
  },
  {
    name: 'Sidikov Mexroj Sirojjon o‘g‘li',
    role: 'teacher',
    dept: 'ite',
    phd: false,
    photo: M + 'staff/photos/image.png_314cc02e.jpg',
  },
  {
    name: 'Suvanov Salohiddin Sirojiddin o‘g‘li',
    role: 'teacher',
    dept: '',
    phd: false,
    photo: M + 'staff/photos/image.png_5eace0a8_2K.jpg',
  },
]
