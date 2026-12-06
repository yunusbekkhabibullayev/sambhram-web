import type { CollectionConfig } from 'payload'

import { admins, admissionsTeam, nobody } from '../access'

const statusField = {
  name: 'status',
  label: 'Holati',
  type: 'select' as const,
  defaultValue: 'new',
  admin: { position: 'sidebar' as const },
  options: [
    { label: 'Yangi', value: 'new' },
    { label: "Bog'lanildi", value: 'contacted' },
    { label: 'Yopildi', value: 'closed' },
  ],
}

/**
 * Qabul arizalari — shaxsiy ma'lumot. Ommaviy API orqali yaratish va o'qish yopiq:
 * yozuv faqat sayt formasi (server action, overrideAccess) orqali tushadi.
 */
export const Applications: CollectionConfig = {
  slug: 'applications',
  labels: { singular: 'Ariza', plural: 'Qabul arizalari' },
  admin: {
    group: 'Murojaatlar',
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'phone', 'program', 'status', 'createdAt'],
  },
  access: { create: nobody, read: admissionsTeam, update: admissionsTeam, delete: admins },
  defaultSort: '-createdAt',
  fields: [
    { name: 'fullName', label: 'Familiya va ism', type: 'text', required: true },
    { name: 'phone', label: 'Telefon', type: 'text', required: true },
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
    { name: 'program', label: "Yo'nalish", type: 'relationship', relationTo: 'programs', required: true },
    { name: 'consent', label: "Shaxsiy ma'lumotlarni qayta ishlashga rozilik", type: 'checkbox', required: true },
    statusField,
    { name: 'note', label: 'Izoh (ichki)', type: 'textarea', admin: { position: 'sidebar' } },
    { name: 'locale', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'ipHash', type: 'text', admin: { readOnly: true, hidden: true } },
  ],
}

export const DEPARTMENTS = [
  { label: 'Qabul komissiyasi', value: 'admission' },
  { label: 'Rektor qabulxonasi', value: 'rector' },
  { label: 'Registrator ofisi', value: 'registrar' },
  { label: 'Buxgalteriya', value: 'accounting' },
] as const

export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: 'Murojaat', plural: 'Murojaatlar' },
  admin: { group: 'Murojaatlar', useAsTitle: 'name', defaultColumns: ['name', 'contact', 'department', 'status', 'createdAt'] },
  access: { create: nobody, read: admissionsTeam, update: admissionsTeam, delete: admins },
  defaultSort: '-createdAt',
  fields: [
    { name: 'name', label: 'Ism', type: 'text', required: true },
    { name: 'contact', label: 'Telefon yoki email', type: 'text', required: true },
    { name: 'department', label: 'Kimga', type: 'select', required: true, options: [...DEPARTMENTS] },
    { name: 'body', label: 'Xabar', type: 'textarea', required: true },
    statusField,
    { name: 'locale', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'ipHash', type: 'text', admin: { readOnly: true, hidden: true } },
  ],
}
