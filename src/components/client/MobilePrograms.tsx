'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

import roundLogo from '@/assets/sambhram-round.png'
import { Link } from '@/i18n/navigation'

import { ArrowRight, ChevronLeft, ChevronRight, ClockIcon, GlobeIcon } from '../icons'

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

const BOX = 'rounded-[18px] border border-[#EEF0F3] bg-white'

const Wallet = () => (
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
    <rect x="2" y="6" width="20" height="14" rx="2" />
    <path d="M2 10h20M16 15h2" />
  </svg>
)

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

/** Ma'lumot qatori: pushti belgi katagi, kichik izoh va qalin qiymat */
function Info({ icon, cap, value }: { icon: React.ReactNode; cap: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#EEF0F3] bg-white p-3">
      <span className="flex size-[38px] flex-none items-center justify-center rounded-[10px] bg-[#FDF0F2] text-accent">
        {icon}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[11px] font-bold tracking-[.06em] text-[#9CA3AF] uppercase">
          {cap}
        </span>
        <span className="text-[15px] font-extrabold tabular-nums">{value}</span>
      </span>
    </div>
  )
}

/**
 * Telefondagi "Ta'lim yo'nalishlari" sahifasi (≤720px), karsu.uz "Fakultetlar" bo'limi uslubida:
 * sarlavha kartasi, tartib raqamli yo'nalish tanlovi va tanlangan yo'nalish kartasi,
 * darajalar bo'yicha kodli ro'yxat, kontrakt narxlari va ariza kartasi.
 * Planshet va kompyuterda ko'rsatilmaydi.
 */
export function MobilePrograms({ programs }: { programs: MobileProgram[] }) {
  const t = useTranslations()
  const [sel, setSel] = useState(0)
  const pills = useRef<HTMLDivElement>(null)
  const n = programs.length
  const nb = programs.filter((p) => p.level === 'bachelor').length
  const unit = t('common.pricePerYear')
  // "17 000 000 so‘m / yil" → raqam va birlik alohida
  const price = (p?: string | null) => {
    if (!p) return { num: t('common.tbd'), unit: '' }
    const m = p.trim().match(/^([\d\s  .,]+)\s*so[‘’'`ʻ]?m\s*\/\s*yil$/i)
    return m ? { num: m[1].trim(), unit } : { num: p, unit: '' }
  }
  const levelLabel = (l: MobileProgram['level']) =>
    l === 'master' ? t('common.master') : t('common.bachelor')

  // Tanlangan tugma gorizontal ro'yxatda ko'rinib tursin (sahifa vertikal surilmaydi)
  useEffect(() => {
    const box = pills.current
    const el = box?.children[sel] as HTMLElement | undefined
    if (!box || !el) return
    const left = el.offsetLeft - box.offsetLeft - 14
    const right = left + el.offsetWidth + 28
    if (left < box.scrollLeft || right > box.scrollLeft + box.clientWidth) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      box.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' })
    }
  }, [sel])

  const cur = programs[sel]
  const curPrice = cur ? price(cur.price) : null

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
          <span className="text-[#6B7280]">{t('nav.programs')}</span>
        </nav>
      </div>

      {/* Sarlavha kartasi: nom, qisqa matn, darajalar soni */}
      <section className="px-4 pt-4">
        <div className={`flex flex-col gap-4 px-4 py-[18px] ${BOX} rounded-[20px]`}>
          <h1
            data-reveal
            className="m-0 text-[28px] leading-[1.1] font-black tracking-[-0.02em] text-balance"
          >
            {(t.raw('titles.programs') as string[]).join(' ')}
          </h1>
          <p data-reveal className="m-0 text-[15px] leading-[1.6] text-[#4B5563] text-pretty">
            {t('programs.lead')}
          </p>
          <div data-reveal className="flex gap-2">
            {[
              [nb, t('common.bachelor')],
              [n - nb, t('common.master')],
            ].map(([c, l]) => (
              <div
                key={l}
                className="flex flex-1 flex-col items-center gap-1 rounded-[14px] border border-[#EEF0F3] bg-white px-2 py-3.5"
              >
                <span className="text-[28px] leading-none font-black text-accent tabular-nums">
                  {c}
                </span>
                <span className="text-[11px] font-extrabold tracking-[.08em] text-[#6B7280] uppercase">
                  {l}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Yo'nalishlar: tartib raqamli tanlov va tanlangan yo'nalish kartasi */}
      {cur && curPrice && (
        <section className="flex flex-col gap-3.5 px-4 pt-8">
          <TabHead>{t('programs.mList')}</TabHead>
          <div data-reveal className={`flex flex-col gap-3 p-3.5 ${BOX}`}>
            <div className="flex items-center justify-between">
              <span
                aria-live="polite"
                className="rounded-full bg-[#F3F4F6] px-3 py-1.5 text-[13px] font-extrabold text-[#374151] tabular-nums"
              >
                {sel + 1} / {n}
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  aria-label={t('programs.mPrev')}
                  onClick={() => setSel((sel + n - 1) % n)}
                  className="press flex size-10 cursor-pointer items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-white"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  aria-label={t('programs.mNext')}
                  onClick={() => setSel((sel + 1) % n)}
                  className="press flex size-10 cursor-pointer items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-white"
                >
                  <ChevronRight size={16} />
                </button>
              </span>
            </div>
            <div
              ref={pills}
              className="-mx-3.5 flex gap-2 overflow-x-auto px-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {programs.map((p, i) => {
                const on = i === sel
                return (
                  <button
                    key={p.slug}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSel(i)}
                    className={`press flex h-14 flex-none cursor-pointer items-center gap-2.5 rounded-[14px] border-[1.5px] pr-3.5 pl-2 transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${on ? 'border-accent bg-accent text-white' : 'border-[#E5E7EB] bg-white text-[#111827]'}`}
                  >
                    <span
                      className={`flex size-[38px] items-center justify-center rounded-[10px] text-[13px] font-extrabold tabular-nums ${on ? 'bg-white/[.18]' : 'bg-[#F3F4F6]'}`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-extrabold whitespace-nowrap">{p.degree}</span>
                    {on && <ChevronRight size={14} />}
                  </button>
                )
              })}
            </div>
          </div>

          <div
            data-reveal
            className={`relative flex flex-col gap-4 overflow-hidden px-4 pt-[22px] pb-4 ${BOX} rounded-[20px]`}
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#7E0D1F,#B3132B_60%,#F6CDD4)]"
            />
            <div className="flex items-center gap-3">
              <span className="size-[52px] flex-none rounded-full bg-white p-0.5 shadow-[0_2px_8px_rgba(17,24,39,.15)]">
                <Image
                  src={roundLogo}
                  alt=""
                  width={48}
                  height={48}
                  className="size-full rounded-full object-cover"
                />
              </span>
              <span className="flex min-w-0 flex-col gap-[3px]">
                <span className="text-[11px] font-extrabold tracking-[.12em] text-accent uppercase">
                  {levelLabel(cur.level)} · <span className="normal-case">{cur.degree}</span>
                </span>
                <span className="text-[19px] leading-[1.25] font-black tracking-[-0.01em] text-balance">
                  {cur.title}
                </span>
              </span>
            </div>
            {cur.summary && (
              <p className="m-0 text-sm leading-[1.6] text-[#4B5563]">{cur.summary}</p>
            )}
            <div className="flex flex-col gap-2">
              {cur.years ? (
                <Info
                  icon={<ClockIcon size={18} />}
                  cap={t('programs.mDuration')}
                  value={`${cur.years} ${t('programs.fullTime')}`}
                />
              ) : null}
              <Info
                icon={<GlobeIcon size={18} />}
                cap={t('programs.colLanguage')}
                value={cur.language}
              />
              <Info
                icon={<Wallet />}
                cap={t('programs.mTuition')}
                value={curPrice.unit ? `${curPrice.num} ${curPrice.unit}` : curPrice.num}
              />
            </div>
            <Link
              href={`/talim/${cur.slug}`}
              className="press flex h-[50px] items-center justify-center gap-2 rounded-xl bg-accent text-[15px] font-extrabold text-white"
            >
              {t('common.more')}
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      )}

      {/* Barcha yo'nalishlar: darajalar bo'yicha, har biri oldida pushti kod belgisi */}
      <section className="flex flex-col gap-3.5 px-4 pt-8">
        <TabHead>{t('programs.mAll')}</TabHead>
        <div data-reveal className={`flex flex-col gap-[18px] p-4 ${BOX}`}>
          {(['bachelor', 'master'] as const).map((lv, gi) => {
            const items = programs.filter((p) => p.level === lv)
            if (!items.length) return null
            return (
              <div
                key={lv}
                className={`flex flex-col gap-2 ${gi ? 'border-t border-[#F0F1F4] pt-[18px]' : ''}`}
              >
                <span className="flex items-center gap-2 text-xs font-extrabold tracking-[.1em] text-[#6B7280] uppercase">
                  {levelLabel(lv)}
                  <span className="rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[#374151] tabular-nums">
                    {items.length}
                  </span>
                </span>
                {items.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/talim/${p.slug}`}
                    className="press flex items-center gap-2.5 rounded-xl border border-[#EEF0F3] bg-white py-1.5 pr-3 pl-1.5"
                  >
                    <span className="min-w-[72px] flex-none rounded-lg bg-[#FDF0F2] px-2 py-1.5 text-center text-xs font-extrabold text-accent">
                      {p.degree}
                    </span>
                    <span className="min-w-0 flex-1 text-sm leading-[1.35] font-semibold">
                      {p.title}
                    </span>
                    <ChevronRight size={16} className="flex-none text-[#D1D5DB]" />
                  </Link>
                ))}
              </div>
            )
          })}
        </div>
      </section>

      {/* Kontrakt narxlari */}
      <section id="narxlar" className="flex scroll-mt-[96px] flex-col gap-3.5 px-4 pt-8">
        <TabHead>{t('programs.tuitionTitle')}</TabHead>
        <div data-reveal className={`px-4 py-1 ${BOX}`}>
          <p className="m-0 mt-3 mb-1 text-[13px] text-[#6B7280]">{t('programs.tuitionLead')}</p>
          {programs.map((p) => {
            const pr = price(p.price)
            return (
              <Link
                key={p.slug}
                href={`/talim/${p.slug}`}
                className="press flex items-center gap-3 border-t border-[#F0F1F4] py-3.5 first-of-type:border-t-0"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                  <span className="text-[15px] font-extrabold">{p.degree}</span>
                  <span className="text-xs text-[#6B7280]">
                    {p.title} · {p.language}
                  </span>
                </span>
                <span className="flex flex-none flex-col items-end">
                  <span className="text-base font-black whitespace-nowrap text-accent tabular-nums">
                    {pr.num}
                  </span>
                  {pr.unit && <span className="text-[11px] text-[#9CA3AF]">{pr.unit}</span>}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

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
