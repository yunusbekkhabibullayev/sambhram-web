import Image from 'next/image'

import roundLogo from '@/assets/sambhram-round.png'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Media } from '@/payload-types'

import { ArrowRight, ChevronRight } from './icons'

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

const BOX = 'rounded-[18px] border border-[#EEF0F3] bg-white'
const SECTION = 'flex scroll-mt-[88px] flex-col gap-3.5 px-4 pt-8'
const PINK_TILE = 'flex flex-none items-center justify-center bg-[#FDF0F2] text-accent'

/** karsu.uz uslubidagi bo'lim sarlavhasi: oq yorliq, ostida qizil chiziq */
function TabHead({ children }: { children: React.ReactNode }) {
  return (
    <div data-reveal className="flex items-end border-b-2 border-accent">
      <h2 className="m-0 rounded-t-xl bg-white px-3.5 py-2.5 text-[17px] font-black tracking-[.04em] uppercase">
        {children}
      </h2>
    </div>
  )
}

const Svg = ({ children, size = 22 }: { children: React.ReactNode; size?: number }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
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
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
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

/**
 * Telefondagi "Universitet haqida" sahifasi (≤720px), karsu.uz uslubida: qizil bosh karta,
 * bo'limlarga olib boruvchi kataklar, oq yorliqli bo'lim sarlavhalari.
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
      {/* Yo'l qatori: oq kartada */}
      <div className="px-4 pt-3">
        <nav
          data-reveal
          aria-label={t('common.home')}
          className="flex items-center gap-2 rounded-xl border border-[#EEF0F3] bg-white px-3.5 py-3 text-[13px] font-semibold"
        >
          <Link href="/" className="text-accent">
            {t('common.home')}
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            ·
          </span>
          <span className="text-[#6B7280]">{t('nav.about')}</span>
        </nav>
      </div>

      {/* Bosh karta: qiya chiziqli qizil fon, logotip, nom, pastida asosiy raqamlar */}
      <section className="px-4 pt-4">
        <div className="relative overflow-hidden rounded-[20px] bg-[linear-gradient(160deg,#B3132B,#7E0D1F)] text-white">
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,.05)_0_14px,transparent_14px_28px)]"
          />
          <div className="relative flex flex-col gap-3.5 px-5 pt-6 pb-5">
            <div data-reveal className="flex items-center gap-3.5">
              <span className="size-[68px] flex-none rounded-full bg-white p-[3px] shadow-[0_6px_18px_rgba(0,0,0,.25)]">
                <Image
                  src={roundLogo}
                  alt=""
                  width={62}
                  height={62}
                  priority
                  className="size-full rounded-full object-cover"
                />
              </span>
              <span className="text-xs font-bold tracking-[.12em] text-white/80 uppercase">
                {t('nav.about')}
              </span>
            </div>
            <h1
              data-reveal
              className="m-0 text-[30px] leading-[1.12] font-black tracking-[-0.02em] text-balance"
            >
              {t('about.mHeroTitle')}
            </h1>
            <p data-reveal className="m-0 text-sm leading-[1.55] text-white/[.88]">
              {t('about.mHeroLead')}
            </p>
          </div>
          {facts.length >= 3 && (
            <div className="relative grid grid-cols-3 border-t border-white/[.18] bg-black/[.12]">
              {facts.slice(0, 3).map((f, i) => (
                <span
                  key={f.id ?? i}
                  className="flex flex-col items-center gap-[3px] border-white/[.18] px-1.5 py-3.5 text-center not-first:border-l"
                >
                  <b className="text-xl font-black whitespace-nowrap tabular-nums">{f.value}</b>
                  <span className="text-[11px] leading-[1.3] text-white/80">{f.label}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bo'limlarga olib boruvchi kataklar */}
      {tiles.length > 1 && (
        <nav aria-label={t('about.mNavLabel')} className="px-4 pt-4">
          <div data-reveal className="grid grid-cols-3 gap-2">
            {tiles.map((x) => (
              <a
                key={x.id}
                href={`#${x.id}`}
                className={`press flex flex-col items-center gap-2 px-2 py-3.5 text-center ${BOX} rounded-[14px]`}
              >
                <span className={`size-11 rounded-xl ${PINK_TILE}`}>{ICONS[x.key]}</span>
                <span className="text-[13px] font-bold">{t(`about.mNav.${x.key}`)}</span>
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
            <div
              data-reveal
              className="rounded-2xl border-l-4 border-accent bg-[linear-gradient(135deg,#FDF0F2,#FBE3E7)] px-4 py-[18px]"
            >
              <p className="m-0 text-[15px] leading-[1.65] text-[#4B1019] italic text-pretty">
                {mission}
              </p>
            </div>
          )}
          {firstPara && (
            <div data-reveal className={`flex flex-col gap-3 p-4 ${BOX} rounded-2xl`}>
              <p className="m-0 text-[15px] leading-[1.65] text-[#374151]">{firstPara}</p>
              {restParas.length > 0 && (
                <details className="group flex flex-col">
                  <summary className="press flex h-10 w-fit cursor-pointer list-none items-center gap-1.5 rounded-[10px] border border-[#F6CDD4] bg-[#FDF0F2] px-3.5 text-[13px] font-extrabold text-accent group-open:order-last group-open:mt-3 [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">{t('about.mMore')}</span>
                    <span className="hidden group-open:inline">{t('about.mLess')}</span>
                  </summary>
                  <div className="flex flex-col gap-3">
                    {restParas.map((x, i) => (
                      <p key={i} className="m-0 text-[15px] leading-[1.65] text-[#374151]">
                        {x}
                      </p>
                    ))}
                  </div>
                </details>
              )}
            </div>
          )}
        </section>
      )}

      {/* Raqamlar: oq kartalar, sonlari qizil; toq oxirgisi butun qatorda */}
      {facts.length > 0 && (
        <section id="m-raqamlar" className={SECTION}>
          <TabHead>{t('about.mNav.numbers')}</TabHead>
          <div data-stagger className="grid grid-cols-2 gap-2">
            {facts.map((f, i) => (
              <div
                key={f.id ?? i}
                data-reveal
                className={`flex flex-col items-center gap-1 px-2.5 py-4 text-center ${BOX} rounded-[14px] last:odd:col-span-2 last:odd:flex-row last:odd:justify-center last:odd:gap-3`}
              >
                <span
                  data-countup
                  className="text-[28px] leading-none font-black whitespace-nowrap text-accent tabular-nums"
                >
                  {f.value}
                </span>
                <span className="text-xs font-semibold text-[#6B7280]">{f.label}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tarixiy bosqichlar: yil chapda, chiziq va nuqta, voqea o'ngda */}
      {history.length > 0 && (
        <section id="m-tarix" className={SECTION}>
          <TabHead>{t('about.mHistory')}</TabHead>
          <ol data-reveal className={`m-0 list-none py-1.5 pr-4 pl-1 ${BOX}`}>
            {history.map((h, i) => {
              const last = i === history.length - 1
              return (
                <li key={h.id ?? i} className="grid grid-cols-[58px_1fr] gap-3">
                  <span className="pt-3 text-right text-[17px] font-black text-accent tabular-nums">
                    {h.year || '—'}
                  </span>
                  <span
                    className={`relative border-l-2 py-3 pl-[18px] ${last ? 'border-[#F6CDD4]' : 'border-accent'}`}
                  >
                    <span
                      aria-hidden="true"
                      className="pop absolute top-4 -left-[7px] size-3 rounded-full bg-accent shadow-[0_0_0_4px_#FDF0F2]"
                    />
                    <span className="text-sm leading-[1.55] text-[#374151]">{h.text}</span>
                  </span>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {/* Qadriyatlar: yonga suriladigan kartalar */}
      {values.length > 0 && (
        <section id="m-qadriyatlar" className={SECTION}>
          <TabHead>{t('about.mNav.values')}</TabHead>
          <div
            data-reveal
            className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {values.map((v, i) => (
              <div
                key={v.id ?? i}
                className={`flex w-[250px] flex-none snap-start flex-col gap-2.5 px-4 py-[18px] ${BOX} rounded-2xl`}
              >
                <span className="text-[34px] leading-none font-black text-[#F6CDD4] tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="m-0 text-[17px] font-extrabold">{v.title}</h3>
                {v.text && <p className="m-0 text-sm leading-[1.55] text-[#4B5563]">{v.text}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Rahbariyat: rektor yotiq qizil kartada, qolganlar 2 ustunli to'rda */}
      {rector && (
        <section id="m-rahbariyat" className={SECTION}>
          <TabHead>{t('about.leadership')}</TabHead>
          <Link
            href={`/universitet/rahbariyat/${rector.slug}`}
            data-reveal
            className="press grid grid-cols-[132px_1fr] overflow-hidden rounded-[18px] bg-accent text-white"
          >
            <span className="relative block min-h-[190px] bg-[#5C0814]">
              <CmsImage
                media={rector.photo}
                dark
                className="absolute inset-0 [&_img]:object-top"
                sizes="132px"
              />
            </span>
            <span className="flex flex-col justify-center gap-1.5 px-3.5 py-4">
              {rector.position && (
                <span className="text-[11px] font-extrabold tracking-[.12em] text-white/80 uppercase">
                  {rector.position}
                </span>
              )}
              <span className="text-[17px] leading-[1.25] font-black">{rector.name}</span>
              {rector.degree && (
                <span className="text-xs leading-[1.4] text-white/85">{rector.degree}</span>
              )}
              <span className="mt-1.5 flex h-[38px] w-fit items-center gap-1.5 rounded-[10px] bg-white px-3.5 text-[13px] font-extrabold text-accent">
                {t('common.more')}
                <ArrowRight size={15} />
              </span>
            </span>
          </Link>
          {others.length > 0 && (
            <div data-stagger className="grid grid-cols-2 gap-2.5">
              {others.map((l) => (
                <Link
                  key={l.id}
                  data-reveal
                  href={`/universitet/rahbariyat/${l.slug}`}
                  className={`press flex flex-col overflow-hidden ${BOX} rounded-2xl`}
                >
                  <CmsImage
                    media={l.photo}
                    label={t('common.photo')}
                    className="aspect-[4/5] bg-[#F3F4F6] [&_img]:object-top"
                    sizes="50vw"
                  />
                  <span className="flex flex-col gap-[5px] px-2.5 pt-2.5 pb-3">
                    <span className="text-sm leading-[1.3] font-extrabold">{l.name}</span>
                    {l.position && (
                      <span className="text-[11px] leading-[1.4] font-semibold text-accent">
                        {l.position}
                      </span>
                    )}
                  </span>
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
          <div data-reveal className={`px-4 py-0.5 ${BOX}`}>
            {docs.map((d) => {
              const body = (
                <>
                  <span className={`size-[42px] rounded-[10px] ${PINK_TILE}`}>
                    {ICONS.documents}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <span className="line-clamp-3 text-sm leading-[1.4] font-bold">{d.title}</span>
                    {d.meta && (
                      <span className="text-xs text-[#9CA3AF] tabular-nums">{d.meta}</span>
                    )}
                  </span>
                  {d.href && <ChevronRight size={16} className="flex-none text-[#D1D5DB]" />}
                </>
              )
              const row =
                'flex items-center gap-3 border-t border-[#F0F1F4] py-3.5 first:border-t-0'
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

      {/* Qabul bosqichlari: raqamli qizil doiralar */}
      {steps.length > 0 && (
        <section id="m-qabul" className={SECTION}>
          <TabHead>{t('admission.steps')}</TabHead>
          <ol data-reveal className={`m-0 list-none px-4 py-0.5 ${BOX}`}>
            {steps.map((s, i) => (
              <li
                key={s.id ?? i}
                className="flex gap-3.5 border-t border-dashed border-[#E5E7EB] py-3.5 first:border-t-0"
              >
                <span className="flex size-9 flex-none items-center justify-center rounded-full bg-accent text-[15px] font-black text-white tabular-nums">
                  {i + 1}
                </span>
                <span className="flex flex-col gap-[3px]">
                  <span className="text-[15px] font-extrabold">{s.title}</span>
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
      <section className="px-4 pt-8">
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
