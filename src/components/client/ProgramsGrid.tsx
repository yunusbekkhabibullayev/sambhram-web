'use client'

import { useTranslations } from 'next-intl'
import { useState, type ReactNode } from 'react'

import { Link } from '@/i18n/navigation'

import { ProgramCard, type ProgramItem } from '../cards'

type Level = 'all' | 'bachelor' | 'master'
type ProgramLevel = 'bachelor' | 'master'

export type TuitionRow = {
  id: string | number
  slug: string
  title: string
  degree: string
  language: string
  price: string
  level: ProgramLevel
}

/**
 * Ta'lim yo'nalishlari va kontrakt narxlari: tepadagi daraja filtri (Barchasi / Bakalavriat /
 * Magistratura) ham kartalarni, ham narxlar jadvalini bir vaqtda saralaydi.
 * `tuitionHead` — jadval sarlavhasi va izohi, `children` — jadval ostidagi blok (grantlar).
 */
export function ProgramsGrid({
  items,
  rows,
  tuitionHead,
  children,
}: {
  items: (ProgramItem & { level: ProgramLevel })[]
  rows: TuitionRow[]
  tuitionHead: ReactNode
  children?: ReactNode
}) {
  const t = useTranslations()
  const [level, setLevel] = useState<Level>('all')
  const match = (l: ProgramLevel) => level === 'all' || l === level
  const shown = items.filter((p) => match(p.level))
  const shownRows = rows.filter((r) => match(r.level))
  const opts: { key: Level; label: string }[] = [
    { key: 'all', label: t('common.all') },
    { key: 'bachelor', label: t('common.bachelor') },
    { key: 'master', label: t('common.master') },
  ]
  return (
    <>
      <section className="wrap pt-10">
        <div
          role="group"
          aria-label={t('programs.filterLabel')}
          className="mb-6 flex flex-wrap gap-2.5 max-tab:-mx-4 max-tab:flex-nowrap max-tab:overflow-x-auto max-tab:px-4 max-tab:[scrollbar-width:none] max-tab:[&>*]:flex-none"
        >
          {opts.map((o) => (
            <button
              key={o.key}
              type="button"
              className="chip"
              aria-pressed={o.key === level}
              aria-controls="narxlar-jadval"
              onClick={() => setLevel(o.key)}
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-4">
          {shown.map((p) => (
            <ProgramCard
              key={p.slug}
              p={p}
              yearsLabel={t('programs.fullTime')}
              moreLabel={t('common.more')}
            />
          ))}
        </div>
      </section>

      <section id="narxlar" className="wrap section scroll-mt-6">
        {tuitionHead}
        <div id="narxlar-jadval" className="overflow-x-auto rounded-[20px] border border-line">
          <table className="w-full min-w-[640px] border-collapse text-[15px]">
            <thead>
              <tr className="bg-soft text-left">
                <th className="px-5 py-4 font-bold">{t('programs.colProgram')}</th>
                <th className="px-5 py-4 font-bold">{t('programs.colDegree')}</th>
                <th className="px-5 py-4 font-bold">{t('programs.colLanguage')}</th>
                <th className="px-5 py-4 text-right font-bold">{t('programs.colPrice')}</th>
              </tr>
            </thead>
            <tbody>
              {shownRows.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="px-5 py-1.5 font-semibold">
                    <Link href={`/talim/${r.slug}`} className="inline-flex min-h-11 items-center">
                      {r.title}
                    </Link>
                  </td>
                  <td className="px-5 py-4">{r.degree}</td>
                  <td className="px-5 py-4">{r.language}</td>
                  <td className="px-5 py-4 text-right font-bold">{r.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {children}
      </section>
    </>
  )
}
