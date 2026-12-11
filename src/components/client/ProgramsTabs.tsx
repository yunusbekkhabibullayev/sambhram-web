'use client'

import { useState } from 'react'

import { ChevronRight } from '@/components/icons'
import { Link } from '@/i18n/navigation'

export type ProgramTabItem = {
  id: number
  slug: string
  title: string
  degree: string
  level: 'bachelor' | 'master'
  years: number
  price?: string | null
}

/**
 * Telefondagi yo'nalishlar ro'yxati: yuqorida Bakalavriat/Magistratura almashtirgichi,
 * ostida ixcham kartalar (muddat, daraja, nomi va narxi).
 */
export function ProgramsTabs({
  items,
  labels,
}: {
  items: ProgramTabItem[]
  labels: { bachelor: string; master: string; years: string }
}) {
  const [level, setLevel] = useState<'bachelor' | 'master'>('bachelor')
  const levels = (['bachelor', 'master'] as const).filter((l) => items.some((p) => p.level === l))
  const shown = items.filter((p) => p.level === level)

  return (
    <div className="flex flex-col gap-3.5">
      {levels.length > 1 && (
        <div data-reveal className="grid grid-cols-2 rounded-2xl bg-[#e8e8ec] p-1">
          {levels.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => setLevel(l)}
              className={`h-11 cursor-pointer rounded-xl text-sm font-bold transition-[background-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${level === l ? 'bg-white text-ink shadow-[0_1px_3px_rgba(0,0,0,.1)]' : 'text-muted'}`}
            >
              {labels[l]}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-2.5">
        {shown.map((p) => (
          <Link
            key={p.id}
            href={`/talim/${p.slug}`}
            className="press flex items-center gap-3.5 rounded-[20px] bg-white p-3.5"
          >
            <span className="flex size-14 flex-none flex-col items-center justify-center rounded-2xl bg-[#f4f4f6] leading-none">
              <span className="text-[22px] font-extrabold text-accent">{p.years}</span>
              <span className="mt-[3px] text-xs font-semibold text-subtle">{labels.years}</span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-xs font-extrabold tracking-[.04em] text-accent uppercase">
                {p.degree}
              </span>
              <span className="text-[15px] leading-[1.3] font-bold text-ink">{p.title}</span>
              {p.price && <span className="text-[13px] font-medium text-subtle">{p.price}</span>}
            </span>
            <ChevronRight size={20} className="flex-none text-[#a0a0a8]" />
          </Link>
        ))}
      </div>
    </div>
  )
}
