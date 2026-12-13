import Image from 'next/image'

import roundLogo from '@/assets/sambhram-round.png'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Media } from '@/payload-types'

import { ChevronRight } from './icons'

type T = ((key: string, values?: Record<string, string | number>) => string) & {
  raw: (key: string) => string | string[]
}

type Item = { id?: string | null }

export type MobileAboutProps = {
  t: T
  mission?: string | null
  paragraphs: string[]
  history: (Item & { year?: string | null; text?: string | null })[]
  facts: (Item & { value: string; label?: string | null })[]
  values: (Item & { title: string; text?: string | null })[]
  leaders: {
    id: string | number
    slug: string
    name: string
    position?: string | null
    degree?: string | null
    photo?: number | Media | null
  }[]
  docs: {
    id: string | number
    title: string
    meta?: string
    href?: string | null
    action: string
  }[]
  steps: (Item & { title: string; text?: string | null })[]
}

/** Vazmin oq karta: ingichka kulrang chegara, soyasiz */
const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'
const SECTION = 'flex scroll-mt-[88px] flex-col gap-3.5 px-4 pt-7'
const ROW = 'border-t border-[#E9EBEF] first:border-t-0'

/** Bo'lim sarlavhasi Ta'lim sahifasidagi kabi: oq yorliq, katta harflar, ostida qizil chiziq */
function TabHead({ children }: { children: React.ReactNode }) {
  return (
    <div data-reveal className="flex items-end border-b-2 border-accent">
      <h2 className="m-0 rounded-t-xl bg-white px-3.5 py-2.5 text-[17px] leading-[1.2] font-black tracking-[.04em] text-[#111827] uppercase">
        {children}
      </h2>
    </div>
  )
}

const Svg = ({ children }: { children: React.ReactNode }) => (
  <svg
    aria-hidden="true"
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="flex-none"
  >
    {children}
  </svg>
)

const ICONS: Record<string, React.ReactNode> = {
  mission: (
    <Svg>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </Svg>
  ),
  history: (
    <Svg>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5M12 7v5l3 2" />
    </Svg>
  ),
  numbers: (
    <Svg>
      <path d="M4 20V10M10 20V4M16 20v-7" />
    </Svg>
  ),
  values: (
    <Svg>
      <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
    </Svg>
  ),
  leadership: (
    <Svg>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6" />
      <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.4.6 4 2.7 4 6" />
    </Svg>
  ),
  documents: (
    <Svg>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </Svg>
  ),
}

/** Qadriyatlar belgilari: yulduz, lampochka, yuqoriga strelka (tartib bo'yicha, keyin takrorlanadi) */
const VALUE_ICONS: React.ReactNode[] = [
  ICONS.values,
  <Svg key="idea">
    <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
  </Svg>,
  <Svg key="up">
    <path d="M4 20 20 4M14 4h6v6" />
  </Svg>,
]

/**
 * Telefondagi "Universitet haqida" sahifasi (≤720px), vazmin ko'rinishda: oq kartalar, ingichka
 * chegaralar, qizil faqat kichik urg'u; bo'lim sarlavhalari Ta'lim sahifasidagi kabi.
 * Planshet va kompyuterda ko'rsatilmaydi.
 */
export function MobileAbout({
  t,
  mission,
  paragraphs,
  history,
  facts,
  values,
  leaders,
  docs,
  steps,
}: MobileAboutProps) {
  const [rector, ...others] = leaders
  const [firstPara, ...restParas] = paragraphs
  const tiles = [
    { id: 'm-missiya', key: 'mission', on: !!mission || paragraphs.length > 0 },
    { id: 'm-tarix', key: 'history', on: history.length > 0 },
    { id: 'm-raqamlar', key: 'numbers', on: facts.length > 0 },
    { id: 'm-qadriyatlar', key: 'values', on: values.length > 0 },
    { id: 'm-rahbariyat', key: 'leadership', on: leaders.length > 0 },
    { id: 'm-hujjatlar', key: 'documents', on: docs.length > 0 },
  ].filter((x) => x.on)

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      {/* Yo'l qatori */}
      <div className="px-4 pt-3">
        <nav
          data-reveal
          aria-label={t('common.home')}
          className="flex items-center gap-2 rounded-xl border border-[#E9EBEF] bg-white px-3.5 py-[11px] text-[13px] font-medium"
        >
          <Link href="/" className="text-accent">
            {t('common.home')}
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            /
          </span>
          <span className="text-[#6B7280]">{t('nav.about')}</span>
        </nav>
      </div>

      {/* Bosh karta: logotip, nom, qisqa izoh, pastida 3 ta asosiy raqam */}
      <section className="px-4 pt-3">
        <div className={`overflow-hidden ${CARD}`}>
          <div className="flex flex-col gap-2.5 px-4 pt-[18px] pb-4">
            <div data-reveal className="flex items-center gap-3">
              <Image
                src={roundLogo}
                alt=""
                width={48}
                height={48}
                priority
                className="size-12 rounded-full border border-[#E9EBEF]"
              />
              <span className="text-xs font-semibold tracking-[.08em] text-accent uppercase">
                {t('nav.about')}
              </span>
            </div>
            <h1
              data-reveal
              className="m-0 text-2xl leading-[1.25] font-bold tracking-[-0.015em] text-balance"
            >
              {t('about.mHeroTitle')}
            </h1>
            <p data-reveal className="m-0 text-sm leading-[1.55] text-[#6B7280]">
              {t('about.mHeroLead')}
            </p>
          </div>
          {facts.length >= 3 && (
            <div className="grid grid-cols-3 border-t border-[#E9EBEF] bg-[#FAFAFB]">
              {facts.slice(0, 3).map((f, i) => (
                <span
                  key={f.id ?? i}
                  className="flex flex-col items-center gap-0.5 border-[#E9EBEF] px-1 py-3 text-center not-first:border-l"
                >
                  <b className="text-[17px] font-bold whitespace-nowrap tabular-nums">{f.value}</b>
                  <span className="text-xs leading-[1.3] text-[#6B7280]">{f.label}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bo'limlarga olib boruvchi kataklar */}
      {tiles.length > 1 && (
        <nav aria-label={t('about.mNavLabel')} className="px-4 pt-3">
          <div data-reveal className="grid grid-cols-3 gap-2">
            {tiles.map((x) => (
              <a
                key={x.id}
                href={`#${x.id}`}
                className="press flex h-[74px] flex-col items-center justify-center gap-1.5 rounded-xl border border-[#E9EBEF] bg-white text-accent"
              >
                {ICONS[x.key]}
                <span className="text-[13px] font-medium text-[#111827]">
                  {t(`about.mNav.${x.key}`)}
                </span>
              </a>
            ))}
          </div>
        </nav>
      )}

      {/* Missiya va universitet haqida matn: birinchi xatboshi ko'rinadi, qolgani ochiladi */}
      {(mission || firstPara) && (
        <section id="m-missiya" className={SECTION}>
          <TabHead>{t('about.mNav.mission')}</TabHead>
          {mission && (
            <div data-reveal className={`${CARD} bg-[#FFF8F9] p-4`}>
              <p className="m-0 text-base leading-[1.6] font-medium text-pretty">{mission}</p>
            </div>
          )}
          {firstPara && (
            <div data-reveal className={`flex flex-col px-4 pt-4 ${CARD}`}>
              <h3 className="m-0 mb-2 text-base font-bold">{t('about.aboutTitle')}</h3>
              <p className="m-0 mb-3 text-[15px] leading-[1.65] text-[#374151]">{firstPara}</p>
              {restParas.length > 0 ? (
                <details className="group flex flex-col">
                  <summary className="press flex h-[46px] cursor-pointer list-none items-center justify-between border-t border-[#E9EBEF] text-sm font-semibold text-accent group-open:order-last [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">{t('about.mMore')}</span>
                    <span className="hidden group-open:inline">{t('about.mLess')}</span>
                    <ChevronRight
                      size={16}
                      className="rotate-90 transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-open:-rotate-90 motion-reduce:transition-none"
                    />
                  </summary>
                  {restParas.map((x, i) => (
                    <p key={i} className="m-0 mb-3 text-[15px] leading-[1.65] text-[#374151]">
                      {x}
                    </p>
                  ))}
                </details>
              ) : (
                <span className="pb-1" />
              )}
            </div>
          )}
        </section>
      )}

      {/* Raqamlar: bitta karta, ingichka ajratgichlar; toq oxirgisi butun qatorda */}
      {facts.length > 0 && (
        <section id="m-raqamlar" className={SECTION}>
          <TabHead>{t('about.mNav.numbers')}</TabHead>
          <div data-reveal className={`grid grid-cols-2 overflow-hidden ${CARD}`}>
            {facts.map((f, i) => (
              <div
                key={f.id ?? i}
                className="flex flex-col gap-1 border-[#E9EBEF] p-4 nth-[n+3]:border-t even:border-l last:odd:col-span-2"
              >
                <span
                  data-countup
                  className="text-[22px] leading-[1.1] font-bold whitespace-nowrap tabular-nums"
                >
                  {f.value}
                </span>
                <span className="text-[13px] leading-[1.35] text-[#6B7280]">{f.label}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tarix: yil chapda, ingichka chiziq va nuqta, voqea o'ngda */}
      {history.length > 0 && (
        <section id="m-tarix" className={SECTION}>
          <TabHead>{t('about.mNav.history')}</TabHead>
          <ol data-reveal className={`m-0 list-none py-1 pr-4 pl-3.5 ${CARD}`}>
            {history.map((h, i) => (
              <li key={h.id ?? i} className="grid grid-cols-[48px_1fr] gap-3">
                <span className="pt-3 text-sm font-bold text-accent tabular-nums">
                  {h.year || '—'}
                </span>
                <span className="relative border-l border-[#E9EBEF] py-3 pl-4">
                  <span
                    aria-hidden="true"
                    className="absolute top-[18px] -left-[4.5px] size-2 rounded-full bg-accent"
                  />
                  <span className="text-sm leading-[1.55] text-[#374151]">{h.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Qadriyatlar: bitta kartada qatorlar */}
      {values.length > 0 && (
        <section id="m-qadriyatlar" className={SECTION}>
          <TabHead>{t('about.mNav.values')}</TabHead>
          <div data-reveal className={`px-4 py-0.5 ${CARD}`}>
            {values.map((v, i) => (
              <div key={v.id ?? i} className={`flex gap-3 py-3.5 ${ROW}`}>
                <span className="pt-px text-accent">{VALUE_ICONS[i % VALUE_ICONS.length]}</span>
                <span className="flex flex-col gap-1">
                  <h3 className="m-0 text-[15px] font-semibold">{v.title}</h3>
                  {v.text && <p className="m-0 text-sm leading-[1.55] text-[#6B7280]">{v.text}</p>}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Rahbariyat: rektor oq kartada, qolganlar ixcham ro'yxatda */}
      {rector && (
        <section id="m-rahbariyat" className={SECTION}>
          <TabHead>{t('about.leadership')}</TabHead>
          <Link
            href={`/universitet/rahbariyat/${rector.slug}`}
            data-reveal
            className={`press flex gap-3.5 p-3 ${CARD}`}
          >
            <span className="relative block h-[124px] w-[100px] flex-none overflow-hidden rounded-[10px] bg-[#F3F4F6]">
              <CmsImage
                media={rector.photo}
                label={t('common.photo')}
                className="absolute inset-0 [&_img]:object-[50%_20%]"
                sizes="100px"
              />
            </span>
            <span className="flex min-w-0 flex-col justify-center gap-1">
              {rector.position && (
                <span className="text-xs font-semibold tracking-[.06em] text-accent uppercase">
                  {rector.position}
                </span>
              )}
              <span className="text-base leading-[1.3] font-bold">{rector.name}</span>
              {rector.degree && (
                <span className="text-[13px] leading-[1.4] text-[#6B7280]">{rector.degree}</span>
              )}
              <span className="mt-1 flex items-center gap-1 text-[13px] font-semibold text-accent">
                {t('common.more')}
                <ChevronRight size={14} />
              </span>
            </span>
          </Link>
          {others.length > 0 && (
            <div data-reveal className={`px-3.5 py-0.5 ${CARD}`}>
              {others.map((l) => (
                <Link
                  key={l.id}
                  href={`/universitet/rahbariyat/${l.slug}`}
                  className={`press flex items-center gap-3 py-3 ${ROW}`}
                >
                  <span className="relative block size-[52px] flex-none overflow-hidden rounded-[10px] bg-[#F3F4F6]">
                    <CmsImage
                      media={l.photo}
                      label={t('common.photo')}
                      className="absolute inset-0 [&_img]:object-[50%_15%]"
                      sizes="52px"
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[15px] leading-[1.3] font-semibold">{l.name}</span>
                    {l.position && (
                      <span className="text-[13px] leading-[1.4] text-[#6B7280]">{l.position}</span>
                    )}
                  </span>
                  <ChevronRight size={16} className="flex-none text-[#C4C7CC]" />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Me'yoriy hujjatlar */}
      {docs.length > 0 && (
        <section id="m-hujjatlar" className={SECTION}>
          <TabHead>{t('about.documents')}</TabHead>
          <div data-reveal className={`px-4 py-0.5 ${CARD}`}>
            {docs.map((d) => {
              const body = (
                <>
                  <span className="text-accent">{ICONS.documents}</span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="line-clamp-3 text-sm leading-[1.45] font-medium">
                      {d.title}
                    </span>
                    {d.meta && (
                      <span className="text-xs text-[#6B7280] tabular-nums">{d.meta}</span>
                    )}
                  </span>
                  {d.href && <ChevronRight size={16} className="flex-none text-[#C4C7CC]" />}
                </>
              )
              const row = `flex items-center gap-3 py-[13px] ${ROW}`
              return d.href ? (
                <a
                  key={d.id}
                  href={d.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${d.title} — ${d.action}`}
                  className={`press ${row}`}
                >
                  {body}
                </a>
              ) : (
                <div key={d.id} className={row}>
                  {body}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Qabul bosqichlari: qizil chiziqli doiralarda raqam */}
      {steps.length > 0 && (
        <section id="m-qabul" className={SECTION}>
          <TabHead>{t('admission.steps')}</TabHead>
          <ol data-reveal className={`m-0 list-none px-4 py-0.5 ${CARD}`}>
            {steps.map((s, i) => (
              <li key={s.id ?? i} className={`flex gap-3 py-[13px] ${ROW}`}>
                <span className="flex size-7 flex-none items-center justify-center rounded-full border-[1.5px] border-accent text-[13px] font-bold text-accent tabular-nums">
                  {i + 1}
                </span>
                <span className="flex flex-col gap-0.5 pt-[3px]">
                  <span className="text-[15px] font-semibold">{s.title}</span>
                  {s.text && (
                    <span className="text-[13px] leading-normal text-[#6B7280]">{s.text}</span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Oxirida: qizil ariza kartasi */}
      <section className="px-4 pt-7">
        <div data-reveal className="flex flex-col gap-2.5 rounded-2xl bg-accent p-5 text-white">
          <span className="text-lg leading-[1.3] font-bold">{t('about.ctaTitle')}</span>
          <span className="text-sm leading-[1.55] text-white/85">{t('about.ctaText')}</span>
          <Link
            href="/qabul#ariza"
            className="press mt-1 flex h-[46px] items-center justify-center gap-1.5 rounded-[10px] bg-white text-sm font-semibold text-accent"
          >
            {t('about.applyTitle')}
            <ChevronRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  )
}
