import type { ReactNode } from 'react'

import type { NewsItem } from '@/components/cards'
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
const SECTION = 'flex flex-col gap-5 px-4 pt-10'
const BOX = 'rounded-[18px] border border-[#EEF0F3] bg-white'

function Head({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="flex flex-col gap-2">
        {eyebrow && (
          <span data-reveal className={EYEBROW}>
            {eyebrow}
          </span>
        )}
        <h2 data-reveal className={H2}>
          {title}
        </h2>
      </div>
      {right}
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

/** Chipta ko'rinishidagi tadbirlar: chapda qizil sana bo'lagi (punktir bilan), o'ngda turi va nomi */
function Tickets({ items }: { items: MobileEvent[] }) {
  return (
    <div className="flex flex-col gap-2.5">
      {items.map((e) => {
        const body = (
          <>
            <span className="relative flex w-[84px] flex-none flex-col items-center justify-center gap-0.5 bg-accent py-3.5 text-white">
              <span className="text-[30px] leading-none font-black tabular-nums">
                {e.day ?? '—'}
              </span>
              {e.month && (
                <span className="text-xs font-extrabold tracking-[.1em] uppercase">
                  {e.month.replace('.', '')}
                </span>
              )}
              {e.year && (
                <span className="text-xs font-semibold text-white/75 tabular-nums">{e.year}</span>
              )}
              <span
                aria-hidden="true"
                className="absolute inset-y-2 -right-px border-r-2 border-dashed border-white/55"
              />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1.5 p-4">
              {e.kind && (
                <span className="text-[11px] font-extrabold tracking-[.1em] text-accent uppercase">
                  {e.kind}
                </span>
              )}
              <span className="text-sm leading-[1.45] font-bold">{e.title}</span>
            </span>
          </>
        )
        const row = `flex overflow-hidden ${BOX}`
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
  const cover = news.find((n) => mediaUrl(n.cover))?.cover

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      {/* Banner: ilm-fan yangiligi rasmi, ustida qizil gradient; raqamlar shu yerda shaffof kataklarda */}
      <section className="relative flex min-h-[560px] flex-col justify-end overflow-hidden bg-[linear-gradient(160deg,#5C0814_0%,#7E0D1F_55%,#B3132B_100%)] text-white">
        {cover && (
          <div data-no-reveal className="absolute inset-0">
            <CmsImage media={cover} dark className="absolute inset-0" sizes="100vw" priority />
          </div>
        )}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(92,8,20,.15)_0%,rgba(126,13,31,.75)_45%,#7E0D1F_72%,#B3132B_100%)]"
        />
        <div className="relative flex flex-col gap-3.5 px-4 pb-6">
          <nav
            data-reveal
            aria-label={t('common.home')}
            className="flex items-center gap-1.5 text-xs font-semibold text-white/70"
          >
            <Link href="/">{t('common.home')}</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">{t('nav.science')}</span>
          </nav>
          <h1 className="m-0 text-[38px] leading-[1.03] font-black tracking-[-0.035em]">
            {title.map((p, i) => (
              <span key={i} data-reveal className="block">
                {p}
              </span>
            ))}
          </h1>
          {intro && (
            <p data-reveal className="m-0 text-[15px] leading-[1.6] text-white/80 text-pretty">
              {intro}
            </p>
          )}
          {stats.length > 0 && (
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {stats.map((f, i) => (
                <div
                  key={f.id ?? i}
                  data-reveal
                  className="flex flex-col gap-1.5 rounded-[14px] border border-white/[.14] bg-white/[.08] px-2.5 py-3 backdrop-blur-[8px]"
                >
                  <span
                    data-countup
                    className="text-[28px] leading-none font-black tracking-[-0.03em] tabular-nums"
                  >
                    {f.value}
                  </span>
                  <span className="line-clamp-3 text-[11px] leading-[1.35] text-white/75">
                    {f.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Markazlar: oq karta, qizil belgi va orqasida yengil qizil nur */}
      {centers.length > 0 && (
        <section className={SECTION}>
          <Head
            eyebrow={t('science.mCenters', { count: centers.length })}
            title={t('science.centers')}
          />
          <div className="flex flex-col gap-2.5">
            {centers.map((c, i) => (
              <div
                key={c.id}
                data-reveal
                className={`relative flex gap-3.5 overflow-hidden px-[18px] py-5 ${BOX}`}
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-[30px] -left-[30px] size-[120px] rounded-full bg-[radial-gradient(circle,rgba(179,19,43,.14),transparent_70%)]"
                />
                {mediaUrl(c.photo) ? (
                  <CmsImage
                    media={c.photo}
                    label={c.title}
                    className="relative size-[46px] flex-none rounded-xl"
                    sizes="46px"
                  />
                ) : (
                  <span className="relative flex size-[46px] flex-none items-center justify-center rounded-xl bg-accent text-white shadow-[0_8px_20px_rgba(179,19,43,.25)]">
                    {ICONS[i % ICONS.length]}
                  </span>
                )}
                <span className="relative flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="flex items-baseline justify-between gap-2">
                    <h3 className="m-0 text-[17px] font-extrabold">{c.title}</h3>
                    <span
                      aria-hidden="true"
                      className="text-xs font-extrabold text-[#D1D5DB] tabular-nums"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </span>
                  {c.description && (
                    <p className="m-0 text-[13px] leading-[1.55] text-[#4B5563]">{c.description}</p>
                  )}
                  {c.head && (
                    <p className="m-0 text-[13px]">
                      <span className="font-bold">{t('science.head')}</span> {c.head}
                    </p>
                  )}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Yangiliklar: yonga suriladigan kartalar */}
      {news.length > 0 && (
        <section className="flex flex-col gap-5 pt-10">
          <div className="px-4">
            <Head
              eyebrow={news[0].categoryLabel}
              title={t('science.newsTitle')}
              right={
                <Link
                  href="/yangiliklar?turkum=ilm-fan"
                  data-reveal
                  aria-label={t('science.allNews')}
                  className="press flex h-11 flex-none items-center gap-1.5 rounded-[10px] border border-[#EEF0F3] bg-white px-3.5 text-[13px] font-bold text-accent"
                >
                  {t('common.all')}
                  <ArrowRight size={15} />
                </Link>
              }
            />
          </div>
          <div
            data-reveal
            className="flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {news.map((n) => (
              <Link
                key={n.slug}
                href={`/yangiliklar/${n.slug}`}
                className={`press flex w-[260px] flex-none snap-start flex-col overflow-hidden ${BOX}`}
              >
                <span className="relative block h-40 bg-[#3A0A12]">
                  <CmsImage media={n.cover} dark className="absolute inset-0" sizes="260px" />
                  <span className="absolute top-2.5 left-2.5 rounded-[4px] bg-[#111827]/60 px-[9px] py-1 text-[11px] font-bold text-white tabular-nums backdrop-blur-[6px]">
                    {n.date}
                  </span>
                </span>
                <span className="flex flex-col gap-2 p-3.5">
                  <span className="line-clamp-3 text-[15px] leading-[1.35] font-extrabold">
                    {n.title}
                  </span>
                  {n.readTime && <span className="text-xs text-[#6B7280]">{n.readTime}</span>}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Tadbirlar: chipta ko'rinishida */}
      {upcoming.length > 0 && (
        <section className={SECTION}>
          <Head
            eyebrow={t('science.mEvents', { count: upcoming.length })}
            title={t('science.events')}
          />
          <Tickets items={upcoming} />
        </section>
      )}
      {past.length > 0 && (
        <section className={SECTION}>
          <Head
            eyebrow={t('science.mEvents', { count: past.length })}
            title={t('science.pastEvents')}
          />
          <Tickets items={past} />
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
          <Head title={t('science.grants')} />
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
          className="flex flex-col gap-3.5 rounded-[20px] bg-accent px-5 py-[22px] text-white"
        >
          <span className="text-xl leading-[1.25] font-extrabold tracking-[-0.01em]">
            {t('about.ctaTitle')}
          </span>
          <span className="text-sm leading-[1.55] text-white/85">{t('about.ctaText')}</span>
          <Link
            href="/qabul#ariza"
            className="press flex h-[50px] items-center justify-center gap-2 rounded-xl bg-white text-[15px] font-extrabold text-accent"
          >
            {t('about.applyTitle')}
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  )
}
