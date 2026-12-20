import Image from 'next/image'
import type { ReactNode } from 'react'

import roundLogo from '@/assets/sambhram-round.webp'
import { Link } from '@/i18n/navigation'
import { telHref } from '@/lib/format'

import { CheckIcon, ChevronLeft, ChevronRight, ClockIcon, GlobeIcon } from './icons'
import { TabHead } from './MobileAdmission'

type T = ((key: string, values?: Record<string, string | number>) => string) & {
  raw: (key: string) => string | string[]
}

const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'
const SECTION = 'flex flex-col gap-3.5 px-4 pt-8'
const TILE =
  'flex size-[38px] flex-none items-center justify-center rounded-[10px] bg-[#FDF0F2] text-accent'

const Svg = ({ children }: { children: ReactNode }) => (
  <svg
    aria-hidden="true"
    width="18"
    height="18"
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
const SunIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Svg>
)
const WalletIcon = () => (
  <Svg>
    <rect x="2" y="6" width="20" height="14" rx="2" />
    <path d="M2 10h20M16 15h2" />
  </Svg>
)
const PeopleIcon = () => (
  <Svg>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5.5 5.5 0 0 1 3.5 6" />
  </Svg>
)
const BriefIcon = () => (
  <Svg>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
  </Svg>
)

export type MobileProgramData = {
  id: string | number
  title: string
  degree: string
  level: 'bachelor' | 'master'
  years?: number | null
  summary?: string | null
  /** Faqat haqiqiy qiymatlar ("[Soni]" kabi namunalar olib tashlangan) */
  language?: string | null
  price?: string | null
  quota?: string | null
  exams?: string | null
  skills: { id?: string | null; text: string }[]
  careers: { id?: string | null; text: string }[]
}

/**
 * Telefondagi yo'nalish sahifasi (≤720px), Universitet sahifasi uslubida: orqaga tugmasi, bosh karta,
 * boshqa yo'nalishlar qatori, asosiy ma'lumotlar kataklari, dastur haqida, nimalarni o'rganasiz,
 * karyera imkoniyatlari va qizil ariza kartasi. Planshet va kompyuterda ko'rsatilmaydi.
 */
export function MobileProgram({
  t,
  p,
  others,
  about,
  curriculum,
  pdf,
  phone,
}: {
  t: T
  p: MobileProgramData
  others: { id: string | number; slug: string; degree: string }[]
  /** "Dastur haqida" matni (RichText) */
  about: ReactNode
  /** O'quv reja bo'limi (bo'lsa) */
  curriculum?: ReactNode
  pdf?: string | null
  phone?: string | null
}) {
  const words = p.title.trim().split(' ')
  const last = words.length > 1 ? words.pop() : null
  const yearsText = p.years ? t('program.yearsValue', { n: p.years }) : null
  const price = p.price?.trim().match(/^([\d\s  .,]+)\s*(so[‘’'`ʻ]?m\s*\/\s*yil)$/i)
  const tel = phone ? telHref(phone) : undefined

  const fact = (icon: ReactNode, k: string, v: string, wide = false) => (
    <div
      data-reveal
      className={`flex gap-2.5 rounded-[14px] p-3.5 ${CARD} ${wide ? 'col-span-2 flex-row items-center gap-3' : 'flex-col'}`}
    >
      <span className={TILE}>{icon}</span>
      <span className="flex flex-col gap-0.5">
        <span className="text-[13px] text-[#6B7280]">{k}</span>
        <span className="text-[17px] font-extrabold tabular-nums">{v}</span>
      </span>
    </div>
  )

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      <div className="px-4 pt-3">
        <Link
          href="/talim"
          className={`press inline-flex h-11 items-center gap-1.5 rounded-xl pr-3.5 pl-2.5 text-sm font-semibold text-accent ${CARD}`}
        >
          <ChevronLeft size={16} />
          {(t.raw('titles.programs') as string[]).join('')}
        </Link>
      </div>

      <section className="px-4 pt-3">
        <div data-reveal className={`flex flex-col gap-3 px-4 pt-5 pb-[18px] ${CARD}`}>
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3">
              <Image
                src={roundLogo}
                alt=""
                width={56}
                height={56}
                priority
                className="size-14 rounded-full border border-[#E9EBEF]"
              />
              <span className="rounded-full bg-[#FDF0F2] px-[9px] py-1 text-xs font-bold tracking-[.06em] text-accent uppercase">
                {p.level === 'master' ? t('common.master') : t('common.bachelor')}
              </span>
            </div>
            <span className="text-[15px] font-extrabold">{p.degree}</span>
          </div>
          <div
            role="heading"
            aria-level={1}
            className="m-0 text-[27px] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
          >
            {last ? (
              <>
                {words.join(' ')} <span className="text-accent">{last}</span>
              </>
            ) : (
              p.title
            )}
          </div>
          {p.summary && <p className="m-0 text-base leading-[1.55] text-[#6B7280]">{p.summary}</p>}
        </div>
      </section>

      {/* Boshqa yo'nalishlar: yonga suriladigan qator, joriysi qizil */}
      {others.length > 1 && (
        <nav aria-label={t('program.choose')} className="pt-3.5">
          <div className="px-4 pb-2 text-[13px] font-semibold text-[#6B7280]">
            {t('program.other').replace(/:\s*$/, '')}
          </div>
          <div className="flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {others.map((o) => {
              const on = o.id === p.id
              return (
                <Link
                  key={o.id}
                  href={`/talim/${o.slug}`}
                  aria-current={on ? 'page' : undefined}
                  className={`press flex h-10 flex-none items-center rounded-full px-4 text-sm font-bold whitespace-nowrap ${on ? 'bg-accent text-white' : 'border border-[#E9EBEF] bg-white text-[#374151]'}`}
                >
                  {o.degree}
                </Link>
              )
            })}
          </div>
        </nav>
      )}

      {/* Asosiy ma'lumotlar */}
      <section className="px-4 pt-3.5">
        <dl className="m-0 grid grid-cols-2 gap-2.5">
          {yearsText && fact(<ClockIcon size={18} />, t('program.duration'), yearsText)}
          {fact(<SunIcon />, t('program.form'), t('program.fullTime'))}
          {p.language && fact(<GlobeIcon size={18} />, t('program.language'), p.language, true)}
          {p.quota && fact(<PeopleIcon />, t('program.quota'), p.quota, true)}
          {p.price && (
            <div
              data-reveal
              className="relative col-span-2 flex items-center gap-3 overflow-hidden rounded-2xl bg-accent p-4 text-white"
            >
              <span
                aria-hidden="true"
                className="absolute -top-10 -right-10 size-40 rounded-full bg-white/[.07]"
              />
              <span className="relative flex size-[38px] flex-none items-center justify-center rounded-[10px] bg-white/[.16]">
                <WalletIcon />
              </span>
              <span className="relative flex flex-col gap-0.5">
                <span className="text-[13px] text-white/80">{t('program.tuition')}</span>
                <span className="text-[22px] font-extrabold tracking-[-0.01em] tabular-nums">
                  {price ? price[1].trim() : p.price}
                  {price && (
                    <span className="ml-1 text-sm font-semibold text-white/85">
                      {t('common.pricePerYear')}
                    </span>
                  )}
                </span>
              </span>
            </div>
          )}
        </dl>
      </section>

      <section className={SECTION}>
        <TabHead>{t('program.about')}</TabHead>
        <div
          data-reveal
          className={`px-4 py-[18px] text-base leading-[1.6] text-[#374151] [&_p]:my-0 [&_p+p]:mt-3.5 ${CARD}`}
        >
          {about}
        </div>
      </section>

      {p.skills.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('program.learn')}</TabHead>
          <ul data-reveal className={`m-0 list-none px-4 py-1 ${CARD}`}>
            {p.skills.map((s, i) => (
              <li
                key={s.id ?? i}
                className="flex items-center gap-3 border-t border-[#E9EBEF] py-[13px] first:border-t-0"
              >
                <span className="flex size-[30px] flex-none items-center justify-center rounded-full bg-[#FDF0F2] text-accent">
                  <CheckIcon size={16} />
                </span>
                <span className="text-base leading-[1.35] font-semibold">{s.text}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {curriculum && (
        <section className={SECTION}>
          <TabHead>{t('program.curriculum')}</TabHead>
          <div data-reveal>{curriculum}</div>
        </section>
      )}

      {p.careers.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('program.careers')}</TabHead>
          <div className="grid grid-cols-2 gap-2.5">
            {p.careers.map((c, i) => (
              <div
                key={c.id ?? i}
                data-reveal
                className={`flex min-h-24 flex-col justify-between gap-2.5 rounded-[14px] p-3.5 ${CARD}`}
              >
                <span className="flex items-center justify-between">
                  <span className="flex text-accent">
                    <BriefIcon />
                  </span>
                  <span className="text-xs font-bold text-[#D1D5DB] tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </span>
                <span className="text-[15px] leading-[1.3] font-bold">{c.text}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Oxirida: qizil ariza kartasi */}
      <section className="px-4 pt-8">
        <div
          data-reveal
          className="relative flex flex-col gap-2.5 overflow-hidden rounded-[18px] bg-accent px-5 py-[22px] text-white"
        >
          <span
            aria-hidden="true"
            className="absolute -top-10 -right-10 size-40 rounded-full bg-white/[.07]"
          />
          <span className="relative text-xs font-bold tracking-[.08em] text-white/75 uppercase">
            {[p.degree, yearsText].filter(Boolean).join(' · ')}
          </span>
          <span className="relative text-[22px] leading-[1.25] font-extrabold">
            {t('program.ctaTitle')}
          </span>
          {p.exams && (
            <span className="relative text-[15px] leading-[1.55] text-white/[.88]">
              {t('program.ctaExams', { exams: p.exams })}
            </span>
          )}
          <Link
            href="/qabul#ariza"
            className="press relative mt-1.5 flex h-[50px] items-center justify-center gap-1.5 rounded-xl bg-white text-[15px] font-semibold text-accent"
          >
            {t('home.applyNow')}
            <ChevronRight size={16} />
          </Link>
          {pdf && (
            <a
              href={pdf}
              target="_blank"
              rel="noopener noreferrer"
              className="press relative flex h-[50px] items-center justify-center rounded-xl border-[1.5px] border-white/50 text-[15px] font-semibold"
            >
              {t('program.downloadPlan')}
            </a>
          )}
          {tel && (
            <a
              href={tel}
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
