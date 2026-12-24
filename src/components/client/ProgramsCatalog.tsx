'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { Link } from '@/i18n/navigation'

import { ArrowRight } from '../icons'

type Level = 'all' | 'bachelor' | 'master'
type ProgramLevel = 'bachelor' | 'master'

export type CatalogRow = {
  id: string | number
  slug: string
  title: string
  degree: string
  summary?: string | null
  years?: number | null
  language: string
  price: string
  level: ProgramLevel
}

// Planshetda davomiylik va til ustunlari yashirinadi (sig'ishi uchun)
const COLS =
  'grid grid-cols-[96px_minmax(0,1fr)_auto_44px] items-center gap-5 lap:grid-cols-[132px_minmax(0,1fr)_104px_128px_210px_44px] lap:gap-7'

/**
 * Kompyuter (≥1101px): ta'lim yo'nalishlari katalog-jadval ko'rinishida. Har yo'nalish keng
 * qator (daraja kodi, nom va izoh, muddat, til, kontrakt); Bakalavriat va Magistratura alohida
 * guruh. Tepadagi filtr (son bilan) guruhlarni saralaydi. Alohida narxlar jadvali kerak emas.
 */
export function ProgramsCatalog({ rows, note }: { rows: CatalogRow[]; note?: string | null }) {
  const t = useTranslations()
  const [level, setLevel] = useState<Level>('all')
  const count = (l: ProgramLevel) => rows.filter((r) => r.level === l).length
  const opts: { key: Level; label: string; n: number }[] = [
    { key: 'all', label: t('common.all'), n: rows.length },
    { key: 'bachelor', label: t('common.bachelor'), n: count('bachelor') },
    { key: 'master', label: t('common.master'), n: count('master') },
  ]
  const groups = (['bachelor', 'master'] as const)
    .filter((l) => level === 'all' || level === l)
    .map((l) => ({ level: l, items: rows.filter((r) => r.level === l) }))
    .filter((g) => g.items.length > 0)

  return (
    <section className="wrap flex flex-col gap-9 pt-9">
      <div className="flex items-center justify-between gap-6 max-tab:flex-col max-tab:items-stretch max-tab:gap-3 tab:max-lap:flex-col tab:max-lap:items-start tab:max-lap:gap-4">
        {/* Telefonda filtr — uchta teng tab, tagi chizilgan (ikki qatorga bo'linmaydi) */}
        <div
          role="group"
          aria-label={t('programs.filterLabel')}
          className="flex flex-wrap gap-2.5 max-tab:grid max-tab:grid-cols-3 max-tab:gap-0 max-tab:border-b max-tab:border-line"
        >
          {opts.map((o) => {
            const on = o.key === level
            return (
              <button
                key={o.key}
                type="button"
                aria-pressed={on}
                aria-controls="talim-katalog"
                onClick={() => setLevel(o.key)}
                className={`inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-[10px] px-4 text-[15px] font-bold transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-tab:-mb-px max-tab:justify-center max-tab:rounded-none max-tab:border-b-2 max-tab:px-1 ${on ? 'bg-grad text-white max-tab:border-accent max-tab:bg-transparent! max-tab:bg-none! max-tab:text-accent!' : 'bg-soft text-ink hover:bg-soft-hover max-tab:border-transparent max-tab:bg-transparent! max-tab:text-muted'}`}
              >
                {o.label}
                <span
                  className={`min-w-[22px] rounded-md px-1.5 py-0.5 text-center text-[13px] tabular-nums max-tab:hidden ${on ? 'bg-white/20' : 'bg-paper text-muted'}`}
                >
                  {o.n}
                </span>
              </button>
            )
          })}
        </div>
        {note && <span className="text-sm text-subtle max-tab:text-[13px]">{note}</span>}
      </div>

      <div id="talim-katalog" className="flex flex-col gap-10">
        <div
          aria-hidden="true"
          className={`${COLS} rounded-[10px] bg-soft px-7 py-3.5 text-[13px] max-tab:hidden font-semibold tracking-[.04em] text-subtle uppercase`}
        >
          <span>{t('programs.colDegree')}</span>
          <span>{t('programs.colProgram')}</span>
          <span className="max-lap:hidden">{t('programs.mDuration')}</span>
          <span className="max-lap:hidden">{t('programs.colLanguage')}</span>
          <span className="text-right">{t('programs.mTuition')}</span>
          <span />
        </div>
        {groups.map((g) => (
          <section key={g.level} className="flex flex-col">
            <div className="flex items-baseline gap-3.5 px-7 pb-3.5 max-tab:px-0">
              <h2 className="m-0 text-[28px] font-extrabold tracking-[-.015em] text-ink max-tab:font-bold">
                {g.level === 'master' ? t('common.master') : t('common.bachelor')}
              </h2>
              <span className="text-[15px] font-semibold text-subtle max-tab:text-[13px]">
                {t('programs.mCount', { count: g.items.length })}
              </span>
            </div>
            <ul className="m-0 list-none p-0">
              {g.items.map((r) => (
                <li key={r.id} className="border-t border-line">
                  <Link
                    href={`/talim/${r.slug}`}
                    className={`${COLS} group rounded-[10px] px-7 py-[26px] max-tab:grid-cols-[minmax(0,1fr)_44px] max-tab:gap-x-3 max-tab:gap-y-2.5 max-tab:px-0 max-tab:py-5 transition-colors duration-150 ease-out hover:bg-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
                  >
                    <span className="justify-self-start rounded-md bg-tint px-3 py-1.5 text-[15px] font-bold max-tab:col-start-1 max-tab:row-start-1 max-tab:px-2.5 max-tab:py-1 max-tab:text-[13px]">
                      <span className="text-grad">{r.degree}</span>
                    </span>
                    {/* Telefonda: kod, keyin nom va izoh to'liq kenglikda, pastda narx va strelka */}
                    <span className="flex min-w-0 flex-col gap-1.5 max-tab:col-span-2 max-tab:row-start-2">
                      <span className="text-[21px] leading-[1.25] font-bold text-ink max-tab:text-base tab:max-lap:text-lg">
                        {r.title}
                      </span>
                      {r.summary && (
                        <span className="text-[15px] leading-[1.55] text-muted">{r.summary}</span>
                      )}
                    </span>
                    <span className="text-base font-bold text-ink max-lap:hidden">
                      {r.years ? `${r.years} ${t('common.years')}` : '—'}
                    </span>
                    <span className="text-base font-bold text-ink max-lap:hidden">
                      {r.language}
                    </span>
                    <span className="text-right text-base font-bold text-ink tabular-nums tab:max-lap:max-w-[120px] tab:max-lap:justify-self-end max-tab:col-start-1 max-tab:row-start-3 max-tab:text-left max-tab:text-[15px]">
                      {r.price}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex size-11 items-center justify-center rounded-full bg-soft text-ink transition-colors max-tab:col-start-2 max-tab:row-start-3 duration-150 ease-out group-hover:bg-grad group-hover:text-white"
                    >
                      <ArrowRight width={18} height={18} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
