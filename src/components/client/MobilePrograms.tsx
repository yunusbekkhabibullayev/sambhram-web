'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { Link } from '@/i18n/navigation'

import { ArrowRight } from '../icons'

type Level = 'all' | 'bachelor' | 'master'

export type MobileProgram = {
  slug: string
  title: string
  degree: string
  level: 'bachelor' | 'master'
  years?: number | null
  summary?: string | null
  language: string
  /** "17 000 000 so‘m / yil" kabi to'liq narx yoki bo'sh */
  price?: string | null
}

const EYEBROW = 'text-xs font-bold tracking-[.12em] text-accent uppercase'
const BOX = 'rounded-[18px] border border-[#EEF0F3] bg-white'
const PILL =
  'inline-flex h-[30px] items-center gap-1.5 rounded-full bg-[#F3F4F6] px-2.5 text-xs font-semibold text-[#374151]'

const Clock = () => (
  <svg
    aria-hidden="true"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)
const Globe = () => (
  <svg
    aria-hidden="true"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </svg>
)

/**
 * Telefondagi "Ta'lim yo'nalishlari" sahifasi (≤720px): banner, yopishib turadigan daraja
 * filtri, yo'nalish kartalari, kontrakt narxlari va ariza kartasi. Filtr kartalarni ham,
 * narxlarni ham birga saralaydi. Planshet va kompyuterda ko'rsatilmaydi.
 */
export function MobilePrograms({ programs }: { programs: MobileProgram[] }) {
  const t = useTranslations()
  const [level, setLevel] = useState<Level>('all')
  const shown = programs.filter((p) => level === 'all' || p.level === level)
  const nb = programs.filter((p) => p.level === 'bachelor').length
  const nm = programs.length - nb
  const opts: { key: Level; label: string }[] = [
    { key: 'all', label: t('common.all') },
    { key: 'bachelor', label: t('common.bachelor') },
    { key: 'master', label: t('common.master') },
  ]
  const idx = opts.findIndex((o) => o.key === level)
  const title = t.raw('titles.programs') as string[]
  const unit = t('common.pricePerYear')
  // "17 000 000 so‘m / yil" → raqam va birlik alohida (raqam yo'g'on, birlik ostida kichik)
  const price = (p?: string | null) => {
    if (!p) return { num: t('common.tbd'), unit: '' }
    const m = p.trim().match(/^([\d\s  .,]+)\s*so[‘’'`ʻ]?m\s*\/\s*yil$/i)
    return m ? { num: m[1].trim(), unit } : { num: p, unit: '' }
  }
  const levelLabel = (l: MobileProgram['level']) =>
    l === 'master' ? t('common.master') : t('common.bachelor')

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      {/* Banner: sahifada rasm yo'q, shuning uchun to'q qizil gradient va xira katta raqam */}
      <section className="relative flex flex-col gap-3.5 overflow-hidden bg-[linear-gradient(160deg,#5C0814_0%,#7E0D1F_55%,#B3132B_100%)] px-4 pt-9 pb-7 text-white">
        <span
          aria-hidden="true"
          className="absolute -top-[26px] -right-[18px] text-[200px] leading-none font-black tracking-[-0.05em] text-white/[.06] tabular-nums"
        >
          {String(programs.length).padStart(2, '0')}
        </span>
        <nav
          data-reveal
          aria-label={t('common.home')}
          className="relative flex items-center gap-1.5 text-xs font-semibold text-white/75"
        >
          <Link href="/">{t('common.home')}</Link>
          <span aria-hidden="true">/</span>
          <span className="text-white">{t('nav.programs')}</span>
        </nav>
        <h1 className="relative m-0 text-4xl leading-[1.05] font-black tracking-[-0.03em]">
          {title.map((p, i) => (
            <span key={i} data-reveal className="block">
              {p}
            </span>
          ))}
        </h1>
        <p
          data-reveal
          className="relative m-0 text-[15px] leading-[1.6] text-white/[.82] text-pretty"
        >
          {t('programs.lead')}
        </p>
        <div data-reveal className="relative mt-1 flex gap-2">
          {[
            [nb, t('common.bachelor')],
            [nm, t('common.master')],
          ].map(([n, l]) => (
            <span
              key={l}
              className="flex items-baseline gap-1.5 rounded-xl border border-white/[.16] bg-white/10 px-3 py-2"
            >
              <b className="text-xl font-black tabular-nums">{n}</b>
              <span className="text-xs text-white/80">{l}</span>
            </span>
          ))}
        </div>
      </section>

      {/* Daraja filtri: sarlavha ostida yopishib turadi, oq ajratgich tanlanganiga suriladi */}
      <div className="sticky top-[72px] z-30 border-b border-[#EEF0F3] bg-[#F8FAFC]/[.92] px-4 py-3 backdrop-blur-[10px]">
        <div
          data-reveal
          role="group"
          aria-label={t('programs.filterLabel')}
          className="relative grid grid-cols-3 rounded-[14px] bg-[#EEF0F3] p-1"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-1 left-1 w-[calc((100%-8px)/3)] rounded-[10px] bg-white shadow-[0_1px_3px_rgba(17,24,39,.12)] transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(${idx * 100}%)` }}
          />
          {opts.map((o) => (
            <button
              key={o.key}
              type="button"
              aria-pressed={o.key === level}
              onClick={() => setLevel(o.key)}
              className={`press relative h-10 cursor-pointer rounded-[10px] text-[13px] font-bold transition-colors duration-200 ${o.key === level ? 'text-[#111827]' : 'text-[#6B7280]'}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* Yo'nalishlar: har biri alohida karta. Filtr almashganda kartalar qaytadan chiqadi */}
      <section data-stagger className="flex flex-col gap-3 px-4 pt-6">
        {shown.map((p) => {
          const pr = price(p.price)
          return (
            <Link
              key={`${level}-${p.slug}`}
              href={`/talim/${p.slug}`}
              data-reveal
              className={`press flex flex-col gap-3 p-[18px] ${BOX}`}
            >
              <span className="flex items-center justify-between gap-2.5">
                <span
                  className={`text-[11px] font-extrabold tracking-[.1em] uppercase ${p.level === 'master' ? 'text-[#7E0D1F]' : 'text-accent'}`}
                >
                  {levelLabel(p.level)}
                </span>
                <span className="rounded-lg bg-[#FDF0F2] px-2.5 py-[5px] text-[13px] font-black tracking-[-0.01em] text-accent">
                  {p.degree}
                </span>
              </span>
              <span className="flex flex-col gap-1.5">
                <span className="text-[19px] leading-[1.25] font-extrabold tracking-[-0.01em] text-balance">
                  {p.title}
                </span>
                {p.summary && (
                  <span className="line-clamp-3 text-sm leading-[1.55] text-[#4B5563]">
                    {p.summary}
                  </span>
                )}
              </span>
              <span className="flex flex-wrap gap-1.5">
                {p.years ? (
                  <span className={`${PILL} tabular-nums`}>
                    <Clock />
                    {p.years} {t('programs.fullTime')}
                  </span>
                ) : null}
                <span className={PILL}>
                  <Globe />
                  {p.language}
                </span>
              </span>
              <span className="flex items-center justify-between border-t border-[#EEF0F3] pt-3">
                <span className="flex flex-col gap-0.5">
                  <span className="text-[17px] font-black tracking-[-0.01em] tabular-nums">
                    {pr.num}
                  </span>
                  {pr.unit && <span className="text-[11px] text-[#6B7280]">{pr.unit}</span>}
                </span>
                <span className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-accent px-3.5 text-[13px] font-extrabold text-white">
                  {t('common.more')}
                  <ArrowRight size={15} />
                </span>
              </span>
            </Link>
          )
        })}
      </section>

      {/* Kontrakt narxlari: jadval o'rniga ixcham qatorlar */}
      <section
        id="narxlar"
        data-stagger
        className="flex scroll-mt-[136px] flex-col gap-5 px-4 pt-10"
      >
        <div className="flex flex-col gap-2">
          <span data-reveal className={EYEBROW}>
            {t('programs.mCount', { count: shown.length })}
          </span>
          <h2
            data-reveal
            className="m-0 text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]"
          >
            {t('programs.tuitionTitle')}
          </h2>
          <p className="m-0 mt-0.5 text-sm leading-normal text-[#6B7280]">
            {t('programs.tuitionLead')}
          </p>
        </div>
        <div data-reveal className={`px-4 py-1 ${BOX}`}>
          {shown.map((p) => {
            const pr = price(p.price)
            return (
              <Link
                key={`${level}-${p.slug}`}
                href={`/talim/${p.slug}`}
                data-reveal
                className="press flex items-center gap-3 border-t border-[#EEF0F3] py-3.5 first:border-t-0"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                  <span className="text-xs font-black text-accent">{p.degree}</span>
                  <span className="text-sm leading-[1.3] font-bold">{p.title}</span>
                  <span className="text-xs text-[#6B7280]">{p.language}</span>
                </span>
                <span className="flex flex-none flex-col gap-px text-right">
                  <span className="text-[15px] font-black tabular-nums">{pr.num}</span>
                  {pr.unit && <span className="text-[11px] text-[#6B7280]">{pr.unit}</span>}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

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
