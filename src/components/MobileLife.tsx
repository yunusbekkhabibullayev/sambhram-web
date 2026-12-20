import Image from 'next/image'

import roundLogo from '@/assets/sambhram-round.webp'
import type { NewsItem } from '@/components/cards'
import { CmsImage, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { telHref } from '@/lib/format'
import { mediaUrl } from '@/lib/media'
import type { Media } from '@/payload-types'

import { Dorm3D } from './Icons3D'
import { ChevronRight } from './icons'

type T = ((key: string, values?: Record<string, string | number>) => string) & {
  raw: (key: string) => string | string[]
}

export type MobileLifeEvent = {
  id: string | number
  title: string
  kind?: string | null
  day?: string
  month?: string
  href?: string | null
}

export type MobileLifeProps = {
  t: T
  intro?: string | null
  image?: number | Media | null
  phone?: string | null
  /** Kampus obyektlari; `value` — izoh boshidagi raqam ("180"), `text` — qolgan izoh */
  facilities: { id?: string | null; title: string; value?: string; text?: string | null }[]
  clubs: { id: string | number; title: string; description?: string | null }[]
  news: NewsItem[]
  events: MobileLifeEvent[]
  support?: { title?: string | null; text?: string | null }
}

/** Vazmin oq karta: ingichka kulrang chegara, soyasiz (Universitet sahifasidagi kabi) */
const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'
const SECTION = 'flex flex-col gap-3.5 px-4 pt-8'
/** Qizil karta, burchagida yumaloq shakl */
const RED_CARD = 'relative overflow-hidden rounded-[18px] bg-accent px-5 py-[22px] text-white'
const RED_SHAPE = 'absolute -top-10 -right-10 size-40 rounded-full bg-white/[.07]'
const SHADOW_RED = 'drop-shadow-[0_8px_10px_rgba(70,0,12,.35)]'
const TILE = 'flex flex-none items-center justify-center bg-[#FDF0F2] text-accent'

/** Chiziqli belgi (pushti katakda) */
const Line = ({ d, size }: { d: string; size: number }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
)

/** Kampus obyektlari belgilari tartib bo'yicha: kitob, kompyuter, robot */
const FACILITY_ICONS = [
  'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19v2M8 7h7M8 11h5',
  'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8 20h8M12 16v4',
  'M8 8h8a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3zM12 4v4M9 13h.01M15 13h.01M2 13h3M19 13h3',
]
/** Klub belgilari tartib bo'yicha: kod, portfel, suhbat, lampochka, yurak, to'p, kamera, barg */
const CLUB_ICONS = [
  'm8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14',
  'M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18',
  'M4 5h11v8H8l-4 3zM15 9h5v8l-3-2h-6v-2',
  'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z',
  'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7l4 3-1.5 5h-5L8 10z',
  'M4 8h3l2-3h6l2 3h3v11H4zM15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z',
  'M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19 13 11',
]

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

/**
 * Telefondagi "Talabalar hayoti" sahifasi (≤720px), Universitet sahifasi uslubida: rasmli bosh karta,
 * raqamli kampus obyekti qizil kartada 3D bino bilan, klublar ikki ustunli kartalarda. Har bir karta va
 * qator alohida `data-reveal` bilan ketma-ket chiqadi. Planshet va kompyuterda ko'rsatilmaydi.
 */
export function MobileLife({
  t,
  intro,
  image,
  phone,
  facilities,
  clubs,
  news,
  events,
  support,
}: MobileLifeProps) {
  const title = (t.raw('titles.life') as string[]).join('')
  // Raqamli birinchi obyekt (masalan, yotoqxona "180 o'rin") qizil kartada, qolganlari qatorlarda
  const bigIndex = facilities.findIndex((f) => f.value)
  const big = bigIndex >= 0 ? facilities[bigIndex] : undefined
  const rows = facilities.map((f, i) => ({ f, n: i + 1 })).filter((x) => x.f !== big)
  const [firstNews, ...restNews] = news
  const hasImage = !!mediaUrl(image)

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
          <span className="text-[#6B7280]">{t('nav.life')}</span>
        </nav>
      </div>

      {/* Bosh karta: tepada rasm, logotip rasm chetiga chiqib turadi; sarlavha va izoh */}
      <section className="px-4 pt-3">
        <div data-reveal className={`overflow-hidden ${CARD}`}>
          {hasImage && (
            <div data-no-reveal>
              <CmsImage
                media={image}
                label={title}
                className="aspect-video bg-[#F3F4F6]"
                sizes="100vw"
                priority
              />
            </div>
          )}
          <div className={`flex flex-col gap-3 px-4 pb-[18px] ${hasImage ? '' : 'pt-5'}`}>
            <div data-reveal className={`relative flex items-end gap-3 ${hasImage ? '-mt-7' : ''}`}>
              <Image
                src={roundLogo}
                alt=""
                width={60}
                height={60}
                priority
                className="size-[60px] rounded-full border-4 border-white bg-white shadow-[0_2px_8px_rgba(0,0,0,.12)]"
              />
              <span className="pb-1.5 text-[13px] font-semibold tracking-[.08em] text-accent uppercase">
                {t('nav.life')}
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
        </div>
      </section>

      {/* Kampus: raqamli obyekt qizil kartada 3D bino bilan, qolganlari bitta oq kartada qatorlar */}
      {facilities.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('life.campus')}</TabHead>
          <div className="flex flex-col gap-2.5">
            {big && (
              <div data-reveal className={RED_CARD}>
                <span aria-hidden="true" className={RED_SHAPE} />
                <span className={`absolute top-4 right-4 flex ${SHADOW_RED}`}>
                  <Dorm3D />
                </span>
                <span
                  aria-hidden="true"
                  className="relative block text-[13px] font-bold tracking-[.08em] text-white/70 tabular-nums"
                >
                  {String(bigIndex + 1).padStart(2, '0')}
                </span>
                <h3 className="relative m-0 mt-2 pr-20 text-[22px] leading-[1.2] font-extrabold tracking-[-0.02em]">
                  {big.title}
                </h3>
                <span
                  data-countup
                  className="relative mt-3.5 block text-5xl leading-none font-black tracking-[-0.03em] whitespace-nowrap tabular-nums"
                >
                  {big.value}
                </span>
                {big.text && (
                  <p className="relative m-0 mt-2 text-[15px] leading-[1.55] text-white/[.88]">
                    {big.text}
                  </p>
                )}
              </div>
            )}
            {rows.length > 0 && (
              <div data-reveal className={`px-4 ${CARD}`}>
                {rows.map(({ f, n }, i) => (
                  <div
                    key={f.id ?? n}
                    data-reveal
                    className="flex gap-3.5 border-t border-[#E9EBEF] py-4 first:border-t-0"
                  >
                    <span className={`size-12 rounded-[14px] ${TILE}`}>
                      <Line d={FACILITY_ICONS[i % FACILITY_ICONS.length]} size={24} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-[3px] pt-0.5">
                      <span className="flex items-baseline justify-between gap-2">
                        <h3 className="m-0 text-base leading-[1.35] font-bold">{f.title}</h3>
                        <span
                          aria-hidden="true"
                          className="text-xs font-bold text-[#D1D5DB] tabular-nums"
                        >
                          {String(n).padStart(2, '0')}
                        </span>
                      </span>
                      {(f.value || f.text) && (
                        <span className="text-[15px] leading-[1.45] text-[#6B7280]">
                          {[f.value, f.text].filter(Boolean).join(' ')}
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Klublar: ikki ustunli oq kartalar, pushti katakda belgi */}
      {clubs.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('life.clubs')}</TabHead>
          <div className="grid grid-cols-2 gap-2.5">
            {clubs.map((c, i) => (
              <div
                key={c.id}
                data-reveal
                className="flex flex-col gap-2.5 rounded-[18px] border border-[#E9EBEF] bg-white px-3.5 py-4"
              >
                <span className={`size-11 rounded-xl ${TILE}`}>
                  <Line d={CLUB_ICONS[i % CLUB_ICONS.length]} size={22} />
                </span>
                <h3 className="m-0 text-base leading-[1.3] font-bold">{c.title}</h3>
                {c.description && (
                  <p className="m-0 text-sm leading-[1.45] text-[#6B7280]">{c.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sport yangiliklari: birinchisi rasmli katta karta, qolganlari ixcham qatorlar */}
      {firstNews && (
        <section className={SECTION}>
          <TabHead>{t('life.sportTitle')}</TabHead>
          <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
            {t('life.sportLead')}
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
              href="/yangiliklar?turkum=sport"
              data-reveal
              className="press flex h-[50px] items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-accent text-[15px] font-semibold text-accent"
            >
              {t('life.allSport')}
              <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* Yaqin tadbirlar (faqat haqiqiy nomli tadbirlar): sana pushti katakda */}
      {events.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('life.events')}</TabHead>
          <div className="flex flex-col gap-2.5">
            {events.map((e) => {
              const body = (
                <>
                  <span className="flex w-16 flex-none flex-col items-center justify-center gap-0.5 rounded-[14px] bg-[#FDF0F2] py-2.5 text-accent">
                    <b className="text-[26px] leading-none font-extrabold tabular-nums">
                      {e.day ?? '—'}
                    </b>
                    {e.month && (
                      <span className="text-[13px] font-bold tracking-[.06em] uppercase">
                        {e.month.replace('.', '')}
                      </span>
                    )}
                  </span>
                  <span className="flex min-w-0 flex-col justify-center gap-1.5">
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
        </section>
      )}

      {/* Talabalarga yordam: och pushti karta */}
      {(support?.title || support?.text) && (
        <section className={SECTION}>
          <TabHead>{t('life.support')}</TabHead>
          <div data-reveal className={`flex flex-col gap-2.5 bg-[#FFF8F9] p-[18px] ${CARD}`}>
            {support.title && (
              <h3 className="m-0 text-xl leading-[1.3] font-bold">{support.title}</h3>
            )}
            {support.text && (
              <p className="m-0 text-base leading-[1.6] text-[#374151]">{support.text}</p>
            )}
            <Link
              href="/aloqa"
              className="press mt-1 flex h-[50px] items-center justify-center gap-1.5 rounded-xl bg-accent text-[15px] font-semibold text-white"
            >
              {t('life.contactUs')}
              <ChevronRight size={16} />
            </Link>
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
