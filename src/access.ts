import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'admin' | 'editor' | 'admissions'

export const hasRole = (req: PayloadRequest, ...roles: Role[]): boolean => {
  const user = req.user as { roles?: Role[] } | null | undefined
  return Boolean(user?.roles?.some((r) => roles.includes(r)))
}

export const anyone: Access = () => true
export const loggedIn: Access = ({ req }) => Boolean(req.user)
export const admins: Access = ({ req }) => hasRole(req, 'admin')
export const editors: Access = ({ req }) => hasRole(req, 'admin', 'editor')
export const admissionsTeam: Access = ({ req }) => hasRole(req, 'admin', 'admissions')
export const adminsField: FieldAccess = ({ req }) => hasRole(req, 'admin')

/** Ommaga faqat chop etilgan yozuvlar ko'rinadi; tizimga kirganlar qoralamalarni ham ko'radi. */
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

/** Ommaviy API orqali yaratib bo'lmaydi: arizalar faqat server action orqali (overrideAccess) yoziladi. */
export const nobody: Access = () => false
