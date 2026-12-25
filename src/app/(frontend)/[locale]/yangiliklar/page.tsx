import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ArrowRight, ArrowUpRight, InstagramIcon, TelegramIcon } from '@/components/icons'
import { NewsFilters } from '@/components/client/NewsFilters'

import { CmsImage, PageHero, SmartLink } from '@/components/ui'
import { NEWS_CATEGORIES } from '@/collections/content'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { searchVariants } from '@/lib/alphabet'
import { getGlobal, list } from '@/lib/cms'
import { cleanTitle, shortDate } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
import { alternates } from '@/lib/seo'

type Props = {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ turkum?: string; sahifa?: string; q?: string; yil?: string }>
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
  // Telefondagi filtr: nom bo'yicha qidiruv (?q) va yil (?yil)
  const q = (sp.q ?? '').trim().slice(0, 100)
  const year = /^\d{4}$/.test(sp.yil ?? '') ? sp.yil! : ''
  const filtered = !!(cat || q || year)
  const [t, site] = await Promise.all([getTranslations({ locale }), getGlobal('site', locale)])
  const published = { _status: { equals: 'published' } } as const

  // E'lonlar alohida blokda ko'rsatilmaydi — ular oddiy yangiliklar qatorida chiqadi
  const news = await list('news', locale, {
    where: {
      and: [
        published,
        ...(cat ? [{ category: { equals: cat } }] : []),
        ...(q ? [{ or: searchVariants(q).map((v) => ({ title: { like: v } })) }] : []),
        ...(year
          ? [
              { publishedAt: { greater_than_equal: `${year}-01-01T00:00:00.000Z` } },
              { publishedAt: { less_than: `${Number(year) + 1}-01-01T00:00:00.000Z` } },
            ]
          : []),
      ],
    },
    sort: '-publishedAt',
    limit: PER_PAGE,
    page,
  })
  // Yil tanlovi uchun: yangiliklar bor yillar (yangidan eskiga)
  const dated = await list('news', locale, { where: published, sort: '-publishedAt', limit: 1000 })
  const years = [
    ...new Set(dated.docs.map((d) => d.publishedAt?.slice(0, 4)).filter((y): y is string => !!y)),
  ]

  const href = (c?: string, p?: number) => {
    const u = new URLSearchParams()
    if (q) u.set('q', q)
    if (c) u.set('turkum', c)
    if (year) u.set('yil', year)
    if (p && p > 1) u.set('sahifa', String(p))
    const s = u.toString()
    return s ? `/yangiliklar?${s}` : '/yangiliklar'
  }

  const items = news.docs.map((n) => toNewsItem(n, locale, t))

  // Kompyuter (S variant): "SPORT · 12 IYN 2026"; turkum tanlanganda faqat sana
  const metaOf = (i: number) => ({
    cat: cat ? null : items[i].categoryLabel,
    date: shortDate(news.docs[i]?.publishedAt, locale) ?? items[i].date,
  })
  const desk = items.map((n, i) => ({
    ...n,
    title: cleanTitle(n.title),
    excerpt: cleanTitle(n.excerpt),
    meta: metaOf(i),
  }))
  // 1-sahifada (turkum tanlanmaganda): bosh xabar + yonida 2 ta so'nggi, qolganlari kartalarda
  const top = page === 1 && !filtered ? desk.slice(0, 3) : []
  const grid = desk.slice(top.length)
  // Sahifa raqamlari: 1, oxirgi va joriy ±1; oraliqlar "…"
  const pageNums = Array.from({ length: news.totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === news.totalPages || Math.abs(p - page) <= 1,
  )
  // Telefonda ro'yxat: belgi, nom va manzil ("t.me/…", "@…")
  const handle = (u: string, at: boolean) => {
    const path = u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '')
    return at ? `@${path.split('/').pop()}` : path
  }
  const socials = [
    site.socials?.telegram && {
      href: site.socials.telegram,
      label: t('news.telegram'),
      handle: handle(site.socials.telegram, false),
      Icon: TelegramIcon,
    },
    site.socials?.instagram && {
      href: site.socials.instagram,
      label: 'Instagram',
      handle: handle(site.socials.instagram, true),
      Icon: InstagramIcon,
    },
  ].filter(
    (x): x is { href: string; label: string; handle: string; Icon: typeof TelegramIcon } => !!x,
  )
  const catOptions = [
    { c: undefined as string | undefined, label: t('common.all') },
    ...CATS.map((c) => ({ c, label: t(`news.categories.${c}`) })),
  ]

  const crumbs = [{ label: t('common.home'), href: '/' }, { label: t('nav.news') }]

  return (
    <>
      {/* Kompyuter (≥1101px, S variant): turkumlar — chiziqli tab; bosh xabar + 2 ta so'nggi;
          3 ustunli kartalar; oldingi/keyingi sahifalash; pastda ijtimoiy tarmoqlar */}
      {/* news-page: telefonda oq fon va yengil qalinlik (globals.css) */}
      <div className="news-page">
        <PageHero crumbs={crumbs} parts={t.raw('titles.news')} lead={t('news.lead')} flat />
        <section className="wrap pt-8">
          {/* Telefon: qidiruv, turkum va yil */}
          <div className="tab:hidden">
            <NewsFilters
              labels={{
                search: t('news.searchPlaceholder'),
                category: t('news.category'),
                year: t('news.year'),
                allYears: t('news.allYears'),
                reset: t('news.reset'),
              }}
              q={q}
              cat={cat ?? ''}
              year={year}
              cats={catOptions.map((o) => ({ value: o.c ?? '', label: o.label }))}
              years={years}
            />
          </div>
          <div className="flex items-end justify-between gap-8 border-b border-line max-tab:hidden">
            <nav
              aria-label={t('news.filterLabel')}
              className="flex min-w-0 gap-6 overflow-x-auto [scrollbar-width:none] tab:gap-8 tab:max-lap:pr-10 tab:max-lap:[mask-image:linear-gradient(90deg,#000_calc(100%-56px),transparent)]"
            >
              {catOptions.map(({ c, label }) => {
                const on = cat === c
                return (
                  <Link
                    key={c ?? 'all'}
                    href={href(c)}
                    aria-current={on ? 'page' : undefined}
                    className={`relative -mb-px flex-none pb-4 text-[17px] font-bold lap:text-lg whitespace-nowrap transition-colors duration-150 ease-out after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:bg-accent after:transition-transform after:duration-200 after:ease-[cubic-bezier(.23,1,.32,1)] ${on ? 'text-grad after:scale-x-100' : 'text-muted after:scale-x-0 hover:text-ink'}`}
                  >
                    {label}
                  </Link>
                )
              })}
            </nav>
            {news.totalPages > 1 && (
              <span className="pb-4 text-sm font-bold text-subtle tabular-nums max-tab:hidden">
                {t('news.pageOf', { page, total: news.totalPages })}
              </span>
            )}
          </div>
        </section>

        <section className="wrap flex flex-col gap-14 pt-12">
          {desk.length === 0 ? (
            <p className="m-0 rounded-[10px] bg-soft p-8 text-center text-xl text-muted">
              {q || year ? t('news.notFound') : t('news.empty')}
            </p>
          ) : (
            <>
              {top.length > 0 && (
                <div
                  className={`grid items-start gap-10 max-tab:gap-8 ${top.length > 1 ? 'lap:grid-cols-[7fr_5fr]' : ''}`}
                >
                  <Link
                    href={`/yangiliklar/${top[0].slug}`}
                    data-reveal
                    className="group flex flex-col gap-4 transition-transform duration-150 ease-out active:scale-[.99] tab:max-lap:grid tab:max-lap:grid-cols-2 tab:max-lap:items-center tab:max-lap:gap-7"
                  >
                    <CmsImage
                      media={top[0].cover}
                      size="hero"
                      priority
                      label={top[0].title}
                      className="aspect-video [&_img]:transition-transform [&_img]:duration-300 [&_img]:ease-[cubic-bezier(.23,1,.32,1)] group-hover:[&_img]:scale-[1.03]"
                      sizes="(max-width: 1280px) 58vw, 720px"
                    />
                    {/* Planshetda rasm chapda, matn o'ngda */}
                    <span className="flex flex-col gap-4">
                      <span className="text-[13px] font-semibold tracking-[.02em] text-subtle uppercase">
                        {top[0].meta.cat && <span className="text-grad">{top[0].meta.cat}</span>}
                        {top[0].meta.cat && ' · '}
                        {top[0].meta.date}
                      </span>
                      <h2 className="m-0 text-[32px] leading-[1.2] font-bold tracking-[-.01em] max-tab:text-xl tab:max-lap:text-[26px] transition-colors duration-150 ease-out group-hover:text-grad">
                        {top[0].title}
                      </h2>
                      {top[0].excerpt && (
                        <p className="m-0 line-clamp-3 max-w-[65ch] text-[17px] leading-[1.6] text-muted max-tab:text-[15px]">
                          {top[0].excerpt}
                        </p>
                      )}
                    </span>
                  </Link>
                  {/* Telefon: ikkinchi va uchinchi xabar ham pastdagi kartalar kabi (rasm, sana, sarlavha) */}
                  {top.length > 1 && (
                    <div className="border-b border-line max-tab:flex max-tab:flex-col max-tab:gap-8 max-tab:border-b-0">
                      {top.slice(1).map((n) => (
                        <Link
                          key={n.slug}
                          href={`/yangiliklar/${n.slug}`}
                          data-reveal
                          className="group grid grid-cols-[160px_minmax(0,1fr)] items-center gap-5 border-t border-line py-5 max-tab:flex max-tab:flex-col max-tab:items-stretch max-tab:gap-3 max-tab:border-t-0 max-tab:py-0 transition-transform duration-150 ease-out active:scale-[.99] min-[1280px]:grid-cols-[200px_minmax(0,1fr)]"
                        >
                          <CmsImage
                            media={n.cover}
                            label={n.title}
                            className="aspect-[4/3] max-tab:aspect-[16/10] [&_img]:transition-transform [&_img]:duration-300 [&_img]:ease-[cubic-bezier(.23,1,.32,1)] group-hover:[&_img]:scale-[1.03]"
                            sizes="200px"
                          />
                          <span className="flex min-w-0 flex-col gap-2">
                            <span className="text-[13px] font-semibold tracking-[.02em] text-subtle uppercase">
                              <span className="text-grad">{n.meta.cat}</span> · {n.meta.date}
                            </span>
                            <span className="line-clamp-3 text-[19px] leading-[1.35] font-bold [overflow-wrap:anywhere] max-tab:text-base transition-colors duration-150 ease-out group-hover:text-grad">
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
                <div className="grid gap-8 tab:grid-cols-2 tab:gap-x-7 tab:gap-y-10 lap:grid-cols-3">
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
                        className="aspect-[16/10] [&_img]:transition-transform [&_img]:duration-300 [&_img]:ease-[cubic-bezier(.23,1,.32,1)] group-hover:[&_img]:scale-[1.03]"
                        sizes="(max-width: 1280px) 33vw, 410px"
                      />
                      <span className="text-[13px] font-semibold tracking-[.02em] text-subtle uppercase">
                        {n.meta.cat && <span className="text-grad">{n.meta.cat}</span>}
                        {n.meta.cat && ' · '}
                        {n.meta.date}
                      </span>
                      <h3 className="m-0 line-clamp-2 text-[19px] leading-[1.3] font-bold [overflow-wrap:anywhere] max-tab:line-clamp-3 max-tab:text-base transition-colors duration-150 ease-out group-hover:text-grad">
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
                  className="inline-flex min-h-11 items-center gap-1.5 justify-self-start max-tab:min-w-11 max-tab:justify-center max-tab:text-xl text-[15px] font-bold whitespace-nowrap text-ink transition-colors duration-150 ease-out hover:text-grad"
                >
                  ←<span className="max-tab:sr-only"> {t('news.prev')}</span>
                </Link>
              ) : (
                <span className="inline-flex min-h-11 items-center gap-1.5 justify-self-start max-tab:min-w-11 max-tab:justify-center max-tab:text-xl text-[15px] font-bold whitespace-nowrap text-subtle/60">
                  ←<span className="max-tab:sr-only"> {t('news.prev')}</span>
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
                      className={`sweep sweep-dark flex h-11 min-w-11 items-center justify-center rounded-[10px] px-2 text-[15px] font-bold tabular-nums transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[.97] ${p === page ? 'bg-grad text-white' : 'border border-line hover:border-ink/40'}`}
                    >
                      {p}
                    </Link>
                  </span>
                ))}
              </div>
              {news.hasNextPage ? (
                <Link
                  href={href(cat, page + 1)}
                  className="inline-flex min-h-11 items-center gap-1.5 justify-self-end max-tab:min-w-11 max-tab:justify-center max-tab:text-xl text-[15px] font-bold whitespace-nowrap text-grad transition-colors duration-150 ease-out hover:text-ink"
                >
                  <span className="max-tab:sr-only">{t('news.next')} </span>→
                </Link>
              ) : (
                <span className="inline-flex min-h-11 items-center gap-1.5 justify-self-end max-tab:min-w-11 max-tab:justify-center max-tab:text-xl text-[15px] font-bold whitespace-nowrap text-subtle/60">
                  <span className="max-tab:sr-only">{t('news.next')} </span>→
                </span>
              )}
            </nav>
          )}
        </section>

        {socials.length > 0 && (
          <section className="wrap section">
            <div className="grid lap:grid-cols-[5fr_7fr] items-center gap-16 border-t border-line pt-10 max-tab:gap-6">
              <div className="flex flex-col gap-2.5">
                <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  {t('news.socialEyebrow')}
                </span>
                <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.12] font-bold tracking-[-.02em]">
                  {t('news.socialTitle')}
                </h2>
                <p className="m-0 text-xl leading-[1.6] font-medium text-subtle max-tab:text-base max-tab:font-normal">
                  {t('news.socialLead')}
                </p>
              </div>
              {/* Telefon: ro'yxat — belgi, nom va manzil, strelka (D variant) */}
              <ul className="m-0 list-none border-t border-line p-0 tab:hidden">
                {socials.map((x) => (
                  <li key={x.href} className="border-b border-line">
                    <SmartLink
                      href={x.href}
                      className="grid grid-cols-[44px_minmax(0,1fr)_20px] items-center gap-3.5 py-3.5"
                    >
                      <span className="flex size-11 items-center justify-center rounded-full bg-tint text-accent">
                        <x.Icon size={18} />
                      </span>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-base font-semibold">{x.label}</span>
                        <span className="truncate text-[13px] text-subtle">{x.handle}</span>
                      </span>
                      <ArrowUpRight size={18} className="text-accent" />
                    </SmartLink>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3 max-tab:hidden lap:justify-end">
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
