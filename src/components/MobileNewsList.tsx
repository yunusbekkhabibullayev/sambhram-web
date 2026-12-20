import Image from 'next/image'

import roundLogo from '@/assets/sambhram-round.webp'
import type { NewsItem } from '@/components/cards'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'

import { ChevronLeft, ChevronRight } from './icons'

type T = (key: string, values?: Record<string, string | number>) => string

export type MobileNewsListProps = {
  t: T
  title: [string, string]
  /** Turkumlar: birinchisi "Barchasi" */
  cats: { label: string; href: string; on: boolean }[]
  news: NewsItem[]
  page: number
  totalPages: number
  pageHref: (p: number) => string
}

const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'

/** Telefonda sahifa raqamlari: 1, joriy atrofi, oxirgisi; oralig'ida "…" */
const pageList = (page: number, total: number): (number | '…')[] => {
  const keep = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total))
  if (page <= 2) keep.add(3)
  if (page >= total - 1) keep.add(total - 2)
  const sorted = [...keep].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const out: (number | '…')[] = []
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push('…')
    out.push(p)
  })
  return out
}

const PAGE_BTN =
  'press flex size-11 items-center justify-center rounded-xl border text-[15px] font-bold tabular-nums'

/**
 * Telefondagi "Yangiliklar" ro'yxati (≤720px), Universitet sahifasi uslubida: bosh karta, yonga
 * suriladigan turkumlar, birinchi yangilik rasmli katta karta, qolganlari ixcham qatorlar,
 * ixcham sahifalash (‹ 1 2 3 … 6 ›).
 */
export function MobileNewsList({
  t,
  title,
  cats,
  news,
  page,
  totalPages,
  pageHref,
}: MobileNewsListProps) {
  const [first, ...rest] = news
  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      <div className="px-4 pt-3">
        <nav
          data-reveal
          aria-label={t('common.home')}
          className="flex items-center gap-2 rounded-xl border border-[#E9EBEF] bg-white px-3.5 py-3 text-sm font-medium"
        >
          <Link href="/" className="text-accent">
            {t('common.home')}
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            /
          </span>
          <span className="text-[#6B7280]">{t('nav.news')}</span>
        </nav>
      </div>

      <section className="px-4 pt-3">
        <div data-reveal className={`flex flex-col gap-3 px-4 pt-5 pb-[18px] ${CARD}`}>
          <div data-reveal className="flex items-center gap-3">
            <Image
              src={roundLogo}
              alt=""
              width={56}
              height={56}
              priority
              className="size-14 rounded-full border border-[#E9EBEF]"
            />
            <span className="text-[13px] font-semibold tracking-[.08em] text-accent uppercase">
              {t('nav.news')}
            </span>
          </div>
          <div
            role="heading"
            aria-level={1}
            data-reveal
            className="m-0 text-[27px] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
          >
            {title[0]}
            <span className="text-accent">{title[1]}</span>
          </div>
          <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
            {t('home.newsLead')}
          </p>
        </div>
      </section>

      {/* Turkumlar: hammasi ko'rinib turadi (yonga surilmaydi), bosilganda sahifa tepaga sakramaydi */}
      <nav aria-label={t('news.filterLabel')} className="px-4 pt-4">
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {cats.map((c) => (
            <li key={c.href}>
              <Link
                href={c.href}
                scroll={false}
                aria-current={c.on ? 'page' : undefined}
                className={`press flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-[background-color,border-color,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${c.on ? 'pointer-events-none border-accent bg-accent text-white' : 'border-[#E9EBEF] bg-white text-[#374151] active:border-accent active:text-accent'}`}
              >
                {c.on && (
                  <svg
                    aria-hidden="true"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                )}
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="flex flex-col gap-2.5 px-4 pt-5">
        {!first ? (
          <p data-reveal className={`m-0 p-6 text-center text-base text-[#6B7280] ${CARD}`}>
            {t('news.empty')}
          </p>
        ) : (
          <>
            <Link
              href={`/yangiliklar/${first.slug}`}
              data-reveal
              className={`press flex flex-col overflow-hidden ${CARD}`}
            >
              <CmsImage
                media={first.cover}
                label={first.title}
                className="aspect-[16/10] bg-[#F3F4F6]"
                sizes="100vw"
                priority
              />
              <span className="flex flex-col gap-2 p-4">
                <span className="self-start rounded-full bg-[#FDF0F2] px-[9px] py-1 text-xs font-bold tracking-[.06em] text-accent uppercase">
                  {first.categoryLabel}
                </span>
                <span className="text-[19px] leading-[1.35] font-bold">{first.title}</span>
                <span className="text-[13px] text-[#6B7280] tabular-nums">
                  {[first.date, first.readTime].filter(Boolean).join(' · ')}
                </span>
              </span>
            </Link>
            {rest.map((n) => (
              <Link
                key={n.slug}
                href={`/yangiliklar/${n.slug}`}
                data-reveal
                className={`press flex items-center gap-3.5 p-3 ${CARD}`}
              >
                <CmsImage
                  media={n.cover}
                  label={n.title}
                  className="h-24 w-[104px] flex-none rounded-xl bg-[#F3F4F6]"
                  sizes="104px"
                />
                <span className="flex min-w-0 flex-col gap-1.5">
                  <span className="text-xs font-bold tracking-[.06em] text-accent uppercase">
                    {n.categoryLabel}
                  </span>
                  <span className="line-clamp-3 text-[15px] leading-[1.35] font-bold">
                    {n.title}
                  </span>
                  <span className="text-[13px] text-[#6B7280] tabular-nums">{n.date}</span>
                </span>
              </Link>
            ))}
          </>
        )}

        {totalPages > 1 && (
          <nav aria-label={t('news.pages')} className="mt-1.5 flex items-center justify-between">
            {page > 1 ? (
              <Link
                href={pageHref(page - 1)}
                aria-label={t('news.prevPage')}
                className={`${PAGE_BTN} border-[#E9EBEF] bg-white`}
              >
                <ChevronLeft size={18} />
              </Link>
            ) : (
              <span
                aria-hidden="true"
                className={`${PAGE_BTN} border-[#E9EBEF] bg-white text-[#D1D5DB]`}
              >
                <ChevronLeft size={18} />
              </span>
            )}
            <span className="flex gap-1.5">
              {pageList(page, totalPages).map((p, i) =>
                p === '…' ? (
                  <span
                    key={`e${i}`}
                    aria-hidden="true"
                    className="flex w-6 items-center justify-center text-[#6B7280]"
                  >
                    …
                  </span>
                ) : (
                  <Link
                    key={p}
                    href={pageHref(p)}
                    aria-current={p === page ? 'page' : undefined}
                    className={`${PAGE_BTN} ${p === page ? 'border-accent bg-accent text-white' : 'border-[#E9EBEF] bg-white'}`}
                  >
                    {p}
                  </Link>
                ),
              )}
            </span>
            {page < totalPages ? (
              <Link
                href={pageHref(page + 1)}
                aria-label={t('news.nextPage')}
                className={`${PAGE_BTN} border-[#E9EBEF] bg-white`}
              >
                <ChevronRight size={18} />
              </Link>
            ) : (
              <span
                aria-hidden="true"
                className={`${PAGE_BTN} border-[#E9EBEF] bg-white text-[#D1D5DB]`}
              >
                <ChevronRight size={18} />
              </span>
            )}
          </nav>
        )}
      </section>
    </div>
  )
}
