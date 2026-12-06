import type { NewsItem, ProgramItem } from '@/components/cards'
import type { Locale } from '@/i18n/locales'
import type { News, Program } from '@/payload-types'

import { formatDate } from './format'
import { readMinutes } from './readTime'

type T = (key: string, values?: Record<string, string | number>) => string

export const toNewsItem = (n: News, locale: Locale, t: T): NewsItem => ({
  slug: n.slug ?? String(n.id),
  title: n.title,
  category: n.category,
  categoryLabel: t(`news.categories.${n.category}`),
  date: formatDate(n.publishedAt, locale),
  excerpt: n.excerpt,
  cover: n.cover,
  readTime: t('news.readTime', { n: readMinutes(n.content) }),
})

export const toProgramItem = (p: Program, t: T): ProgramItem => ({
  slug: p.slug ?? String(p.id),
  title: p.title,
  degree: p.degree,
  levelLabel: p.level === 'master' ? t('common.master') : t('common.bachelor'),
  years: p.years,
  summary: p.summary,
})
