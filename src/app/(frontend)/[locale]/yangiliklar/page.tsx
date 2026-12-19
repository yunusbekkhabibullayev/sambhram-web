import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NewsCard, NewsCardFlat, NewsLead } from '@/components/cards'
import { MobileNewsList } from '@/components/MobileNewsList'
import { PageHero } from '@/components/ui'
import { NEWS_CATEGORIES } from '@/collections/content'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { list } from '@/lib/cms'
import { toNewsItem } from '@/lib/mappers'
import { alternates } from '@/lib/seo'

type Props = {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ turkum?: string; sahifa?: string }>
}

// Natija URL parametrlariga (?turkum, ?sahifa, ?q) bog'liq — har so'rovda yaratiladi
export const dynamic = 'force-dynamic'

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

  // E'lonlar alohida blokda ko'rsatilmaydi — ular oddiy yangiliklar qatorida chiqadi
  const news = await list('news', locale, {
    where: {
      and: [published, ...(cat ? [{ category: { equals: cat } }] : [])],
    },
    sort: '-publishedAt',
    limit: PER_PAGE,
    page,
  })

  const href = (c?: string, p?: number) => {
    const q = new URLSearchParams()
    if (c) q.set('turkum', c)
    if (p && p > 1) q.set('sahifa', String(p))
    const s = q.toString()
    return s ? `/yangiliklar?${s}` : '/yangiliklar'
  }

  const items = news.docs.map((n) => toNewsItem(n, locale, t))
  // Kompyuter: 1-sahifada (turkum tanlanmaganda) eng so'nggi yangilik bosh xabar bo'ladi
  const lead = page === 1 && !cat ? items[0] : undefined
  const rest = lead ? items.slice(1) : items

  const crumbs = [{ label: t('common.home'), href: '/' }, { label: t('nav.news') }]
  const pager = news.totalPages > 1 && (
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
  )

  return (
    <>
      {/* Telefon (≤720px): alohida ko'rinish */}
      <MobileNewsList
        t={t}
        title={t.raw('titles.news') as [string, string]}
        cats={[
          { label: t('common.all'), href: href(), on: !cat },
          ...CATS.map((c) => ({ label: t(`news.categories.${c}`), href: href(c), on: cat === c })),
        ]}
        news={items}
        page={page}
        totalPages={news.totalPages}
        pageHref={(p) => href(cat, p)}
      />
      {/* Planshet (721–1100px): eski ko'rinish */}
      <div className="max-tab:hidden lap:hidden">
        <PageHero crumbs={crumbs} parts={t.raw('titles.news')} />

        <section className="wrap pt-8">
          <nav
            aria-label={t('news.filterLabel')}
            className="flex flex-wrap gap-2.5 max-tab:-mx-4 max-tab:flex-nowrap max-tab:overflow-x-auto max-tab:px-4 max-tab:[scrollbar-width:none] max-tab:[&>*]:flex-none"
          >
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

        <section className="wrap section">
          {news.docs.length === 0 ? (
            <p className="m-0 rounded-[20px] bg-soft p-8 text-center text-lg text-muted lap:text-xl">
              {t('news.empty')}
            </p>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-x-6 gap-y-3 tab:gap-y-10">
              {items.map((n) => (
                <NewsCard key={n.slug} n={n} />
              ))}
            </div>
          )}

          {pager}
        </section>
      </div>

      {/* Kompyuter (≥1101px): Ta'lim uslubida tugmachalar, bosh xabar va ramkasiz kartalar */}
      <div className="max-lap:hidden">
        <PageHero crumbs={crumbs} parts={t.raw('titles.news')} lead={t('news.lead')} />
        <section className="wrap flex flex-col gap-9 pt-9">
          <nav aria-label={t('news.filterLabel')} className="flex flex-wrap gap-2.5">
            {[
              { c: undefined, label: t('common.all') },
              ...CATS.map((c) => ({ c, label: t(`news.categories.${c}`) })),
            ].map(({ c, label }) => {
              const on = cat === c
              return (
                <Link
                  key={c ?? 'all'}
                  href={href(c)}
                  aria-current={on ? 'page' : undefined}
                  className={`inline-flex h-11 items-center rounded-full px-[18px] text-[15px] font-bold transition-colors duration-150 ease-out ${on ? 'bg-accent text-white' : 'border border-line bg-white text-ink hover:border-ink/40'}`}
                >
                  {label}
                </Link>
              )
            })}
          </nav>

          {items.length === 0 ? (
            <p className="m-0 rounded-[20px] bg-soft p-8 text-center text-xl text-muted">
              {t('news.empty')}
            </p>
          ) : (
            <>
              {lead && <NewsLead n={lead} more={t('common.more')} />}
              {rest.length > 0 && (
                <div className={`grid grid-cols-4 gap-x-6 gap-y-11 ${lead ? 'mt-5' : ''}`}>
                  {rest.map((n) => (
                    <NewsCardFlat key={n.slug} n={n} />
                  ))}
                </div>
              )}
            </>
          )}
          {pager}
        </section>
      </div>
    </>
  )
}
