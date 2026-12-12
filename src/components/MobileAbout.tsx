import { SectionNav } from '@/components/client/SectionNav'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Media } from '@/payload-types'

import { ArrowRight } from './icons'

type T = ((key: string, values?: Record<string, string | number>) => string) & {
  raw: (key: string) => string | string[]
}

type Item = { id?: string | null }

export type MobileAboutProps = {
  t: T
  image?: number | Media | null
  missionImage?: number | Media | null
  mission?: string | null
  paragraphs: string[]
  history: (Item & { year?: string | null; text?: string | null })[]
  facts: (Item & { value: string; label?: string | null })[]
  valuesLead?: string | null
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

const EYEBROW = 'text-xs font-bold tracking-[.12em] text-accent uppercase'
const H2 = 'm-0 text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]'
const SECTION = 'flex scroll-mt-[136px] flex-col gap-5 px-4 pt-10'
const BOX = 'rounded-[18px] border border-[#EEF0F3] bg-white'

function Head({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span data-reveal className={EYEBROW}>
        {eyebrow}
      </span>
      <h2 data-reveal className={H2}>
        {title}
      </h2>
    </div>
  )
}

/** Telefondagi "Universitet haqida" sahifasi (≤720px). Planshet va kompyuterda ko'rsatilmaydi. */
export function MobileAbout({
  t,
  image,
  missionImage,
  mission,
  paragraphs,
  history,
  facts,
  valuesLead,
  values,
  leaders,
  docs,
  steps,
}: MobileAboutProps) {
  const title = t.raw('titles.about') as string[]
  const [rector, ...others] = leaders
  const nav = [
    mission && { id: 'm-missiya', label: t('about.mNav.mission') },
    history.length > 0 && { id: 'm-tarix', label: t('about.mNav.history') },
    facts.length > 0 && { id: 'm-raqamlar', label: t('about.mNav.numbers') },
    values.length > 0 && { id: 'm-qadriyatlar', label: t('about.mNav.values') },
    leaders.length > 0 && { id: 'm-rahbariyat', label: t('about.mNav.leadership') },
    docs.length > 0 && { id: 'm-hujjatlar', label: t('about.mNav.documents') },
    steps.length > 0 && { id: 'm-qabul', label: t('about.mNav.admission') },
  ].filter((x): x is { id: string; label: string } => !!x)

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      {/* Banner: rasm pastga qarab to'q qizilga o'tadi, ustida yo'l va sarlavha */}
      <section className="relative flex h-[340px] flex-col justify-end overflow-hidden bg-[#5C0814] text-white">
        <div data-no-reveal className="absolute inset-0">
          <CmsImage
            media={image}
            size="hero"
            dark
            priority
            className="absolute inset-0"
            sizes="100vw"
          />
        </div>
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(92,8,20,.15)_0%,rgba(92,8,20,.55)_45%,#5C0814_100%)]" />
        <div className="relative flex flex-col gap-3 px-4 pb-7">
          <nav
            data-reveal
            aria-label={t('common.home')}
            className="flex items-center gap-1.5 text-xs font-semibold text-white/75"
          >
            <Link href="/">{t('common.home')}</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">{t('nav.about')}</span>
          </nav>
          <h1 className="m-0 text-4xl leading-[1.05] font-black tracking-[-0.03em]">
            {title.map((p, i) => (
              <span key={i} data-reveal className="block">
                {p}
              </span>
            ))}
          </h1>
        </div>
      </section>

      {nav.length > 1 && <SectionNav items={nav} label={t('about.mNavLabel')} />}

      {/* Missiya: rasm va qo'shtirnoqli matn chap tomoni qizil kartada */}
      {mission && (
        <section id="m-missiya" data-stagger className={SECTION}>
          <Head eyebrow={t('about.mission')} title={t('about.ourMission')} />
          <CmsImage
            media={missionImage}
            label={t('common.photo')}
            className="h-[220px] rounded-[18px]"
            sizes="100vw"
          />
          <div
            data-reveal
            className="flex flex-col gap-2.5 rounded-[18px] border border-l-4 border-[#EEF0F3] border-l-accent bg-white p-5"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 34 26"
              className="h-5 w-[26px] text-accent"
              fill="currentColor"
            >
              <path d="M0 26V15C0 6 5 1 13 0l1 4c-4 1-6 4-6 8h6v14H0zm20 0V15c0-9 5-14 13-15l1 4c-4 1-6 4-6 8h6v14H20z" />
            </svg>
            <p className="m-0 text-[17px] leading-[1.55] font-semibold text-pretty">{mission}</p>
          </div>
        </section>
      )}

      {/* Universitet haqida: birinchi xatboshi katta, qolganlari oddiy matn */}
      {paragraphs.length > 0 && (
        <section data-stagger className={SECTION}>
          <Head eyebrow={t('nav.about')} title={t('about.aboutTitle')} />
          {paragraphs.map((x, i) => (
            <p
              key={i}
              data-reveal
              className={`m-0 ${i === 0 ? 'text-[17px] leading-[1.6] font-semibold text-pretty' : 'text-[15px] leading-[1.7] text-[#374151]'}`}
            >
              {x}
            </p>
          ))}
        </section>
      )}

      {/* Tarix: yil, nuqta va chiziq, voqea */}
      {history.length > 0 && (
        <section id="m-tarix" data-stagger className={SECTION}>
          <Head
            eyebrow={[history[0].year, history[history.length - 1].year]
              .filter(Boolean)
              .join(' — ')}
            title={t('about.history')}
          />
          <ol data-reveal className={`m-0 list-none px-[18px] py-5 ${BOX}`}>
            {history.map((h, i) => {
              const last = i === history.length - 1
              return (
                <li
                  key={h.id ?? i}
                  data-reveal
                  className="grid grid-cols-[52px_16px_minmax(0,1fr)] gap-x-2.5"
                >
                  <span className="pt-px text-[17px] font-black text-accent tabular-nums">
                    {h.year || '—'}
                  </span>
                  <span aria-hidden="true" className="relative flex justify-center">
                    <span
                      className={`pop relative z-10 mt-[5px] size-3 rounded-full border-[2.5px] border-accent ${last ? 'bg-accent' : 'bg-white'}`}
                    />
                    {!last && (
                      <span className="draw-y absolute top-[17px] -bottom-[5px] w-0.5 bg-[#F6CDD4]" />
                    )}
                  </span>
                  <p
                    className={`m-0 text-sm leading-[1.6] text-[#374151] ${last ? '' : 'pb-[22px]'}`}
                  >
                    {h.text}
                  </p>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {/* Raqamlar: qizil gradientli karta, ichida shaffof kataklar */}
      {facts.length > 0 && (
        <section id="m-raqamlar" className="scroll-mt-[136px] px-4 pt-10">
          <div
            data-stagger
            className="flex flex-col gap-[18px] rounded-[20px] bg-[linear-gradient(140deg,#7E0D1F_0%,#B3132B_60%,#C8243D_100%)] px-[18px] pt-6 pb-[18px] text-white"
          >
            <div className="flex flex-col gap-2">
              <span
                data-reveal
                className="text-xs font-bold tracking-[.12em] text-[#FFC9D1] uppercase"
              >
                {t('home.mStatsEyebrow')}
              </span>
              <h2 data-reveal className={H2}>
                {t('about.inNumbers')}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {facts.map((f, i) => (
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

      {/* Qadriyatlar: har biri alohida kartada, burchakda xira tartib raqami */}
      {values.length > 0 && (
        <section id="m-qadriyatlar" data-stagger className={SECTION}>
          <div className="flex flex-col gap-2">
            <span data-reveal className={EYEBROW}>
              {t('about.values')}
            </span>
            <h2 data-reveal className={H2}>
              {t('about.ourValues')}
            </h2>
            {valuesLead && (
              <span data-reveal className="text-sm font-bold text-accent">
                {valuesLead}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2.5">
            {values.map((v, i) => (
              <div
                key={v.id ?? i}
                data-reveal
                className={`relative flex flex-col gap-2 overflow-hidden px-[18px] py-5 ${BOX}`}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-3 right-4 text-[40px] leading-none font-black text-accent/[.12] tabular-nums"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="h-[3px] w-7 rounded-sm bg-accent" />
                <h3 className="m-0 mt-1 text-lg font-extrabold tracking-[-0.01em]">{v.title}</h3>
                {v.text && <p className="m-0 text-sm leading-[1.6] text-[#4B5563]">{v.text}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Rahbariyat: rektor katta kartada, qolganlar yonga suriladigan kartalarda */}
      {rector && (
        <section
          id="m-rahbariyat"
          data-stagger
          className="flex scroll-mt-[136px] flex-col gap-5 pt-10"
        >
          <div className="px-4">
            <Head
              eyebrow={t('about.mLeaders', { count: leaders.length })}
              title={t('about.leadership')}
            />
          </div>
          <Link
            href={`/universitet/rahbariyat/${rector.slug}`}
            data-reveal
            className={`press mx-4 flex flex-col overflow-hidden rounded-[20px] border border-[#EEF0F3] bg-white`}
          >
            <span className="relative block h-[250px] bg-[#5C0814]">
              <CmsImage
                media={rector.photo}
                dark
                className="absolute inset-0 [&_img]:object-top"
                sizes="100vw"
              />
              {rector.position && (
                <span className="absolute top-3 left-3 rounded-[4px] border border-white/35 bg-white/[.14] px-2.5 py-[5px] text-[11px] font-bold tracking-[.12em] text-white uppercase backdrop-blur-[8px]">
                  {rector.position}
                </span>
              )}
            </span>
            <span className="flex flex-col gap-1.5 px-[18px] pt-4 pb-[18px]">
              <span className="text-[19px] leading-[1.25] font-extrabold tracking-[-0.01em]">
                {rector.name}
              </span>
              {rector.degree && (
                <span className="text-[13px] leading-[1.45] text-[#6B7280]">{rector.degree}</span>
              )}
              <span className="mt-1.5 flex items-center gap-1.5 text-[13px] font-bold text-accent">
                {t('common.more')}
                <ArrowRight size={15} />
              </span>
            </span>
          </Link>
          {others.length > 0 && (
            <div
              data-reveal
              className="flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {others.map((l) => (
                <Link
                  key={l.id}
                  data-reveal
                  href={`/universitet/rahbariyat/${l.slug}`}
                  className="press flex w-[200px] flex-none snap-start flex-col overflow-hidden rounded-[18px] border border-[#EEF0F3] bg-white"
                >
                  <CmsImage
                    media={l.photo}
                    label={t('common.photo')}
                    className="h-[240px] bg-[#F3F4F6] [&_img]:object-top"
                    sizes="200px"
                  />
                  <span className="flex flex-col gap-1.5 p-3.5">
                    <span className="text-[15px] leading-[1.3] font-extrabold">{l.name}</span>
                    {l.position && (
                      <span className="line-clamp-3 text-xs leading-[1.45] text-[#6B7280]">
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

      {/* Me'yoriy hujjatlar: belgi, nomi, sana va yuklab olish */}
      {docs.length > 0 && (
        <section id="m-hujjatlar" data-stagger className={SECTION}>
          <Head eyebrow={t('about.mDocs', { count: docs.length })} title={t('about.documents')} />
          <div data-reveal className={`px-4 ${BOX}`}>
            {docs.map((d) => {
              const body = (
                <>
                  <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-[#FDF0F2] text-accent">
                    <svg
                      aria-hidden="true"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                      <path d="M14 3v5h5M9 13h6M9 17h4" />
                    </svg>
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <span className="line-clamp-2 text-sm leading-[1.35] font-bold">{d.title}</span>
                    {d.meta && (
                      <span className="text-xs text-[#6B7280] tabular-nums">{d.meta}</span>
                    )}
                  </span>
                  {d.href && (
                    <span className="flex size-9 flex-none items-center justify-center rounded-full bg-[#F3F4F6]">
                      <svg
                        aria-hidden="true"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" />
                      </svg>
                    </span>
                  )}
                </>
              )
              const row =
                'flex items-center gap-3 border-t border-[#EEF0F3] py-3.5 first:border-t-0'
              return d.href ? (
                <a
                  key={d.id}
                  data-reveal
                  href={d.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${d.title} — ${d.action}`}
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

      {/* Qabul bosqichlari: raqamli doiralar chiziq bilan tutashgan */}
      {steps.length > 0 && (
        <section id="m-qabul" data-stagger className={SECTION}>
          <Head eyebrow={t('admission.steps')} title={t('about.stepsLead')} />
          <ol data-reveal className={`m-0 list-none px-[18px] py-5 ${BOX}`}>
            {steps.map((s, i) => {
              const last = i === steps.length - 1
              return (
                <li key={s.id ?? i} data-reveal className="flex gap-3.5">
                  <span className="flex flex-col items-center">
                    <span
                      className={`pop flex size-9 flex-none items-center justify-center rounded-full border-2 border-accent text-sm font-black tabular-nums ${i === 0 ? 'bg-accent text-white' : 'bg-white text-accent'}`}
                    >
                      {i + 1}
                    </span>
                    {!last && <span className="draw-y my-1 w-0.5 flex-1 bg-[#F6CDD4]" />}
                  </span>
                  <span className={`flex flex-col gap-1 pt-1.5 ${last ? '' : 'pb-5'}`}>
                    <span className="text-[15px] font-extrabold">{s.title}</span>
                    {s.text && (
                      <span className="text-[13px] leading-[1.55] text-[#4B5563]">{s.text}</span>
                    )}
                  </span>
                </li>
              )
            })}
          </ol>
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
