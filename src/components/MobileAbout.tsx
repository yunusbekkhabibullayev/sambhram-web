import Image from 'next/image'

import roundLogo from '@/assets/sambhram-round.png'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Media } from '@/payload-types'

import { Arrow3D, Book3D, Building3D, Bulb3D, Cap3D, Globe3D, Star3D, Users3D } from './Icons3D'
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
const SECTION = 'flex scroll-mt-[88px] flex-col gap-3.5 px-4 pt-8'
const ROW = 'border-t border-[#E9EBEF] first:border-t-0'
/** Bosh sahifadagi "1 450+" kartasi kabi qizil karta, burchagida yumaloq shakl */
const RED_CARD = 'relative overflow-hidden rounded-[18px] bg-accent px-5 py-[22px] text-white'
const RED_SHAPE = 'absolute -top-10 -right-10 size-40 rounded-full bg-white/[.07]'
const SHADOW_RED = 'drop-shadow-[0_8px_10px_rgba(70,0,12,.35)]'
const SHADOW_WHITE = 'drop-shadow-[0_6px_8px_rgba(120,10,30,.25)]'

/** Raqamlar va qadriyatlar uchun 3D belgilar tartib bo'yicha (ko'p bo'lsa takrorlanadi) */
const STAT_ICONS = [Cap3D, Building3D, Book3D, Globe3D]
const VALUE_ICONS = [Star3D, Bulb3D, Arrow3D]

/** Bo'lim sarlavhasi Ta'lim sahifasidagi kabi: oq yorliq, katta harflar, ostida qizil chiziq */
function TabHead({ children }: { children: React.ReactNode }) {
  return (
    <div data-reveal className="flex items-end border-b-2 border-accent">
      <h2 className="m-0 rounded-t-xl bg-white px-3.5 py-2.5 text-lg leading-[1.2] font-black tracking-[.04em] text-[#111827] uppercase">
        {children}
      </h2>
    </div>
  )
}

/** Hujjat belgisi pushti katakda */
const DocTile = () => (
  <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-[#FDF0F2] text-accent">
    <svg
      aria-hidden="true"
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  </span>
)

/**
 * Telefondagi "Universitet haqida" sahifasi (≤720px), vazmin ko'rinishda: oq kartalar, ingichka
 * chegaralar; raqamlar va qadriyatlar 3D belgili kartalarda; bo'lim sarlavhalari Ta'lim sahifasidagi kabi.
 * Har bir karta va qator alohida `data-reveal` bilan belgilangan: ekranga kirganda ketma-ket chiqadi.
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
  const [firstPara, ...restParas] = paragraphs
  const [bigFact, ...restFacts] = facts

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
          <span className="text-[#6B7280]">{t('nav.about')}</span>
        </nav>
      </div>

      {/* Bosh karta: logotip, nom, qisqa izoh, pastida 3 ta asosiy raqam */}
      <section className="px-4 pt-3">
        <div data-reveal className={`overflow-hidden ${CARD}`}>
          <div className="flex flex-col gap-3 px-4 pt-5 pb-[18px]">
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
                {t('nav.about')}
              </span>
            </div>
            <h1
              data-reveal
              className="m-0 text-[27px] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
            >
              {t('about.mHeroTitle')}
            </h1>
            <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
              {t('about.mHeroLead')}
            </p>
          </div>
          {facts.length >= 3 && (
            <div className="grid grid-cols-3 border-t border-[#E9EBEF] bg-[#FAFAFB]">
              {facts.slice(0, 3).map((f, i) => (
                <span
                  key={f.id ?? i}
                  data-reveal
                  className="flex flex-col items-center gap-[3px] border-[#E9EBEF] px-1 py-3.5 text-center not-first:border-l"
                >
                  <b className="text-[22px] leading-[1.1] font-bold whitespace-nowrap tabular-nums">
                    {f.value}
                  </b>
                  <span className="text-sm leading-[1.3] text-[#6B7280]">{f.label}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Missiya va universitet haqida matn: birinchi xatboshi ko'rinadi, qolgani ochiladi */}
      {(mission || firstPara) && (
        <section id="m-missiya" className={SECTION}>
          <TabHead>{t('about.mNav.mission')}</TabHead>
          {mission && (
            <div data-reveal className={`${CARD} bg-[#FFF8F9] p-[18px]`}>
              <p className="m-0 text-[17px] leading-[1.6] font-medium text-pretty">{mission}</p>
            </div>
          )}
          {firstPara && (
            <div data-reveal className={`flex flex-col px-[18px] pt-[18px] ${CARD}`}>
              <h3 className="m-0 mb-2.5 text-lg font-bold">{t('about.aboutTitle')}</h3>
              <p className="m-0 mb-3.5 text-base leading-[1.65] text-[#374151]">{firstPara}</p>
              {restParas.length > 0 ? (
                <details className="group flex flex-col">
                  <summary className="press flex h-[50px] cursor-pointer list-none items-center justify-between border-t border-[#E9EBEF] text-[15px] font-semibold text-accent group-open:order-last [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">{t('about.mMore')}</span>
                    <span className="hidden group-open:inline">{t('about.mLess')}</span>
                    <ChevronRight
                      size={18}
                      className="rotate-90 transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-open:-rotate-90 motion-reduce:transition-none"
                    />
                  </summary>
                  {restParas.map((x, i) => (
                    <p key={i} className="m-0 mb-3.5 text-base leading-[1.65] text-[#374151]">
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

      {/* Raqamlar: birinchisi qizil katta karta, qolganlari oq kartalar; hammasida 3D belgi */}
      {bigFact && (
        <section id="m-raqamlar" className={SECTION}>
          <TabHead>{t('about.mNav.numbers')}</TabHead>
          <div className="grid grid-cols-2 gap-2.5">
            <div data-reveal className={`col-span-2 ${RED_CARD}`}>
              <span aria-hidden="true" className={RED_SHAPE} />
              <span className={`absolute top-4 right-[18px] flex ${SHADOW_RED}`}>
                <Users3D />
              </span>
              <span
                data-countup
                className="relative block text-5xl leading-none font-black tracking-[-0.03em] whitespace-nowrap tabular-nums"
              >
                {bigFact.value}
              </span>
              <span className="relative mt-2.5 block text-base text-white/[.88]">
                {bigFact.label}
              </span>
            </div>
            {restFacts.map((f, i) => {
              const Icon = STAT_ICONS[i % STAT_ICONS.length]
              return (
                <div
                  key={f.id ?? i}
                  data-reveal
                  className="relative flex flex-col overflow-hidden rounded-[18px] border border-[#E9EBEF] bg-white px-4 pt-[78px] pb-[18px] last:even:col-span-2"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -top-[34px] -right-[34px] size-[110px] rounded-full bg-[#FDF0F2]"
                  />
                  <span className={`absolute top-2.5 right-2.5 flex ${SHADOW_WHITE}`}>
                    <Icon />
                  </span>
                  <span
                    data-countup
                    className="relative text-[34px] leading-none font-extrabold tracking-[-0.02em] whitespace-nowrap tabular-nums"
                  >
                    {f.value}
                  </span>
                  <span className="relative mt-1.5 text-[15px] leading-[1.35] text-[#6B7280]">
                    {f.label}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Tarix: yil chapda, chiziq va nuqta, voqea o'ngda */}
      {history.length > 0 && (
        <section id="m-tarix" className={SECTION}>
          <TabHead>{t('about.mNav.history')}</TabHead>
          <ol data-reveal className={`m-0 list-none px-4 py-1.5 ${CARD}`}>
            {history.map((h, i) => (
              <li key={h.id ?? i} data-reveal className="grid grid-cols-[54px_1fr] gap-3">
                <span className="pt-3.5 text-base font-bold text-accent tabular-nums">
                  {h.year || '—'}
                </span>
                <span className="relative border-l-[1.5px] border-[#E9EBEF] py-3.5 pl-[18px]">
                  <span
                    aria-hidden="true"
                    className="absolute top-5 -left-1.5 size-2.5 rounded-full bg-accent shadow-[0_0_0_3px_#fff]"
                  />
                  <span className="text-base leading-[1.55] text-[#374151]">{h.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Qadriyatlar: qizil kartalar, burchakda 3D belgi */}
      {values.length > 0 && (
        <section id="m-qadriyatlar" className={SECTION}>
          <TabHead>{t('about.mNav.values')}</TabHead>
          <div className="flex flex-col gap-3">
            {values.map((v, i) => {
              const Icon = VALUE_ICONS[i % VALUE_ICONS.length]
              return (
                <div key={v.id ?? i} data-reveal className={RED_CARD}>
                  <span aria-hidden="true" className={RED_SHAPE} />
                  <span className={`absolute top-3.5 right-4 flex ${SHADOW_RED}`}>
                    <Icon />
                  </span>
                  <span className="relative flex flex-col gap-2">
                    <h3 className="m-0 pr-[84px] text-[22px] leading-[1.2] font-extrabold tracking-[-0.02em]">
                      {v.title}
                    </h3>
                    {v.text && (
                      <p className="m-0 pr-14 text-[15px] leading-[1.55] text-white/[.88]">
                        {v.text}
                      </p>
                    )}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Rahbariyat: hamma rahbar rektor kabi gorizontal kartada */}
      {leaders.length > 0 && (
        <section id="m-rahbariyat" className={SECTION}>
          <TabHead>{t('about.leadership')}</TabHead>
          <div className="flex flex-col gap-2.5">
            {leaders.map((l, i) => {
              const short = !!l.position && l.position.length <= 20
              return (
                <Link
                  key={l.id}
                  href={`/universitet/rahbariyat/${l.slug}`}
                  data-reveal
                  className={`press flex gap-3.5 p-3 ${CARD}`}
                >
                  <span className="relative block h-[130px] w-[104px] flex-none overflow-hidden rounded-xl bg-[#F3F4F6]">
                    <CmsImage
                      media={l.photo}
                      label={t('common.photo')}
                      className={`absolute inset-0 ${i === 0 ? '[&_img]:object-[50%_20%]' : '[&_img]:object-[50%_15%]'}`}
                      sizes="104px"
                    />
                  </span>
                  <span className="flex min-w-0 flex-col justify-center gap-[5px]">
                    {l.position &&
                      (short ? (
                        <span className="text-[13px] font-semibold tracking-[.08em] text-accent uppercase">
                          {l.position}
                        </span>
                      ) : (
                        <span className="text-sm leading-[1.4] font-medium text-accent">
                          {l.position}
                        </span>
                      ))}
                    <span className="text-[17px] leading-[1.3] font-bold">{l.name}</span>
                    {l.degree && (
                      <span className="text-sm leading-[1.4] text-[#6B7280]">{l.degree}</span>
                    )}
                    <span className="mt-0.5 flex items-center gap-1 text-[15px] font-semibold text-accent">
                      {t('common.more')}
                      <ChevronRight size={15} />
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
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
                  <DocTile />
                  <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <span className="line-clamp-3 text-[15px] leading-[1.45] font-semibold">
                      {d.title}
                    </span>
                    {d.meta && (
                      <span className="text-[13px] text-[#6B7280] tabular-nums">{d.meta}</span>
                    )}
                  </span>
                  {d.href && <ChevronRight size={16} className="flex-none text-[#C4C7CC]" />}
                </>
              )
              const row = `flex items-center gap-3.5 py-[15px] ${ROW}`
              return d.href ? (
                <a
                  key={d.id}
                  href={d.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${d.title} — ${d.action}`}
                  data-reveal
                  className={`press ${row}`}
                >
                  {body}
                </a>
              ) : (
                <div key={d.id} data-reveal className={row}>
                  {body}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Qabul bosqichlari: pushti doirada raqam */}
      {steps.length > 0 && (
        <section id="m-qabul" className={SECTION}>
          <TabHead>{t('admission.steps')}</TabHead>
          <ol data-reveal className={`m-0 list-none px-4 py-0.5 ${CARD}`}>
            {steps.map((s, i) => (
              <li key={s.id ?? i} data-reveal className={`flex gap-3.5 py-[15px] ${ROW}`}>
                <span className="flex size-9 flex-none items-center justify-center rounded-full bg-[#FDF0F2] text-base font-bold text-accent tabular-nums">
                  {i + 1}
                </span>
                <span className="flex flex-col gap-[3px] pt-1.5">
                  <span className="text-[17px] font-bold">{s.title}</span>
                  {s.text && (
                    <span className="text-[15px] leading-normal text-[#6B7280]">{s.text}</span>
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
          className="flex flex-col gap-2.5 rounded-2xl bg-accent p-[22px] text-white"
        >
          <span className="text-xl leading-[1.3] font-bold">{t('about.ctaTitle')}</span>
          <span className="text-[15px] leading-[1.55] text-white/[.88]">{t('about.ctaText')}</span>
          <Link
            href="/qabul#ariza"
            className="press mt-1.5 flex h-[50px] items-center justify-center gap-1.5 rounded-xl bg-white text-[15px] font-semibold text-accent"
          >
            {t('about.applyTitle')}
            <ChevronRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  )
}
