import type { ReactNode } from 'react'

import type { NewsItem } from '@/components/cards'
import { SectionNav } from '@/components/client/SectionNav'
import { CmsImage, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { mediaUrl } from '@/lib/media'
import type { Media } from '@/payload-types'

import { ArrowRight } from './icons'

type T = ((key: string, values?: Record<string, string | number>) => string) & {
  raw: (key: string) => string | string[]
}

export type MobileEvent = {
  id: string | number
  title: string
  kind?: string | null
  day?: string
  month?: string
  year?: string
  href?: string | null
}

export type MobileScienceProps = {
  t: T
  intro?: string | null
  stats: { id?: string | null; value: string; label?: string | null }[]
  centers: {
    id: string | number
    title: string
    description?: string | null
    head?: string | null
    photo?: number | Media | null
  }[]
  news: NewsItem[]
  upcoming: MobileEvent[]
  past: MobileEvent[]
  journal?: { name: string; text?: string | null; latest?: string | null; submit?: string | null }
  grants: {
    id: string | number
    title: string
    funder?: string | null
    period?: string | null
    done: boolean
  }[]
}

const EYEBROW = 'text-xs font-bold tracking-[.12em] text-accent uppercase'
const H2 = 'm-0 text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]'
const SECTION = 'flex scroll-mt-[136px] flex-col gap-5 px-4 pt-10'
const BOX = 'rounded-[18px] border border-[#EEF0F3] bg-white'

function Head({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span data-reveal className={EYEBROW}>
        {eyebrow}
      </span>
      <h2 data-reveal className={H2}>
        {title}
      </h2>
      {lead && <p className="m-0 mt-0.5 text-sm leading-normal text-[#6B7280]">{lead}</p>}
    </div>
  )
}

// Markaz belgilari (bezak): protsessor, qalqon, raketa — tartib bo'yicha almashadi
const ICONS: ReactNode[] = [
  <svg
    key="ai"
    aria-hidden="true"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="6" y="6" width="12" height="12" rx="2" />
    <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M10 10h4v4h-4z" />
  </svg>,
  <svg
    key="shield"
    aria-hidden="true"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
    <path d="m9 12 2 2 4-4" />
  </svg>,
  <svg
    key="rocket"
    aria-hidden="true"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2" />
    <path d="M9 15 6 12c1-4 5-9 13-9 0 8-5 12-9 13z" />
    <circle cx="14.5" cy="9.5" r="1.5" />
  </svg>,
]

function EventList({ items }: { items: MobileEvent[] }) {
  return (
    <div data-reveal className={`px-4 ${BOX}`}>
      {items.map((e) => {
        const body = (
          <>
            <span className="flex w-[60px] flex-none flex-col items-center justify-center rounded-[14px] border-[1.5px] border-[#F6CDD4] bg-[#FDF0F2] py-2 text-accent">
              <span className="text-2xl leading-none font-black tabular-nums">{e.day ?? '—'}</span>
              {e.month && (
                <span className="mt-[3px] text-[11px] font-extrabold tracking-[.08em] uppercase">
                  {e.month.replace('.', '')}
                </span>
              )}
              {e.year && (
                <span className="mt-0.5 text-[11px] font-semibold text-[#9B2C3E] tabular-nums">
                  {e.year}
                </span>
              )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              {e.kind && (
                <span className="text-[11px] font-extrabold tracking-[.1em] text-accent uppercase">
                  {e.kind}
                </span>
              )}
              <span className="text-sm leading-[1.45] font-bold">{e.title}</span>
            </span>
          </>
        )
        const row = 'flex gap-3.5 border-t border-[#EEF0F3] py-4 first:border-t-0'
        return e.href ? (
          <SmartLink key={e.id} href={e.href} data-reveal className={`press ${row}`}>
            {body}
          </SmartLink>
        ) : (
          <div key={e.id} data-reveal className={row}>
            {body}
          </div>
        )
      })}
    </div>
  )
}

/** Telefondagi "Ilm-fan" sahifasi (≤720px). Planshet va kompyuterda ko'rsatilmaydi. */
export function MobileScience({
  t,
  intro,
  stats,
  centers,
  news,
  upcoming,
  past,
  journal,
  grants,
}: MobileScienceProps) {
  const title = t.raw('titles.science') as string[]
  const events = upcoming.length + past.length
  const nav = [
    stats.length > 0 && { id: 'm-raqamlar', label: t('science.mNav.numbers') },
    centers.length > 0 && { id: 'm-markazlar', label: t('science.mNav.centers') },
    news.length > 0 && { id: 'm-yangiliklar', label: t('science.mNav.news') },
    events > 0 && { id: 'm-tadbirlar', label: t('science.mNav.events') },
  ].filter((x): x is { id: string; label: string } => !!x)
  const [first, ...rest] = news

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      {/* Banner: Ta'lim sahifasidagidek qizil gradient, burchakda xira atom belgisi */}
      <section className="relative flex flex-col gap-3.5 overflow-hidden bg-[linear-gradient(160deg,#5C0814_0%,#7E0D1F_55%,#B3132B_100%)] px-4 pt-9 pb-7 text-white">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="230"
          height="230"
          fill="none"
          stroke="rgba(255,255,255,.07)"
          strokeWidth="1.2"
          className="absolute -top-[50px] -right-[60px]"
        >
          <ellipse cx="12" cy="12" rx="10" ry="4" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
          <circle cx="12" cy="12" r="1.6" fill="rgba(255,255,255,.07)" />
        </svg>
        <nav
          data-reveal
          aria-label={t('common.home')}
          className="relative flex items-center gap-1.5 text-xs font-semibold text-white/75"
        >
          <Link href="/">{t('common.home')}</Link>
          <span aria-hidden="true">/</span>
          <span className="text-white">{t('nav.science')}</span>
        </nav>
        <h1 className="relative m-0 text-4xl leading-[1.05] font-black tracking-[-0.03em]">
          {title.map((p, i) => (
            <span key={i} data-reveal className="block">
              {p}
            </span>
          ))}
        </h1>
        {intro && (
          <p
            data-reveal
            className="relative m-0 text-[15px] leading-[1.6] text-white/[.82] text-pretty"
          >
            {intro}
          </p>
        )}
      </section>

      {nav.length > 1 && <SectionNav items={nav} label={t('about.mNavLabel')} />}

      {/* Raqamlar: qizil gradientli karta, shaffof kataklar (toq sonli bo'lsa oxirgisi ikki ustun) */}
      {stats.length > 0 && (
        <section id="m-raqamlar" className="scroll-mt-[136px] px-4 pt-10">
          <div className="flex flex-col gap-[18px] rounded-[20px] bg-[linear-gradient(140deg,#7E0D1F_0%,#B3132B_60%,#C8243D_100%)] px-[18px] pt-6 pb-[18px] text-white">
            <div className="flex flex-col gap-2">
              <span
                data-reveal
                className="text-xs font-bold tracking-[.12em] text-[#FFC9D1] uppercase"
              >
                {t('home.mStatsEyebrow')}
              </span>
              <h2 data-reveal className={H2}>
                {t('science.inNumbers')}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {stats.map((f, i) => (
                <div
                  key={f.id ?? i}
                  data-reveal
                  className="flex flex-col gap-1.5 rounded-[14px] border border-white/[.16] bg-white/10 p-4 last:odd:col-span-2 last:odd:flex-row last:odd:items-center last:odd:gap-3.5"
                >
                  <span
                    data-countup
                    className={`leading-none font-black tracking-[-0.03em] whitespace-nowrap tabular-nums ${i === 0 ? 'text-[34px]' : 'text-[30px]'}`}
                  >
                    {f.value}
                  </span>
                  <span className="text-[13px] leading-[1.35] text-white/80">{f.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Markazlar: belgi (yoki rasm), burchakda xira tartib raqami, nom, tavsif, rahbar */}
      {centers.length > 0 && (
        <section id="m-markazlar" className={SECTION}>
          <Head
            eyebrow={t('science.mCenters', { count: centers.length })}
            title={t('science.centers')}
          />
          <div className="flex flex-col gap-2.5">
            {centers.map((c, i) => (
              <div
                key={c.id}
                data-reveal
                className={`relative flex flex-col gap-3 overflow-hidden px-[18px] py-5 ${BOX}`}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-3.5 right-4 text-[40px] leading-none font-black text-accent/[.12] tabular-nums"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                {mediaUrl(c.photo) ? (
                  <CmsImage
                    media={c.photo}
                    label={c.title}
                    className="h-40 rounded-xl"
                    sizes="100vw"
                  />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-[14px] bg-[#FDF0F2] text-accent">
                    {ICONS[i % ICONS.length]}
                  </span>
                )}
                <span className="flex flex-col gap-1.5">
                  <h3 className="m-0 text-lg font-extrabold tracking-[-0.01em]">{c.title}</h3>
                  {c.description && (
                    <p className="m-0 text-sm leading-[1.6] text-[#4B5563]">{c.description}</p>
                  )}
                  {c.head && (
                    <p className="m-0 text-sm">
                      <span className="font-bold">{t('science.head')}</span> {c.head}
                    </p>
                  )}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Yangiliklar: birinchisi katta kartada, qolganlari ixcham qatorlarda */}
      {first && (
        <section id="m-yangiliklar" className={SECTION}>
          <Head
            eyebrow={first.categoryLabel}
            title={t('science.newsTitle')}
            lead={t('science.newsLead')}
          />
          <Link
            href={`/yangiliklar/${first.slug}`}
            data-reveal
            className={`press block overflow-hidden ${BOX}`}
          >
            <span className="relative block h-[210px] bg-[#3A0A12]">
              <CmsImage media={first.cover} dark className="absolute inset-0" sizes="100vw" />
              <span className="absolute top-3 left-3 rounded-[4px] border border-white/35 bg-white/[.14] px-2.5 py-[5px] text-xs font-bold text-white tabular-nums backdrop-blur-[8px]">
                {first.date}
              </span>
            </span>
            <span className="flex flex-col gap-2 px-[18px] pt-4 pb-[18px]">
              <span className="text-[11px] font-extrabold tracking-[.1em] text-accent uppercase">
                {first.categoryLabel}
              </span>
              <span className="text-lg leading-[1.3] font-extrabold tracking-[-0.01em]">
                {first.title}
              </span>
              {first.readTime && <span className="text-xs text-[#6B7280]">{first.readTime}</span>}
            </span>
          </Link>
          {rest.length > 0 && (
            <div className="-mt-2 flex flex-col gap-2.5">
              {rest.map((n) => (
                <Link
                  key={n.slug}
                  href={`/yangiliklar/${n.slug}`}
                  data-reveal
                  className={`press flex items-center gap-3 p-3 ${BOX}`}
                >
                  <CmsImage
                    media={n.cover}
                    className="h-[72px] w-24 flex-none rounded-xl bg-[#F3F4F6]"
                    sizes="96px"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="line-clamp-3 text-sm leading-[1.35] font-bold">{n.title}</span>
                    <span className="text-xs text-[#6B7280] tabular-nums">
                      {[n.date, n.readTime].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}
          <Link
            href="/yangiliklar?turkum=ilm-fan"
            data-reveal
            className="press flex h-[50px] items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#E5E7EB] bg-white text-sm font-extrabold text-accent"
          >
            {t('science.allNews')}
            <ArrowRight size={15} />
          </Link>
        </section>
      )}

      {/* Tadbirlar: sana pushti kvadratda (kun, oy, yil), turi va nomi */}
      {events > 0 && (
        <section id="m-tadbirlar" className={SECTION}>
          {upcoming.length > 0 && (
            <>
              <Head
                eyebrow={t('science.mEvents', { count: upcoming.length })}
                title={t('science.events')}
              />
              <EventList items={upcoming} />
            </>
          )}
          {past.length > 0 && (
            <>
              <div className={upcoming.length > 0 ? 'pt-5' : ''}>
                <Head
                  eyebrow={t('science.mEvents', { count: past.length })}
                  title={t('science.pastEvents')}
                />
              </div>
              <EventList items={past} />
            </>
          )}
        </section>
      )}

      {/* Ilmiy jurnal (CMS'da to'ldirilgan bo'lsa) */}
      {journal && (
        <section className="px-4 pt-10">
          <div
            data-reveal
            className="flex flex-col gap-3.5 rounded-[20px] bg-[linear-gradient(140deg,#7E0D1F_0%,#B3132B_60%,#C8243D_100%)] px-5 py-[22px] text-white"
          >
            <span className="text-xs font-bold tracking-[.12em] text-[#FFC9D1]">
              {t('science.journal')}
            </span>
            <span className="text-xl leading-[1.25] font-extrabold">{journal.name}</span>
            {journal.text && (
              <span className="text-sm leading-[1.55] text-white/85">{journal.text}</span>
            )}
            {(journal.latest || journal.submit) && (
              <div className="flex flex-col gap-2">
                {journal.latest && (
                  <SmartLink
                    href={journal.latest}
                    className="press flex h-12 items-center justify-center rounded-xl bg-white text-sm font-extrabold text-accent"
                  >
                    {t('science.latestIssue')}
                  </SmartLink>
                )}
                {journal.submit && (
                  <SmartLink
                    href={journal.submit}
                    className="press flex h-12 items-center justify-center rounded-xl border-[1.5px] border-white/60 text-sm font-extrabold"
                  >
                    {t('science.submit')}
                  </SmartLink>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Grantlar (CMS'da to'ldirilgan bo'lsa): jadval o'rniga qatorlar */}
      {grants.length > 0 && (
        <section className={SECTION}>
          <div className="flex flex-col gap-2">
            <h2 data-reveal className={H2}>
              {t('science.grants')}
            </h2>
          </div>
          <div data-reveal className={`px-4 ${BOX}`}>
            {grants.map((g) => (
              <div
                key={g.id}
                data-reveal
                className="flex flex-col gap-1.5 border-t border-[#EEF0F3] py-3.5 first:border-t-0"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="text-sm leading-[1.35] font-bold">{g.title}</span>
                  <span
                    className={`flex-none rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${g.done ? 'bg-[#F3F4F6] text-[#6B7280]' : 'bg-accent text-white'}`}
                  >
                    {g.done ? t('science.done') : t('science.active')}
                  </span>
                </span>
                {(g.funder || g.period) && (
                  <span className="text-xs text-[#6B7280]">
                    {[g.funder, g.period].filter(Boolean).join(' · ')}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Oxirida: to'q karta va ariza tugmasi */}
      <section className="px-4 pt-10">
        <div
          data-reveal
          className="flex flex-col gap-3.5 rounded-[20px] bg-[#111827] px-5 py-[22px] text-white"
        >
          <span className="text-xl leading-[1.25] font-extrabold tracking-[-0.01em]">
            {t('about.ctaTitle')}
          </span>
          <span className="text-sm leading-[1.55] text-white/75">{t('about.ctaText')}</span>
          <Link
            href="/qabul#ariza"
            className="press flex h-[50px] items-center justify-center gap-2 rounded-xl bg-accent text-[15px] font-extrabold"
          >
            {t('about.applyTitle')}
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  )
}
