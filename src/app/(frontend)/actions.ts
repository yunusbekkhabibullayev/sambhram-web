'use server'

import { z } from 'zod'

import { locales, type Locale } from '@/i18n/locales'
import { demoMode, getPayloadClient } from '@/lib/cms'
import { clientIp, hashIp, rateLimited } from '@/lib/rateLimit'

export type FormState = {
  ok: boolean
  error?: 'rate' | 'generic' | 'invalid' | 'demo'
  fieldErrors?: Record<string, 'required' | 'phone' | 'consent'>
  /** Xato bo'lsa kiritilgan qiymatlar qaytadi — React 19 formani tozalab yuboradi. */
  values?: Record<string, string>
}

const echo = (raw: Record<string, FormDataEntryValue>, keys: string[]) =>
  Object.fromEntries(
    keys.map((k) => [k, typeof raw[k] === 'string' ? (raw[k] as string).slice(0, 4000) : '']),
  )
const APP_KEYS = ['fullName', 'phone', 'level', 'program', 'consent']
const MSG_KEYS = ['name', 'contact', 'department', 'body']

const phoneOk = (v: string) => {
  const digits = v.replace(/\D/g, '')
  return /^[+\d\s()-]+$/.test(v) && digits.length >= 9 && digits.length <= 13
}

const asLocale = (v: unknown): Locale => (locales.includes(v as Locale) ? (v as Locale) : 'uz')

const applicationSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  phone: z.string().trim().refine(phoneOk),
  level: z.enum(['bachelor', 'master']),
  program: z.coerce.number().int().positive(),
  consent: z.literal('on'),
  website: z.string().max(0).optional(), // honeypot: odam to'ldirmaydi
})

export async function submitApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData)
  if (raw.website) return { ok: true } // bot — jim qabul qilamiz, saqlamaymiz
  const parsed = applicationSchema.safeParse(raw)
  if (!parsed.success) {
    const fieldErrors: FormState['fieldErrors'] = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0])
      fieldErrors[key] = key === 'phone' ? 'phone' : key === 'consent' ? 'consent' : 'required'
    }
    return { ok: false, error: 'invalid', fieldErrors, values: echo(raw, APP_KEYS) }
  }

  const ip = await clientIp()
  if (rateLimited(`app:${ip}`)) return { ok: false, error: 'rate', values: echo(raw, APP_KEYS) }
  if (demoMode) return { ok: false, error: 'demo', values: echo(raw, APP_KEYS) }

  try {
    const payload = await getPayloadClient()
    const program = await payload
      .findByID({ collection: 'programs', id: parsed.data.program, depth: 0 })
      .catch(() => null)
    if (!program || program.level !== parsed.data.level)
      return {
        ok: false,
        error: 'invalid',
        fieldErrors: { program: 'required' },
        values: echo(raw, APP_KEYS),
      }

    await payload.create({
      collection: 'applications',
      overrideAccess: true,
      data: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        level: parsed.data.level,
        program: parsed.data.program,
        consent: true,
        status: 'new',
        locale: asLocale(raw.locale),
        ipHash: hashIp(ip),
      },
    })
    return { ok: true }
  } catch (err) {
    console.error('[submitApplication]', err)
    return { ok: false, error: 'generic', values: echo(raw, APP_KEYS) }
  }
}

const messageSchema = z.object({
  name: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(5).max(120),
  department: z.enum(['admission', 'rector', 'registrar', 'accounting']),
  body: z.string().trim().min(5).max(4000),
  website: z.string().max(0).optional(),
})

export async function submitMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData)
  if (raw.website) return { ok: true }
  const parsed = messageSchema.safeParse(raw)
  if (!parsed.success) {
    const fieldErrors: FormState['fieldErrors'] = {}
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] = 'required'
    return { ok: false, error: 'invalid', fieldErrors, values: echo(raw, MSG_KEYS) }
  }

  const ip = await clientIp()
  if (rateLimited(`msg:${ip}`)) return { ok: false, error: 'rate', values: echo(raw, MSG_KEYS) }
  if (demoMode) return { ok: false, error: 'demo', values: echo(raw, MSG_KEYS) }

  try {
    const payload = await getPayloadClient()
    const { name, contact, department, body } = parsed.data
    await payload.create({
      collection: 'messages',
      overrideAccess: true,
      data: {
        name,
        contact,
        department,
        body,
        status: 'new',
        locale: asLocale(raw.locale),
        ipHash: hashIp(ip),
      },
    })
    return { ok: true }
  } catch (err) {
    console.error('[submitMessage]', err)
    return { ok: false, error: 'generic', values: echo(raw, MSG_KEYS) }
  }
}
