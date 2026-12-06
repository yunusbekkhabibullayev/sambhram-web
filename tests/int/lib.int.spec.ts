import { describe, expect, it } from 'vitest'

import { slugify } from '@/fields/slug'
import { formatDate, mailHref, telHref } from '@/lib/format'
import { cmsHref, isExternal } from '@/lib/media'
import { rateLimited } from '@/lib/rateLimit'
import { alternates } from '@/lib/seo'

describe('telHref / mailHref', () => {
  it("haqiqiy raqamni tel: havolaga aylantiradi", () => {
    expect(telHref('+998 (72) 221-58-68')).toBe('tel:+998722215868')
  })
  it("placeholder va bo'sh qiymatga havola bermaydi", () => {
    expect(telHref('[Telefon]')).toBeUndefined()
    expect(telHref('')).toBeUndefined()
    expect(mailHref('[Email]')).toBeUndefined()
    expect(mailHref(null)).toBeUndefined()
  })
  it('emailni tekshiradi', () => {
    expect(mailHref(' info@sambhram.uz ')).toBe('mailto:info@sambhram.uz')
  })
})

describe('slugify', () => {
  it("o'zbekcha belgilar va bo'shliqlarni tozalaydi", () => {
    expect(slugify("Ta'lim yo'nalishlari 2026")).toMatch(/^[a-z0-9-]+$/)
    expect(slugify('  B.Tech IT  ')).toBe('b-tech-it')
  })
})

describe('cmsHref', () => {
  it('ichki havolaga til prefiksini qo\'shadi', () => {
    expect(cmsHref('/qabul', 'ru')).toBe('/ru/qabul')
    expect(cmsHref('https://hemis.uz', 'uz')).toBe('https://hemis.uz')
    expect(cmsHref('  ', 'uz')).toBeNull()
    expect(isExternal('https://x.uz')).toBe(true)
  })
})

describe('alternates', () => {
  it('uchala til va x-default', () => {
    const a = alternates('en', '/talim')!
    expect(a.canonical).toBe('/en/talim')
    expect(a.languages).toMatchObject({ uz: '/uz/talim', en: '/en/talim', ru: '/ru/talim', 'x-default': '/uz/talim' })
    expect(alternates('uz', '/')!.canonical).toBe('/uz')
  })
})

describe('formatDate', () => {
  it('dd.mm.yyyy, Toshkent vaqti', () => {
    expect(formatDate('2026-11-27T20:00:00Z', 'uz')).toBe('28.11.2026')
    expect(formatDate(null, 'uz')).toBe('')
  })
})

describe('rateLimited', () => {
  it('limitdan keyin bloklaydi', () => {
    const key = `test:${Math.random()}`
    const results = Array.from({ length: 6 }, () => rateLimited(key, 5, 60_000))
    expect(results).toEqual([false, false, false, false, false, true])
  })
})
