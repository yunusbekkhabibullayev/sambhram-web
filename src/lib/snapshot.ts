/**
 * Bazasiz demo rejimi: kontent src/data/snapshot.json'dan o'qiladi (npm run snapshot bilan yaratiladi).
 * Payload'ning find() natijasiga o'xshash javob qaytaradi; sahifalarda ishlatiladigan filtrlar qo'llab-quvvatlanadi:
 * and / or, equals, not_equals, in, not_in, exists, like, greater_than_equal, less_than.
 */
import fs from 'fs'
import path from 'path'
import type { Where } from 'payload'

type Doc = Record<string, unknown>
type Snapshot = {
  globals: Record<string, Record<string, Doc>>
  collections: Record<string, Record<string, Doc[]>>
}

let data: Snapshot | null = null
const load = (): Snapshot => {
  data ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/snapshot.json'), 'utf8'))
  return data!
}

/** Munosabat maydoni obyekt bo'lsa uning id'si bilan solishtiriladi. */
const plain = (v: unknown) =>
  v && typeof v === 'object' && 'id' in (v as Doc) ? (v as Doc).id : (v ?? null)
const same = (a: unknown, b: unknown) => String(plain(a)) === String(b) && plain(a) !== null

const matchField = (value: unknown, cond: Record<string, unknown>): boolean =>
  Object.entries(cond).every(([op, arg]) => {
    switch (op) {
      case 'equals':
        return arg === null ? plain(value) === null : same(value, arg)
      case 'not_equals':
        return arg === null ? plain(value) !== null : !same(value, arg)
      case 'in':
        return (arg as unknown[]).some((a) => same(value, a))
      case 'not_in':
        return !(arg as unknown[]).some((a) => same(value, a))
      case 'exists':
        return (plain(value) !== null) === Boolean(arg)
      case 'like': {
        const text = String(value ?? '').toLowerCase()
        return String(arg)
          .toLowerCase()
          .split(/\s+/)
          .filter(Boolean)
          .every((w) => text.includes(w))
      }
      // Sana (ISO matn) yoki son bo'yicha oraliq — yangiliklarni yil bo'yicha saralash uchun
      case 'greater_than_equal':
        return value != null && String(value) >= String(arg)
      case 'less_than':
        return value != null && String(value) < String(arg)
      default:
        throw new Error(`[snapshot] qo'llab-quvvatlanmaydigan filtr: ${op}`)
    }
  })

const matches = (doc: Doc, where?: Where): boolean =>
  !where ||
  Object.entries(where).every(([key, cond]) => {
    if (key === 'and') return (cond as Where[]).every((w) => matches(doc, w))
    if (key === 'or') return (cond as Where[]).some((w) => matches(doc, w))
    return matchField(doc[key], cond as Record<string, unknown>)
  })

const compare = (sort?: string) => {
  if (!sort) return null
  const desc = sort.startsWith('-')
  const key = desc ? sort.slice(1) : sort
  return (a: Doc, b: Doc) => {
    const x = a[key] as string | number | null | undefined
    const y = b[key] as string | number | null | undefined
    if (x == null && y == null) return 0
    if (x == null) return 1 // bo'sh qiymatlar oxirida
    if (y == null) return -1
    const r = x < y ? -1 : x > y ? 1 : 0
    return desc ? -r : r
  }
}

export const snapshotGlobal = (slug: string, locale: string) => load().globals[slug]?.[locale] ?? {}

export const snapshotFind = (
  collection: string,
  locale: string,
  opts: { where?: Where; sort?: string; limit?: number; page?: number },
) => {
  let docs = (load().collections[collection]?.[locale] ?? []).filter((d) => matches(d, opts.where))
  const cmp = compare(opts.sort)
  if (cmp) docs = [...docs].sort(cmp)
  const limit = opts.limit ?? 100
  const totalDocs = docs.length
  const totalPages = Math.max(1, Math.ceil(totalDocs / limit))
  const page = Math.min(Math.max(1, opts.page ?? 1), totalPages)
  return {
    docs: docs.slice((page - 1) * limit, page * limit),
    totalDocs,
    limit,
    totalPages,
    page,
    pagingCounter: (page - 1) * limit + 1,
    hasPrevPage: page > 1,
    hasNextPage: page < totalPages,
    prevPage: page > 1 ? page - 1 : null,
    nextPage: page < totalPages ? page + 1 : null,
  }
}
