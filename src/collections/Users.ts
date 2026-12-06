import type { CollectionConfig } from 'payload'

import { admins, adminsField, hasRole } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Foydalanuvchi', plural: 'Foydalanuvchilar' },
  admin: { useAsTitle: 'email', group: 'Tizim', defaultColumns: ['email', 'name', 'roles'] },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
  },
  access: {
    // Har kim o'z profilini ko'radi; boshqalarni faqat admin boshqaradi.
    read: ({ req }) => (hasRole(req, 'admin') ? true : req.user ? { id: { equals: req.user.id } } : false),
    create: admins,
    update: ({ req }) => (hasRole(req, 'admin') ? true : req.user ? { id: { equals: req.user.id } } : false),
    delete: admins,
    // Birinchi foydalanuvchini yaratish /admin sahifasida ochiq bo'ladi (Payload o'zi boshqaradi).
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // Birinchi yaratilgan foydalanuvchi avtomatik admin bo'ladi.
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (totalDocs === 0) data.roles = ['admin']
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', label: 'F.I.Sh.', type: 'text' },
    {
      name: 'roles',
      label: 'Rollar',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      saveToJWT: true,
      // Mehmon faqat birinchi foydalanuvchini ro'yxatdan o'tkazishda yarata oladi (hook uni admin qiladi).
      access: { update: adminsField, create: ({ req }) => !req.user || hasRole(req, 'admin') },
      options: [
        { label: 'Administrator (hammasi)', value: 'admin' },
        { label: "Muharrir (yangiliklar, hujjatlar, sahifalar)", value: 'editor' },
        { label: 'Qabul komissiyasi (arizalar)', value: 'admissions' },
      ],
    },
  ],
}
