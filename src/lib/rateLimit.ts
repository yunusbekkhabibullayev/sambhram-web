import { createHash } from 'crypto'
import { headers } from 'next/headers'

/**
 * Oddiy xotiradagi cheklov: bitta IP'dan `max` ta so'rov / `windowMs`.
 * Bitta server nusxasi uchun yetarli; bir nechta nusxada Redis kerak bo'ladi.
 */
const hits = new Map<string, number[]>()

export const clientIp = async (): Promise<string> => {
  const h = await headers()
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
}

export const hashIp = (ip: string) =>
  createHash('sha256')
    .update(ip + (process.env.PAYLOAD_SECRET ?? ''))
    .digest('hex')
    .slice(0, 32)

export const rateLimited = (key: string, max = 5, windowMs = 10 * 60 * 1000): boolean => {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= max) {
    hits.set(key, recent)
    return true
  }
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k)
  }
  return false
}
