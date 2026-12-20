import type { NewsItem } from '@/components/cards'
import type { Locale } from '@/i18n/locales'
import type { News } from '@/payload-types'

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
