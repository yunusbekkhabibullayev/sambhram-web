import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NewsCard } from '@/components/cards'
import { PageHero } from '@/components/ui'
import { NEWS_CATEGORIES } from '@/collections/content'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { list } from '@/lib/cms'
import { formatDate } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
import { alternates } from '@/lib/seo'

type Props = {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ turkum?: string; sahifa?: string }>
}

const PER_PAGE = 9
const CATS = NEWS_CATEGORIES.map((c) => c.value) as string[]

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/yangiliklar'),
    title: t.raw('titles.news').join(''),
  }
}

export default async function NewsListPage({ params, searchParams }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const sp = await searchParams
  const cat = sp.turkum && CATS.includes(sp.turkum) ? sp.turkum : undefined
  const page = Math.max(1, Number.parseInt(sp.sahifa ?? '1', 10) || 1)
  const t = await getTranslations({ locale })
  const published = { _status: { equals: 'published' } } as const

  const [news, notices] = await Promise.all([
    list('news', locale, {
      where: {
        and: [
          published,
          { isNotice: { not_equals: true } },
          ...(cat ? [{ category: { equals: cat } }] : []),
        ],
      },
      sort: '-publishedAt',
      limit: PER_PAGE,
      page,
    }),
    page === 1 && !cat
      ? list('news', locale, {
          where: { and: [published, { isNotice: { equals: true } }] },
          sort: '-publishedAt',
          limit: 3,
          depth: 0,
        })
      : null,
  ])

  const href = (c?: string, p?: number) => {
    const q = new URLSearchParams()
    if (c) q.set('turkum', c)
    if (p && p > 1) q.set('sahifa', String(p))
    const s = q.toString()
    return s ? `/yangiliklar?${s}` : '/yangiliklar'
  }

  return (
    <>
      <PageHero
        crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.news') }]}
        parts={t.raw('titles.news')}
      />

      <section className="wrap pt-8">
        <nav aria-label={t('news.filterLabel')} className="flex flex-wrap gap-2.5">
          <Link href={href()} className="chip" aria-current={!cat ? 'page' : undefined}>
            {t('common.all')}
          </Link>
          {CATS.map((c) => (
            <Link
              key={c}
              href={href(c)}
              className="chip"
              aria-current={cat === c ? 'page' : undefined}
            >
              {t(`news.categories.${c}`)}
            </Link>
          ))}
        </nav>
      </section>

      {notices && notices.docs.length > 0 && (
        <section className="wrap pt-8">
          <h2 className="h2s mb-4">{t('news.notices')}</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4">
            {notices.docs.map((n) => (
              <Link
                key={n.id}
                href={`/yangiliklar/${n.slug}`}
                className="flex flex-col gap-2.5 rounded-[20px] border-[1.5px] border-line p-6"
              >
                <span className="self-start rounded-full bg-sun px-3 py-1.5 text-xs font-bold text-sun-ink">
                  {t('news.noticeTag')}
                </span>
                <span className="text-[13px] font-bold text-accent">
                  {formatDate(n.publishedAt, locale)}
                </span>
                <span className="text-base leading-[1.4] font-bold">{n.title}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="wrap section">
        {news.docs.length === 0 ? (
          <p className="m-0 rounded-[20px] bg-soft p-8 text-center text-lg text-muted lap:text-xl">
            {t('news.empty')}
          </p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-x-6 gap-y-10">
            {news.docs.map((n) => (
              <NewsCard key={n.id} n={toNewsItem(n, locale, t)} />
            ))}
          </div>
        )}

        {news.totalPages > 1 && (
          <nav
            aria-label={t('news.pages')}
            className="mt-12 flex flex-wrap items-center justify-center gap-2"
          >
            {news.hasPrevPage && (
              <Link href={href(cat, page - 1)} className="chip" aria-label={t('news.prevPage')}>
                ←
              </Link>
            )}
            {Array.from({ length: news.totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={href(cat, p)}
                className="chip min-w-11 justify-center"
                aria-current={p === page ? 'page' : undefined}
              >
                {p}
              </Link>
            ))}
            {news.hasNextPage && (
              <Link href={href(cat, page + 1)} className="chip" aria-label={t('news.nextPage')}>
                →
              </Link>
            )}
          </nav>
        )}
      </section>
    </>
  )
}
