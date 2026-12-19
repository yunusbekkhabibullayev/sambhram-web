import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NewsCard } from '@/components/cards'
import { ArrowRight } from '@/components/icons'
import { MobileNewsList } from '@/components/MobileNewsList'
import { CmsImage, PageHero, SmartLink } from '@/components/ui'
import { NEWS_CATEGORIES } from '@/collections/content'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list } from '@/lib/cms'
import { dayMonth, yearWeekday } from '@/lib/format'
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
  const [t, site] = await Promise.all([getTranslations({ locale }), getGlobal('site', locale)])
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

  // Kompyuter (S variant): sarlavha oxiridagi "..." va boshidagi emoji faqat ko'rinishda olib tashlanadi
  const clean = (s?: string | null) =>
    (s ?? '')
      .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '')
      .replace(/\s*(\.{3}|…)\s*$/, '')
  // "SPORT · 12 IYN 2026"; turkum tanlanganda faqat sana
  const metaOf = (i: number) => {
    const iso = news.docs[i]?.publishedAt
    const dm = dayMonth(iso, locale)
    const yw = yearWeekday(iso, locale)
    const date = dm && yw ? `${dm.day} ${dm.month.replace('.', '')} ${yw.year}` : items[i].date
    return { cat: cat ? null : items[i].categoryLabel, date }
  }
  const desk = items.map((n, i) => ({
    ...n,
    title: clean(n.title),
    excerpt: clean(n.excerpt),
    meta: metaOf(i),
  }))
  // 1-sahifada (turkum tanlanmaganda): bosh xabar + yonida 2 ta so'nggi, qolganlari kartalarda
  const top = page === 1 && !cat ? desk.slice(0, 3) : []
  const grid = desk.slice(top.length)
  // Sahifa raqamlari: 1, oxirgi va joriy ±1; oraliqlar "…"
  const pageNums = Array.from({ length: news.totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === news.totalPages || Math.abs(p - page) <= 1,
  )
  const socials = [
    site.socials?.telegram && { href: site.socials.telegram, label: t('news.telegram') },
    site.socials?.instagram && { href: site.socials.instagram, label: 'Instagram' },
  ].filter((x): x is { href: string; label: string } => !!x)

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

      {/* Kompyuter (≥1101px, S variant): turkumlar — chiziqli tab; bosh xabar + 2 ta so'nggi;
          3 ustunli kartalar; oldingi/keyingi sahifalash; pastda ijtimoiy tarmoqlar */}
      <div className="max-lap:hidden">
        <PageHero crumbs={crumbs} parts={t.raw('titles.news')} lead={t('news.lead')} />
        <section className="wrap pt-8">
          <div className="flex items-end justify-between gap-8 border-b border-line">
            <nav aria-label={t('news.filterLabel')} className="flex gap-8">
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
                    className={`relative -mb-px pb-4 text-base font-bold transition-colors duration-150 ease-out after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:bg-accent after:transition-transform after:duration-200 after:ease-[cubic-bezier(.23,1,.32,1)] ${on ? 'text-accent after:scale-x-100' : 'text-muted after:scale-x-0 hover:text-ink'}`}
                  >
                    {label}
                  </Link>
                )
              })}
            </nav>
            {news.totalPages > 1 && (
              <span className="pb-4 text-sm font-bold text-subtle tabular-nums">
                {t('news.pageOf', { page, total: news.totalPages })}
              </span>
            )}
          </div>
        </section>

        <section className="wrap flex flex-col gap-14 pt-12">
          {desk.length === 0 ? (
            <p className="m-0 rounded-[10px] bg-soft p-8 text-center text-xl text-muted">
              {t('news.empty')}
            </p>
          ) : (
            <>
              {top.length > 0 && (
                <div
                  className={`grid items-start gap-10 ${top.length > 1 ? 'grid-cols-[7fr_5fr]' : ''}`}
                >
                  <Link
                    href={`/yangiliklar/${top[0].slug}`}
                    data-reveal
                    className="group flex flex-col gap-4 transition-transform duration-150 ease-out active:scale-[.99]"
                  >
                    <CmsImage
                      media={top[0].cover}
                      size="hero"
                      priority
                      label={top[0].title}
                      className="aspect-video rounded-[10px] [&_img]:transition-transform [&_img]:duration-300 [&_img]:ease-[cubic-bezier(.23,1,.32,1)] group-hover:[&_img]:scale-[1.03]"
                      sizes="(max-width: 1280px) 58vw, 720px"
                    />
                    <span className="text-[13px] font-bold tracking-[.02em] text-subtle uppercase">
                      {top[0].meta.cat && <span className="text-accent">{top[0].meta.cat}</span>}
                      {top[0].meta.cat && ' · '}
                      {top[0].meta.date}
                    </span>
                    <h2 className="m-0 text-[32px] leading-[1.2] font-extrabold tracking-[-.01em] transition-colors duration-150 ease-out group-hover:text-accent">
                      {top[0].title}
                    </h2>
                    {top[0].excerpt && (
                      <p className="m-0 line-clamp-3 max-w-[65ch] text-[17px] leading-[1.6] text-muted">
                        {top[0].excerpt}
                      </p>
                    )}
                  </Link>
                  {top.length > 1 && (
                    <div className="border-b border-line">
                      {top.slice(1).map((n) => (
                        <Link
                          key={n.slug}
                          href={`/yangiliklar/${n.slug}`}
                          data-reveal
                          className="group grid grid-cols-[160px_minmax(0,1fr)] items-center gap-5 border-t border-line py-5 transition-transform duration-150 ease-out active:scale-[.99] min-[1280px]:grid-cols-[200px_minmax(0,1fr)]"
                        >
                          <CmsImage
                            media={n.cover}
                            label={n.title}
                            className="aspect-[4/3] rounded-[10px] [&_img]:transition-transform [&_img]:duration-300 [&_img]:ease-[cubic-bezier(.23,1,.32,1)] group-hover:[&_img]:scale-[1.03]"
                            sizes="200px"
                          />
                          <span className="flex min-w-0 flex-col gap-2">
                            <span className="text-[13px] font-bold tracking-[.02em] text-subtle uppercase">
                              <span className="text-accent">{n.meta.cat}</span> · {n.meta.date}
                            </span>
                            <span className="line-clamp-3 text-[19px] leading-[1.35] font-extrabold [overflow-wrap:anywhere] transition-colors duration-150 ease-out group-hover:text-accent">
                              {n.title}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {top.length > 0 && grid.length > 0 && <div className="h-px bg-line" />}
              {grid.length > 0 && (
                <div className="grid grid-cols-3 gap-x-7 gap-y-10">
                  {grid.map((n, i) => (
                    <Link
                      key={n.slug}
                      href={`/yangiliklar/${n.slug}`}
                      data-reveal
                      style={{ transitionDelay: `${(i % 3) * 40}ms` }}
                      className="group flex flex-col gap-3 transition-transform duration-150 ease-out active:scale-[.98]"
                    >
                      <CmsImage
                        media={n.cover}
                        label={n.title}
                        className="aspect-[16/10] rounded-[10px] [&_img]:transition-transform [&_img]:duration-300 [&_img]:ease-[cubic-bezier(.23,1,.32,1)] group-hover:[&_img]:scale-[1.03]"
                        sizes="(max-width: 1280px) 33vw, 410px"
                      />
                      <span className="text-[13px] font-bold tracking-[.02em] text-subtle uppercase">
                        {n.meta.cat && <span className="text-accent">{n.meta.cat}</span>}
                        {n.meta.cat && ' · '}
                        {n.meta.date}
                      </span>
                      <h3 className="m-0 line-clamp-2 text-[19px] leading-[1.3] font-extrabold [overflow-wrap:anywhere] transition-colors duration-150 ease-out group-hover:text-accent">
                        {n.title}
                      </h3>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}

          {news.totalPages > 1 && (
            <nav
              aria-label={t('news.pages')}
              className="grid grid-cols-[1fr_auto_1fr] items-center border-t border-line pt-7"
            >
              {news.hasPrevPage ? (
                <Link
                  href={href(cat, page - 1)}
                  className="justify-self-start text-[15px] font-bold text-ink transition-colors duration-150 ease-out hover:text-accent"
                >
                  ← {t('news.prev')}
                </Link>
              ) : (
                <span className="justify-self-start text-[15px] font-bold text-subtle/60">
                  ← {t('news.prev')}
                </span>
              )}
              <div className="flex items-center gap-2">
                {pageNums.map((p, i) => (
                  <span key={p} className="flex items-center gap-2">
                    {i > 0 && p - pageNums[i - 1] > 1 && (
                      <span aria-hidden="true" className="w-6 text-center font-bold text-subtle">
                        …
                      </span>
                    )}
                    <Link
                      href={href(cat, p)}
                      aria-current={p === page ? 'page' : undefined}
                      className={`flex h-11 min-w-11 items-center justify-center rounded-[10px] px-2 text-[15px] font-bold tabular-nums transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[.97] ${p === page ? 'bg-accent text-white' : 'border border-line hover:border-ink/40'}`}
                    >
                      {p}
                    </Link>
                  </span>
                ))}
              </div>
              {news.hasNextPage ? (
                <Link
                  href={href(cat, page + 1)}
                  className="justify-self-end text-[15px] font-bold text-accent transition-colors duration-150 ease-out hover:text-ink"
                >
                  {t('news.next')} →
                </Link>
              ) : (
                <span className="justify-self-end text-[15px] font-bold text-subtle/60">
                  {t('news.next')} →
                </span>
              )}
            </nav>
          )}
        </section>

        {socials.length > 0 && (
          <section className="wrap section">
            <div className="grid grid-cols-[5fr_7fr] items-center gap-16 border-t border-line pt-10">
              <div className="flex flex-col gap-2.5">
                <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                  {t('news.socialEyebrow')}
                </span>
                <h2 className="m-0 text-[40px] leading-[1.12] font-extrabold tracking-[-.02em]">
                  {t('news.socialTitle')}
                </h2>
                <p className="m-0 text-xl leading-[1.6] font-medium text-subtle">
                  {t('news.socialLead')}
                </p>
              </div>
              <div className="flex justify-end gap-3">
                {socials.map((x) => (
                  <SmartLink
                    key={x.href}
                    href={x.href}
                    className="btn btn-line transition-transform duration-150 ease-out active:scale-[.97]"
                  >
                    {x.label} <ArrowRight size={18} />
                  </SmartLink>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  )
}
