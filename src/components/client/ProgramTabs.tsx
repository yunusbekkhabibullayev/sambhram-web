'use client'

import { useRef, useState, type KeyboardEvent } from 'react'

import { ArrowRight } from '@/components/icons'
import { Link } from '@/i18n/navigation'

export type ProgramTab = {
  id: string | number
  code: string
  title: string
  summary?: string | null
  href: string
  years: string
  level: string
}

/**
 * Telefon: dasturlar kodlari suriladigan qatorda (tablar), ostida tanlangan dastur kartasi.
 * Butun karta dastur sahifasiga olib boradi. Karta almashganda matn qisqa va yumshoq chiqadi.
 */
export function ProgramTabs({ items, label }: { items: ProgramTab[]; label: string }) {
  const [i, setI] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  if (!items.length) return null
  const p = items[i]

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length
    setI(n)
    tabs.current[n]?.focus()
    tabs.current[n]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        role="tablist"
        aria-label={label}
        className="hscroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
      >
        {items.map((x, n) => {
          const on = n === i
          return (
            <button
              key={x.id}
              ref={(el) => {
                tabs.current[n] = el
              }}
              id={`prog-tab-${x.id}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="prog-panel"
              tabIndex={on ? 0 : -1}
              onKeyDown={onKey}
              onClick={(e) => {
                setI(n)
                e.currentTarget.scrollIntoView({
                  block: 'nearest',
                  inline: 'nearest',
                  behavior: 'smooth',
                })
              }}
              className={`press flex h-12 items-center rounded-xl px-[18px] text-[15px] font-bold whitespace-nowrap ${on ? 'bg-grad text-white shadow-[0_6px_14px_-6px_rgba(179,19,43,.5)]' : 'border border-line bg-white text-ink'}`}
            >
              {x.code}
            </button>
          )
        })}
      </div>
      <div id="prog-panel" role="tabpanel" aria-labelledby={`prog-tab-${p.id}`}>
        <Link
          key={p.id}
          href={p.href}
          className="press prog-in grid grid-cols-[minmax(0,1fr)_44px] items-center gap-4 rounded-[10px] border border-line bg-white px-[18px] py-5"
        >
          <span className="flex flex-col gap-2.5">
            <span className="self-start rounded-md bg-tint px-2.5 py-1 text-sm font-bold">
              <span className="text-grad">{p.code}</span>
            </span>
            <span className="text-xl leading-snug font-bold text-ink">{p.title}</span>
            {p.summary && (
              <span className="text-[15px] leading-normal text-[#4B5563]">{p.summary}</span>
            )}
            <span className="flex flex-wrap gap-1.5 text-[13px] font-bold text-ink">
              <span className="rounded-md bg-soft px-2.5 py-1 tabular-nums">{p.years}</span>
              <span className="rounded-md bg-soft px-2.5 py-1">{p.level}</span>
            </span>
          </span>
          <span
            aria-hidden="true"
            className="flex size-11 items-center justify-center rounded-xl bg-grad text-white"
          >
            <ArrowRight size={18} />
          </span>
        </Link>
      </div>
    </div>
  )
}
