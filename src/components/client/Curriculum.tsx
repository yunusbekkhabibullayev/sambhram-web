'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

export type Year = { year: number; courses: { name: string; credits?: string | null }[] }

export function Curriculum({ years }: { years: Year[] }) {
  const t = useTranslations('program')
  const sorted = [...years].sort((a, b) => a.year - b.year)
  const [active, setActive] = useState(sorted[0]?.year ?? 1)
  const current = sorted.find((y) => y.year === active)
  if (!sorted.length) return null
  return (
    <>
      <div role="group" aria-label={t('chooseCourse')} className="mb-5 flex flex-wrap gap-2.5">
        {sorted.map((y) => (
          <button
            key={y.year}
            type="button"
            className="chip"
            aria-pressed={y.year === active}
            onClick={() => setActive(y.year)}
          >
            {t('course', { n: y.year })}
          </button>
        ))}
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-3 p-0">
        {current?.courses.map((c, i) => (
          <li
            key={i}
            className="flex justify-between gap-3 rounded-[10px] border border-line px-5 py-[18px] text-lg"
          >
            <span className="font-semibold">{c.name}</span>
            {c.credits && (
              <span className="flex-none text-subtle">
                {c.credits.startsWith('[') ? c.credits : `${c.credits} ${t('credits')}`}
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
