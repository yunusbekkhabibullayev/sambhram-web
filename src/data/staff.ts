/**
 * Professor-o'qituvchilar ro'yxati — rasmiy sambhram.uz/university/xodimlar sahifasidan.
 * Portretlar rasmiy saytdan olinadi. role: lavozim kaliti (messages: staff.roles.*),
 * dept: kafedra kaliti (messages: staff.depts.*), bo'sh — saytda ko'rsatilmagan.
 */
export type StaffRole = 'prof' | 'dots' | 'senior' | 'teacher' | ''
export type StaffMember = {
  name: string
  role: StaffRole
  dept: 'ite' | ''
  phd: boolean
  photo: string
}

const M = 'https://www.sambhram.uz/media/'

export const STAFF: StaffMember[] = [
  {
    name: 'Alishev Sherqo‘zi Abdumannonovich',
    role: 'dots',
    dept: '',
    phd: true,
    photo: M + 'staff/photos/Edit_the_uploaded_photo_of_96c8abc4.jpg',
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
