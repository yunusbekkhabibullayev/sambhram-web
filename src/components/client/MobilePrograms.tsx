'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import roundLogo from '@/assets/sambhram-round.webp'
import { Link } from '@/i18n/navigation'
import { telHref } from '@/lib/format'

import { ChevronRight } from '../icons'
import { TabHead } from '../MobileAdmission'

export type MobileProgram = {
  slug: string
  title: string
  degree: string
  level: 'bachelor' | 'master'
  years?: number | null
  summary?: string | null
  /** Faqat haqiqiy til ("[Ingliz / O'zbek]" kabi namunalar olib tashlangan) */
  language?: string | null
  /** "17 000 000 so‘m / yil" kabi to'liq narx yoki bo'sh */
  price?: string | null
}

type Level = 'all' | MobileProgram['level']

const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'

/**
 * Telefondagi "Ta'lim yo'nalishlari" sahifasi (≤720px), Universitet sahifasi uslubida: yo'l qatori
 * va bosh karta, daraja bo'yicha uch bo'lakli tanlov, har bir yo'nalish oq kartada (daraja yorlig'i,
 * kod, nom, tavsif, muddat va "Batafsil"), kontrakt narxlari qatorlarda, qizil ariza kartasi.
 * Planshet va kompyuterda ko'rsatilmaydi.
 */
export function MobilePrograms({
  programs,
  phone,
}: {
  programs: MobileProgram[]
  phone?: string | null
}) {
  const t = useTranslations()
  const [level, setLevel] = useState<Level>('all')
  const title = t.raw('titles.programs') as string[]
  const unit = t('common.pricePerYear')
  const [durUnit, durMode] = t('programs.fullTime')
    .split('·')
    .map((s) => s.trim())
  // "17 000 000 so‘m / yil" → raqam va birlik alohida
  const price = (p?: string | null) => {
    if (!p) return { num: t('common.tbd'), unit: '' }
    const m = p.trim().match(/^([\d\s  .,]+)\s*so[‘’'`ʻ]?m\s*\/\s*yil$/i)
    return m ? { num: m[1].trim(), unit } : { num: p, unit: '' }
  }
  const levelLabel = (l: MobileProgram['level']) =>
    l === 'master' ? t('common.master') : t('common.bachelor')
  const shown = level === 'all' ? programs : programs.filter((p) => p.level === level)
  const tel = phone ? telHref(phone) : undefined

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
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
          <span className="text-[#6B7280]">{t('nav.programs')}</span>
        </nav>
      </div>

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
              {t('nav.programs')}
            </span>
          </div>
          <div
            role="heading"
            aria-level={1}
            data-reveal
            className="m-0 text-[27px] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
          >
            {title[0]}
            <span className="text-accent">{title[1]}</span>
          </div>
          <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
            {t('programs.lead')}
          </p>
        </div>
      </section>

      {/* Daraja bo'yicha saralash: uch bo'lakli tanlov */}
      <div className="px-4 pt-4">
        <div
          role="group"
          aria-label={t('programs.filterLabel')}
          data-reveal
          className={`flex gap-1 rounded-[14px] p-1 ${CARD}`}
        >
          {(
            [
              ['all', t('common.all')],
              ['bachelor', t('common.bachelor')],
              ['master', t('common.master')],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={level === v}
              onClick={() => setLevel(v)}
              className={`press h-[42px] flex-1 cursor-pointer rounded-[10px] text-sm font-bold transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${level === v ? 'bg-accent text-white' : 'text-[#374151]'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Yo'nalishlar */}
      <section className="flex flex-col gap-3 px-4 pt-3.5">
        {shown.map((p) => (
          <Link
            key={p.slug}
            href={`/talim/${p.slug}`}
            className={`press flex flex-col gap-2.5 p-4 ${CARD}`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#FDF0F2] px-[9px] py-1 text-xs font-bold tracking-[.06em] text-accent uppercase">
                {levelLabel(p.level)}
              </span>
              <span className="text-sm font-extrabold">{p.degree}</span>
            </span>
            <span className="text-[19px] leading-[1.3] font-bold text-balance">{p.title}</span>
            {p.summary && (
              <span className="text-[15px] leading-[1.55] text-[#6B7280] text-justify hyphens-auto">
                {p.summary}
              </span>
            )}
            <span className="mt-0.5 flex items-center justify-between gap-3 border-t border-[#E9EBEF] pt-3">
              {p.years ? (
                <span className="flex items-center gap-2.5">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-[#FDF0F2] text-[22px] font-extrabold text-accent tabular-nums">
                    {p.years}
                  </span>
                  <span className="text-sm leading-[1.3] text-[#6B7280]">
                    {durUnit}
                    {durMode && (
                      <>
                        <br />
                        {durMode}
                      </>
                    )}
                  </span>
                </span>
              ) : (
                <span />
              )}
              <span className="flex h-[42px] items-center gap-1.5 rounded-xl bg-accent px-4 text-sm font-semibold text-white">
                {t('common.more')}
                <ChevronRight size={15} />
              </span>
            </span>
          </Link>
        ))}
      </section>

      {/* Kontrakt narxlari */}
      <section id="narxlar" className="flex scroll-mt-[96px] flex-col gap-3.5 px-4 pt-8">
        <TabHead>{t('programs.tuitionTitle')}</TabHead>
        <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
          {t('programs.tuitionLead')}
        </p>
        <div data-reveal className={`px-4 py-0.5 ${CARD}`}>
          {programs.map((p) => {
            const pr = price(p.price)
            return (
              <Link
                key={p.slug}
                href={`/talim/${p.slug}`}
                className="press flex flex-col gap-1.5 border-t border-[#E9EBEF] py-3.5 first:border-t-0"
              >
                <span className="text-[15px] leading-[1.4] font-bold">{p.title}</span>
                <span className="flex items-baseline justify-between gap-2.5">
                  <span className="text-[13px] text-[#6B7280]">
                    {[p.degree, p.language].filter(Boolean).join(' · ')}
                  </span>
                  <span className="text-base font-extrabold whitespace-nowrap text-accent tabular-nums">
                    {pr.num}
                    {pr.unit && (
                      <span className="ml-1 text-[13px] font-semibold text-[#6B7280]">
                        {pr.unit}
                      </span>
                    )}
                  </span>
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
          className="relative flex flex-col gap-2.5 overflow-hidden rounded-[18px] bg-accent px-5 py-[22px] text-white"
        >
          <span
            aria-hidden="true"
            className="absolute -top-10 -right-10 size-40 rounded-full bg-white/[.07]"
          />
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
