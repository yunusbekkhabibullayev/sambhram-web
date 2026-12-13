import { type CarouselImage, ImageCarousel } from '@/components/client/ImageCarousel'
import { NewsHero } from '@/components/client/NewsHero'
import { Stepper } from '@/components/client/Stepper'
import type { NewsItem } from '@/components/cards'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Media } from '@/payload-types'

import { ArrowRight, GlobeIcon, PhoneIcon } from './icons'

type T = ((key: string, values?: Record<string, string | number>) => string) & {
  raw: (key: string) => string
}

export type MobileHomeProps = {
  t: T
  news: NewsItem[]
  stats: { id?: string | null; value: string; label?: string | null }[]
  programs: {
    slug: string
    title: string
    degree?: string | null
    level?: string | null
    years?: number | null
    price?: string | null
    summary?: string | null
  }[]
  rector?: { name: string; photo?: number | Media | null } | null
  quote: string
  partners: {
    id: string | number
    name: string
    country?: string | null
    kind?: string | null
    url?: string | null
  }[]
  faq: { id: string | number; question: string; answer: string }[]
  phone?: string | null
  links: { label: string; url: string; logo?: string }[]
  /** "Biz haqimizda": matn xatboshilari, ikki raqam va rasmlar */
  about?: {
    paragraphs: string[]
    highlights: { value: string; label: string }[]
    images: CarouselImage[]
  }
}

/** Telefondagi bosh sahifa (≤720px), karsu.uz tartibida. Planshet va kompyuterda ko'rsatilmaydi. */
// Hamkor belgisi: qavsdagi qisqartma (ISFT, AIT), bosh harfli birinchi so'z (AI2) yoki birinchi harf
function partnerMark(name: string) {
  const n = name.trim()
  const paren = n.match(/\(([A-Z0-9]{2,5})\)\s*$/)
  if (paren) return paren[1]
  const first = n.split(/\s+/)[0]
  if (/^[A-Z0-9]{2,4}$/.test(first)) return first
  return n[0]?.toUpperCase() ?? ''
}

// Lentadagi qisqa nom: qavsli qism olib tashlanadi, juda uzun nom so'z chegarasida "…" bilan kesiladi
function partnerShort(name: string) {
  const n = name.trim().replace(/\s*\([^)]*\)/g, '')
  if (n.length <= 40) return n
  const cut = n.slice(0, 39)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

export function MobileHome({
  t,
  news,
  stats,
  programs,
  rector,
  quote,
  partners,
  faq,
  phone,
  links,
  about,
}: MobileHomeProps) {
  const heroNews = news.slice(0, 4)
  const listNews = news.length > 4 ? news.slice(4, 7) : news.slice(0, 3)
  const prev = t('home.prevSlide')
  const next = t('home.nextSlide')
  const quoteHead = (() => {
    const cut = quote.search(/[.!?](\s|$)/)
    return cut > 0 ? quote.slice(0, cut + 1) : quote
  })()

  return (
    <div className="flex flex-col bg-[#F8FAFC] text-[#111827] tab:hidden">
      <NewsHero
        label={t('home.slides')}
        slideLabel={t.raw('home.slide')}
        more={t('common.more')}
        slides={heroNews.map((n, k) => ({
          href: `/yangiliklar/${n.slug}`,
          title: n.title,
          date: n.date,
          image: (
            <CmsImage
              media={n.cover}
              size="hero"
              dark
              priority={k === 0}
              className="h-full"
              sizes="100vw"
            />
          ),
        }))}
      />

      {/* Universitet yangiliklari: eng so'nggisi katta kartada, qolganlari ixcham qatorlarda */}
      {listNews.length > 0 && (
        <section data-stagger className="flex flex-col gap-5 px-4 pt-10 pb-2">
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col gap-2">
              <span
                data-reveal
                className="text-xs font-bold tracking-[.12em] text-accent uppercase"
              >
                {t('nav.news')}
              </span>
              <h2 className="m-0 max-w-[12ch] text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]">
                {t('home.mNewsTitle')}
              </h2>
            </div>
            <Link
              href="/yangiliklar"
              data-reveal
              className="press flex h-11 flex-none items-center gap-1.5 rounded-[10px] border border-[#EEF0F3] bg-white px-3.5 text-[13px] font-bold text-accent"
            >
              {t('common.all')}
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {listNews.map((n, i) =>
              i === 0 ? (
                <Link
                  key={n.slug}
                  data-reveal
                  href={`/yangiliklar/${n.slug}`}
                  className="press block overflow-hidden rounded-[18px] border border-[#EEF0F3] bg-white"
                >
                  <span className="relative block h-[220px] bg-[#3A0A12]">
                    <CmsImage media={n.cover} dark className="absolute inset-0" sizes="100vw" />
                    <span className="rounded-[4px] border border-white/35 bg-white/[.14] backdrop-blur-[8px] absolute top-3 left-3 px-2.5 py-[5px] text-xs font-bold text-white tabular-nums">
                      {n.date}
                    </span>
                  </span>
                  <span className="flex flex-col gap-2 px-4 pt-4 pb-[18px]">
                    <span className="text-[11px] font-extrabold tracking-[.08em] text-accent uppercase">
                      {n.categoryLabel}
                    </span>
                    <span className="line-clamp-3 text-lg leading-[1.3] font-extrabold tracking-[-0.01em]">
                      {n.title}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[13px] font-bold text-accent">
                      {t('common.more')}
                      <ArrowRight size={15} />
                    </span>
                  </span>
                </Link>
              ) : (
                <Link
                  key={n.slug}
                  data-reveal
                  href={`/yangiliklar/${n.slug}`}
                  className="press flex items-center gap-3.5 rounded-[14px] border border-[#EEF0F3] bg-white p-3"
                >
                  <span className="relative size-[88px] flex-none overflow-hidden rounded-[10px] bg-[#3A0A12]">
                    <CmsImage
                      media={n.cover}
                      size="thumb"
                      dark
                      className="absolute inset-0"
                      sizes="88px"
                    />
                  </span>
                  <span className="flex min-w-0 flex-col gap-1.5">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-[11px] font-extrabold tracking-[.08em] text-accent uppercase">
                        {n.categoryLabel}
                      </span>
                      <span className="size-[3px] flex-none rounded-full bg-[#D1D5DB]" />
                      <span className="flex-none text-xs font-semibold text-[#6B7280] tabular-nums">
                        {n.date}
                      </span>
                    </span>
                    <span className="line-clamp-2 text-sm leading-[1.35] font-bold">{n.title}</span>
                  </span>
                </Link>
              ),
            )}
          </div>
        </section>
      )}

      {/* Biz haqimizda: matn oq kartada, ikki raqam yonma-yon, ostida rasmlar karuseli */}
      {about && about.paragraphs.length > 0 && (
        <section data-stagger className="flex flex-col gap-5 px-4 pt-10 pb-2">
          <h2 className="m-0 text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]">
            {t('home.aboutTitle')}
          </h2>
          <div
            data-reveal
            className="flex flex-col gap-3.5 rounded-[18px] border border-[#EEF0F3] bg-white px-[18px] py-5"
          >
            {about.paragraphs.map((x, i) => (
              <p key={i} className="m-0 text-[15px] leading-[1.6] text-[#374151]">
                {x}
              </p>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {about.highlights.map((h, i) => (
              <div
                key={i}
                data-reveal
                className={`relative flex flex-col gap-2 overflow-hidden rounded-[18px] p-4 ${i === 0 ? 'bg-accent text-white' : 'border border-[#EEF0F3] bg-white'}`}
              >
                {i === 0 && (
                  <span className="absolute -top-8 -right-8 size-24 rounded-full bg-white/[.07]" />
                )}
                <span
                  className={`relative text-[30px] leading-none font-black tracking-[-0.02em] tabular-nums ${i === 0 ? '' : 'text-accent'}`}
                >
                  {h.value}
                </span>
                <span
                  className={`relative text-[13px] leading-snug ${i === 0 ? 'text-white/85' : 'text-[#4B5563]'}`}
                >
                  {h.label}
                </span>
              </div>
            ))}
          </div>
          {about.images.length > 0 && (
            <div data-reveal className="overflow-hidden rounded-[18px]">
              <ImageCarousel images={about.images} className="aspect-[4/3]" />
            </div>
          )}
          <Link
            data-reveal
            href="/universitet"
            className="press flex h-[50px] items-center justify-center gap-2 rounded-xl border-[1.5px] border-accent text-[15px] font-bold text-accent"
          >
            {t('common.more')}
            <ArrowRight size={15} />
          </Link>
        </section>
      )}

      {/* Universitet raqamlarda: birinchi raqam qizil kartada, qolganlari ro'yxatda */}
      {stats.length > 0 && (
        <section data-stagger className="flex flex-col gap-5 px-4 pt-10 pb-2">
          <div className="flex flex-col gap-2">
            <span data-reveal className="text-xs font-bold tracking-[.12em] text-accent uppercase">
              {t('home.mStatsEyebrow')}
            </span>
            <h2 className="m-0 max-w-[12ch] text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]">
              {t('home.stats')}
            </h2>
            <p className="m-0 mt-0.5 text-sm leading-normal text-[#6B7280]">
              {t('home.mStatsLead')}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <div
              data-reveal
              className="relative overflow-hidden rounded-[18px] bg-accent px-5 py-[22px] text-white"
            >
              <span className="absolute -top-10 -right-10 size-40 rounded-full bg-white/[.07]" />
              <span
                data-countup
                className="relative block text-[52px] leading-none font-black tracking-[-0.03em] whitespace-nowrap tabular-nums"
              >
                {stats[0].value}
              </span>
              <span className="relative mt-2.5 block text-sm leading-normal text-white/85">
                {stats[0].label}
              </span>
            </div>
            {stats.length > 1 && (
              <div
                data-reveal
                className="rounded-[18px] border border-[#EEF0F3] bg-white px-[18px]"
              >
                {stats.slice(1).map((s, i) => (
                  <div
                    key={s.id ?? i}
                    data-reveal
                    className="flex items-start gap-4 border-t border-[#EEF0F3] py-4 first:border-t-0"
                  >
                    <span
                      data-countup
                      className="w-[84px] flex-none text-[30px] leading-none font-black tracking-[-0.02em] whitespace-nowrap text-accent tabular-nums"
                    >
                      {s.value}
                    </span>
                    <span className="pt-0.5 text-[13px] leading-normal text-[#4B5563]">
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Ta'lim yo'nalishlari: raqamlangan ro'yxat, bosilgan qator ochiladi (bir vaqtda bittasi) */}
      {programs.length > 0 && (
        <section data-stagger className="flex flex-col gap-5 px-4 pt-10 pb-2">
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col gap-2">
              <span
                data-reveal
                className="text-xs font-bold tracking-[.12em] text-accent uppercase"
              >
                {t('nav.programs')}
              </span>
              <h2 className="m-0 max-w-[12ch] text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]">
                {t('home.programsTitle')}
              </h2>
            </div>
            <Link
              href="/talim"
              data-reveal
              className="press flex h-11 flex-none items-center gap-1.5 rounded-[10px] border border-[#EEF0F3] bg-white px-3.5 text-[13px] font-bold text-accent"
            >
              {t('common.all')}
              <ArrowRight size={15} />
            </Link>
          </div>
          <div
            data-reveal
            className="overflow-hidden rounded-[18px] border border-[#EEF0F3] bg-white"
          >
            {programs.map((p, k) => {
              const level = p.level === 'master' ? t('common.master') : t('common.bachelor')
              return (
                <details
                  key={p.slug}
                  data-reveal
                  name="programs-m"
                  className="acc-m group border-t border-[#EEF0F3] first:border-t-0"
                >
                  <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3.5 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
                    <span className="w-[26px] flex-none text-[15px] font-black text-accent tabular-nums">
                      {String(k + 1).padStart(2, '0')}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                      <span className="text-[11px] font-extrabold tracking-[.06em] text-[#9CA3AF] uppercase">
                        {p.degree ? `${p.degree} · ${level}` : level}
                      </span>
                      <span className="text-[15px] leading-[1.3] font-bold">{p.title}</span>
                    </span>
                    <span className="flex size-7 flex-none items-center justify-center rounded-lg bg-[#FDF0F2] text-accent transition-colors duration-200 group-open:bg-accent group-open:text-white">
                      <svg
                        aria-hidden="true"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        className="transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-open:rotate-45"
                      >
                        <path d="M6 12h12M12 6v12" />
                      </svg>
                    </span>
                  </summary>
                  <div className="flex flex-col gap-3 pr-4 pb-4 pl-14">
                    {p.summary && (
                      <p className="m-0 text-[13px] leading-[1.55] text-[#4B5563]">{p.summary}</p>
                    )}
                    <div className="flex gap-2">
                      <span className="flex-1 rounded-[10px] bg-[#F8FAFC] p-2.5 text-center">
                        <b className="block text-lg text-accent tabular-nums">{p.years ?? '—'}</b>
                        <span className="text-[10px] font-extrabold tracking-[.06em] text-[#6B7280] uppercase">
                          {t('home.mYears')}
                        </span>
                      </span>
                      {p.price && (
                        <span className="flex-[2] rounded-[10px] bg-[#F8FAFC] p-2.5 text-center">
                          <b className="block text-[13px] leading-[1.7] text-[#111827] tabular-nums">
                            {p.price}
                          </b>
                          <span className="text-[10px] font-extrabold tracking-[.06em] text-[#6B7280] uppercase">
                            {t('home.mTuition')}
                          </span>
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/talim/${p.slug}`}
                      className="press flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#111827] text-[13px] font-bold text-white"
                    >
                      {t('common.more')}
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </details>
              )
            })}
          </div>
        </section>
      )}

      {/* Rektor murojaati: butun kenglikdagi rasm, pastga qarab to'q qizilga o'tadi, ustida iqtibos */}
      {(quoteHead || rector) && (
        <section className="mt-10">
          <figure
            data-stagger
            className="relative m-0 flex min-h-[560px] flex-col justify-end overflow-hidden bg-[#5C0814] text-white"
          >
            {/* Fon rasm joyida turadi, siljimaydi */}
            {rector?.photo && (
              <div data-no-reveal className="absolute inset-0">
                <CmsImage
                  media={rector.photo}
                  size="hero"
                  dark
                  className="absolute inset-0 [&_img]:object-top"
                  sizes="100vw"
                />
              </div>
            )}
            <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(92,8,20,0)_25%,rgba(92,8,20,.78)_55%,#5C0814_88%)]" />
            <span className="rounded-[4px] border border-white/35 bg-white/[.14] backdrop-blur-[8px] absolute top-5 left-4 px-2.5 py-1.5 text-[11px] font-bold tracking-[.12em] uppercase">
              {t('home.mRectorEyebrow')}
            </span>
            <div className="relative flex flex-col gap-3.5 px-4 pt-40 pb-7">
              <svg
                aria-hidden="true"
                viewBox="0 0 34 26"
                data-reveal
                className="h-[23px] w-[30px] text-[#FBBF24]"
                fill="currentColor"
              >
                <path d="M0 26V15C0 6 5 1 13 0l1 4c-4 1-6 4-6 8h6v14H0zm20 0V15c0-9 5-14 13-15l1 4c-4 1-6 4-6 8h6v14H20z" />
              </svg>
              {quoteHead && (
                <blockquote
                  data-reveal
                  className="m-0 text-xl leading-[1.4] font-bold tracking-[-0.01em] text-pretty"
                >
                  {quoteHead}
                </blockquote>
              )}
              {rector && (
                <figcaption
                  data-reveal
                  className="flex flex-col gap-0.5 border-t border-white/20 pt-3.5"
                >
                  <span className="text-[15px] font-extrabold">{rector.name}</span>
                  <span className="text-[13px] text-white/75">{t('home.rectorRole')}</span>
                </figcaption>
              )}
            </div>
          </figure>
        </section>
      )}

      {/* Hamkorlar: ikki qatorli harakatlanuvchi lenta (qarama-qarshi tomonga) */}
      {partners.length > 0 && (
        <section data-stagger className="flex flex-col gap-5 pt-10 pb-2">
          <div className="flex items-end justify-between gap-3 px-4">
            <div className="flex flex-col gap-2">
              <span
                data-reveal
                className="text-xs font-bold tracking-[.12em] text-accent uppercase"
              >
                {t('home.mPartnersEyebrow')}
              </span>
              <h2 className="m-0 max-w-[12ch] text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]">
                {t('home.partnersTitle')}
              </h2>
            </div>
            <Link
              href="/xalqaro"
              data-reveal
              className="press flex h-11 flex-none items-center gap-1.5 rounded-[10px] border border-[#EEF0F3] bg-white px-3.5 text-[13px] font-bold text-accent"
            >
              {t('common.all')}
              <ArrowRight size={15} />
            </Link>
          </div>
          <div
            data-reveal
            className="marq-wrap flex flex-col gap-3 overflow-hidden mask-[linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
          >
            {[
              partners.slice(0, Math.ceil(partners.length / 2)),
              partners.slice(Math.ceil(partners.length / 2)),
            ]
              .filter((row) => row.length > 0)
              .map((row, r) => (
                <div key={r} className={`marq ${r ? 'marq-rev' : ''}`}>
                  {[0, 1].map((copy) => (
                    <ul
                      key={copy}
                      aria-hidden={copy === 1 || undefined}
                      className="m-0 flex list-none gap-3 p-0 pr-3"
                    >
                      {row.map((p) => {
                        const mark = partnerMark(p.name)
                        return (
                          <li
                            key={p.id}
                            className="flex h-[76px] flex-none items-center gap-3.5 rounded-[18px] border border-[#EEF0F3] bg-white pr-5 pl-2.5"
                          >
                            <span
                              className={`flex size-14 flex-none items-center justify-center rounded-[14px] bg-[#FDF0F2] font-black text-accent ${mark.length > 2 ? 'text-base' : 'text-xl'}`}
                            >
                              {mark}
                            </span>
                            <span className="text-[15px] font-bold whitespace-nowrap">
                              {partnerShort(p.name)}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  ))}
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Ko'p so'raladigan savollar va aloqa */}
      {faq.length > 0 && (
        <section id="faq-m" data-stagger className="flex flex-col gap-5 px-4 pt-10 pb-2">
          <div className="flex flex-col gap-2">
            <span data-reveal className="text-xs font-bold tracking-[.12em] text-accent uppercase">
              {t('home.mFaqEyebrow')}
            </span>
            <h2 className="m-0 max-w-[13ch] text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]">
              {t('admission.faq')}
            </h2>
          </div>
          <div className="flex flex-col gap-2">
            {faq.map((f) => (
              <details
                key={f.id}
                data-reveal
                name="faq-m"
                className="acc-m group rounded-2xl border border-[#EEF0F3] bg-white transition-[border-color,box-shadow] duration-200 open:border-[#F6CDD4] open:shadow-[0_8px_24px_rgba(179,19,43,.08)]"
              >
                <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-3.5 pr-3.5 pl-[18px] [&::-webkit-details-marker]:hidden">
                  <span className="flex-1 text-[15px] leading-[1.35] font-bold">{f.question}</span>
                  <span className="flex size-8 flex-none items-center justify-center rounded-full bg-[#F3F4F6] text-[#111827] transition-[background-color,color,transform] duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-open:rotate-180 group-open:bg-accent group-open:text-white">
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </summary>
                <p className="m-0 mr-[18px] mb-[18px] ml-[18px] border-l-[3px] border-accent pl-3 text-sm leading-[1.6] whitespace-pre-line text-[#4B5563]">
                  {f.answer}
                </p>
              </details>
            ))}
          </div>
          <div data-reveal className="flex flex-col gap-3 rounded-2xl bg-accent p-5 text-white">
            <span className="text-lg font-extrabold">{t('home.faqAskTitle')}</span>
            <span className="text-sm leading-normal text-white/85">{t('home.faqAskText')}</span>
            {phone && (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                className="press flex h-12 items-center justify-center gap-2 rounded-[10px] bg-white text-[15px] font-extrabold text-accent"
              >
                <PhoneIcon size={18} />
                {phone}
              </a>
            )}
            <Link
              href="/qabul#ariza"
              className="press flex h-12 items-center justify-center rounded-[10px] border-[1.6px] border-white/70 text-[15px] font-bold"
            >
              {t('home.applyNow')}
            </Link>
          </div>
        </section>
      )}

      {/* Foydali havolalar */}
      {links.length > 0 && (
        <section className="px-4 pt-10 pb-8">
          <Stepper
            dots
            prevLabel={prev}
            nextLabel={next}
            head={
              <h2 className="m-0 max-w-[13ch] text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]">
                {t('home.usefulLinks')}
              </h2>
            }
            items={links.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="press flex items-center gap-3.5 rounded-[18px] border border-[#EEF0F3] bg-white p-4"
              >
                {l.logo ? (
                  <span className="flex size-14 flex-none items-center justify-center overflow-hidden rounded-full border border-[#EEF0F3] bg-white p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={l.logo} alt="" className="max-h-full max-w-full object-contain" />
                  </span>
                ) : (
                  <span className="flex size-14 flex-none items-center justify-center rounded-full bg-[#F3F4F6] text-accent">
                    <GlobeIcon size={24} />
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                  <span className="text-[15px] leading-[1.35] font-bold">{l.label}</span>
                  <span className="truncate text-[13px] text-[#6B7280]">
                    {l.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                  </span>
                </span>
              </a>
            ))}
          />
        </section>
      )}
    </div>
  )
}
