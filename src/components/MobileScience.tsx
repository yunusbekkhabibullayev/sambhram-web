import Image from 'next/image'

import roundLogo from '@/assets/sambhram-round.webp'
import type { NewsItem } from '@/components/cards'
import { CmsImage, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { telHref } from '@/lib/format'
import type { Media } from '@/payload-types'

import { Bulb3D, Chip3D, Rocket3D, Shield3D } from './Icons3D'
import { ChevronRight } from './icons'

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
  phone?: string | null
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

/** Vazmin oq karta: ingichka kulrang chegara, soyasiz (Universitet sahifasidagi kabi) */
const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'
const SECTION = 'flex flex-col gap-3.5 px-4 pt-8'
/** Qizil karta, burchagida yumaloq shakl */
const RED_CARD = 'relative overflow-hidden rounded-[18px] bg-accent px-5 py-[22px] text-white'
const RED_SHAPE = 'absolute -top-10 -right-10 size-40 rounded-full bg-white/[.07]'
const SHADOW_RED = 'drop-shadow-[0_8px_10px_rgba(70,0,12,.35)]'

/** Markazlar uchun 3D belgilar tartib bo'yicha (ko'p bo'lsa takrorlanadi) */
const CENTER_ICONS = [Chip3D, Shield3D, Rocket3D]

/** Bo'lim sarlavhasi: oq yorliq, katta harflar, ostida qizil chiziq */
function TabHead({ children }: { children: React.ReactNode }) {
  return (
    <div data-reveal className="flex items-end border-b-2 border-accent">
      <h2 className="m-0 rounded-t-xl bg-white px-3.5 py-2.5 text-lg leading-[1.2] font-black tracking-[.04em] text-[#111827] uppercase">
        {children}
      </h2>
    </div>
  )
}

/** Tadbirlar: pushti katakda kun, oy va yil, yonida turi va nomi */
function Events({ items }: { items: MobileEvent[] }) {
  return (
    <div className="flex flex-col gap-2.5">
      {items.map((e) => {
        const body = (
          <>
            <span className="flex w-16 flex-none flex-col items-center justify-center gap-0.5 rounded-[14px] bg-[#FDF0F2] py-2.5 text-accent">
              <b className="text-[26px] leading-none font-extrabold tabular-nums">{e.day ?? '—'}</b>
              {e.month && (
                <span className="text-[13px] font-bold tracking-[.06em] uppercase">
                  {e.month.replace('.', '')}
                </span>
              )}
              {e.year && <span className="text-xs text-[#6B7280] tabular-nums">{e.year}</span>}
            </span>
            <span className="flex min-w-0 flex-col gap-1.5">
              {e.kind && (
                <span className="text-xs font-bold tracking-[.06em] text-accent uppercase">
                  {e.kind}
                </span>
              )}
              <span className="text-base leading-[1.4] font-semibold">{e.title}</span>
            </span>
          </>
        )
        const row = `flex gap-3.5 p-3.5 ${CARD}`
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

/**
 * Telefondagi "Ilm-fan" sahifasi (≤720px), Universitet sahifasi uslubida: oq kartalar, bo'lim sarlavhalari
 * oq yorliqda; birinchi raqam va markazlar qizil kartalarda 3D belgilar bilan. Har bir karta va qator
 * alohida `data-reveal` bilan: ekranga kirganda ketma-ket chiqadi. Planshet va kompyuterda ko'rsatilmaydi.
 */
export function MobileScience({
  t,
  intro,
  phone,
  stats,
  centers,
  news,
  upcoming,
  past,
  journal,
  grants,
}: MobileScienceProps) {
  const title = (t.raw('titles.science') as string[]).join('')
  const [bigStat, ...restStats] = stats
  const [firstNews, ...restNews] = news

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      {/* Yo'l qatori */}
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
          <span className="text-[#6B7280]">{t('nav.science')}</span>
        </nav>
      </div>

      {/* Bosh karta: logotip, sarlavha, qisqa izoh */}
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
              {t('nav.science')}
            </span>
          </div>
          <div
            role="heading"
            aria-level={1}
            data-reveal
            className="m-0 text-[27px] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
          >
            {title}
          </div>
          {intro && (
            <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
              {intro}
            </p>
          )}
        </div>
      </section>

      {/* Raqamlar: birinchisi qizil katta karta, qolganlari oq kartalar; burchakda pushti shakl */}
      {bigStat && (
        <section className={SECTION}>
          <TabHead>{t('science.inNumbers')}</TabHead>
          <div className="grid grid-cols-2 gap-2.5">
            <div data-reveal className={`col-span-2 ${RED_CARD}`}>
              <span aria-hidden="true" className={RED_SHAPE} />
              <span className={`absolute top-4 right-[18px] flex ${SHADOW_RED}`}>
                <Bulb3D />
              </span>
              <span
                data-countup
                className="relative block text-5xl leading-none font-black tracking-[-0.03em] whitespace-nowrap tabular-nums"
              >
                {bigStat.value}
              </span>
              {bigStat.label && (
                <span className="relative mt-2.5 block pr-[70px] text-base leading-[1.45] text-white/[.88]">
                  {bigStat.label}
                </span>
              )}
            </div>
            {restStats.map((f, i) => (
              <div
                key={f.id ?? i}
                data-reveal
                className="relative flex flex-col overflow-hidden rounded-[18px] border border-[#E9EBEF] bg-white px-4 pt-[60px] pb-[18px] last:even:col-span-2"
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-[34px] -right-[34px] size-[110px] rounded-full bg-[#FDF0F2]"
                />
                <span
                  data-countup
                  className="relative text-[34px] leading-none font-extrabold tracking-[-0.02em] whitespace-nowrap tabular-nums"
                >
                  {f.value}
                </span>
                {f.label && (
                  <span className="relative mt-1.5 text-[15px] leading-[1.35] text-[#6B7280]">
                    {f.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Markazlar: qizil kartalar, har birida 3D belgi */}
      {centers.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('science.centers')}</TabHead>
          <div className="flex flex-col gap-3">
            {centers.map((c, i) => {
              const Icon = CENTER_ICONS[i % CENTER_ICONS.length]
              return (
                <div key={c.id} data-reveal className={RED_CARD}>
                  <span aria-hidden="true" className={RED_SHAPE} />
                  <span className={`absolute top-3.5 right-4 flex ${SHADOW_RED}`}>
                    <Icon />
                  </span>
                  <span className="relative flex flex-col gap-2">
                    <span
                      aria-hidden="true"
                      className="text-[13px] font-bold tracking-[.08em] text-white/70 tabular-nums"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="m-0 pr-[84px] text-[22px] leading-[1.2] font-extrabold tracking-[-0.02em]">
                      {c.title}
                    </h3>
                    {c.description && (
                      <p className="m-0 pr-14 text-[15px] leading-[1.55] text-white/[.88]">
                        {c.description}
                      </p>
                    )}
                    {c.head && (
                      <p className="m-0 text-[15px] text-white/[.88]">
                        <span className="font-bold text-white">{t('science.head')}</span> {c.head}
                      </p>
                    )}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Yangiliklar: birinchisi rasmli katta karta, qolganlari ixcham qatorlar */}
      {firstNews && (
        <section className={SECTION}>
          <TabHead>{t('science.newsTitle')}</TabHead>
          <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
            {t('science.newsLead')}
          </p>
          <div className="flex flex-col gap-2.5">
            <Link
              href={`/yangiliklar/${firstNews.slug}`}
              data-reveal
              className={`press flex flex-col overflow-hidden ${CARD}`}
            >
              <CmsImage
                media={firstNews.cover}
                label={firstNews.title}
                className="aspect-[16/10] bg-[#F3F4F6]"
                sizes="100vw"
              />
              <span className="flex flex-col gap-2 p-4">
                <span className="self-start rounded-full bg-[#FDF0F2] px-[9px] py-1 text-xs font-bold tracking-[.06em] text-accent uppercase">
                  {firstNews.categoryLabel}
                </span>
                <span className="text-lg leading-[1.35] font-bold">{firstNews.title}</span>
                <span className="text-[13px] text-[#6B7280] tabular-nums">
                  {[firstNews.date, firstNews.readTime].filter(Boolean).join(' · ')}
                </span>
              </span>
            </Link>
            {restNews.map((n) => (
              <Link
                key={n.slug}
                href={`/yangiliklar/${n.slug}`}
                data-reveal
                className={`press flex items-center gap-3.5 p-3 ${CARD}`}
              >
                <CmsImage
                  media={n.cover}
                  label={n.title}
                  className="h-[84px] w-[104px] flex-none rounded-xl bg-[#F3F4F6]"
                  sizes="104px"
                />
                <span className="flex min-w-0 flex-col gap-1.5">
                  <span className="line-clamp-3 text-base leading-[1.35] font-bold">{n.title}</span>
                  <span className="text-[13px] text-[#6B7280] tabular-nums">
                    {[n.date, n.readTime].filter(Boolean).join(' · ')}
                  </span>
                </span>
              </Link>
            ))}
            <Link
              href="/yangiliklar?turkum=ilm-fan"
              data-reveal
              className="press flex h-[50px] items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-accent text-[15px] font-semibold text-accent"
            >
              {t('science.allNews')}
              <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* Tadbirlar */}
      {upcoming.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('science.events')}</TabHead>
          <Events items={upcoming} />
        </section>
      )}
      {past.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('science.pastEvents')}</TabHead>
          <Events items={past} />
        </section>
      )}

      {/* Ilmiy jurnal (CMS'da to'ldirilgan bo'lsa) */}
      {journal && (
        <section className={SECTION}>
          <TabHead>{t('science.journal')}</TabHead>
          <div data-reveal className={`flex flex-col gap-2.5 p-[18px] ${CARD}`}>
            <span className="text-lg leading-[1.3] font-bold">{journal.name}</span>
            {journal.text && (
              <span className="text-base leading-[1.55] text-[#374151] text-justify hyphens-auto">
                {journal.text}
              </span>
            )}
            {journal.latest && (
              <SmartLink
                href={journal.latest}
                className="press mt-1 flex h-[50px] items-center justify-center rounded-xl bg-accent text-[15px] font-semibold text-white"
              >
                {t('science.latestIssue')}
              </SmartLink>
            )}
            {journal.submit && (
              <SmartLink
                href={journal.submit}
                className="press flex h-[50px] items-center justify-center rounded-xl border-[1.5px] border-accent text-[15px] font-semibold text-accent"
              >
                {t('science.submit')}
              </SmartLink>
            )}
          </div>
        </section>
      )}

      {/* Grantlar (CMS'da to'ldirilgan bo'lsa): jadval o'rniga qatorlar */}
      {grants.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('science.grants')}</TabHead>
          <div data-reveal className={`px-4 ${CARD}`}>
            {grants.map((g) => (
              <div
                key={g.id}
                data-reveal
                className="flex flex-col gap-1.5 border-t border-[#E9EBEF] py-3.5 first:border-t-0"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="text-base leading-[1.35] font-bold">{g.title}</span>
                  <span
                    className={`flex-none rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${g.done ? 'bg-[#F3F4F6] text-[#6B7280]' : 'bg-accent text-white'}`}
                  >
                    {g.done ? t('science.done') : t('science.active')}
                  </span>
                </span>
                {(g.funder || g.period) && (
                  <span className="text-sm text-[#6B7280]">
                    {[g.funder, g.period].filter(Boolean).join(' · ')}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Oxirida: qizil ariza kartasi, ariza tugmasi va telefon */}
      <section className="px-4 pt-8">
        <div data-reveal className={`flex flex-col gap-2.5 ${RED_CARD}`}>
          <span aria-hidden="true" className={RED_SHAPE} />
          <span className="relative text-xl leading-[1.3] font-bold">{t('about.applyTitle')}</span>
          <span className="relative text-[15px] leading-[1.55] text-white/[.88] text-justify hyphens-auto">
            {t('about.applyLead')}
          </span>
          <Link
            href="/qabul#ariza"
            className="press relative mt-1.5 flex h-[50px] items-center justify-center gap-1.5 rounded-xl bg-white text-[15px] font-semibold text-accent"
          >
            {t('about.applyTitle')}
            <ChevronRight size={16} />
          </Link>
          {phone && (
            <a
              href={telHref(phone)}
              className="press relative flex h-[50px] items-center justify-center rounded-xl border-[1.5px] border-white/50 text-[15px] font-semibold tabular-nums"
            >
              {phone}
            </a>
          )}
        </div>
      </section>
    </div>
  )
}
