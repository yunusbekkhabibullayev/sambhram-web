'use client'

import { useState } from 'react'

import { SearchIcon } from '@/components/icons'
import { useRouter } from '@/i18n/navigation'

type Option = { value: string; label: string }

/**
 * Telefon: yangiliklar filtri — nom bo'yicha qidiruv, turkum va yil. Har bir o'zgarish URL'ga
 * (?q, ?turkum, ?yil) yoziladi va sahifa birinchi sahifadan qayta ochiladi.
 */
export function NewsFilters({
  labels,
  q,
  cat,
  year,
  cats,
  years,
}: {
  labels: { search: string; category: string; year: string; allYears: string; reset: string }
  q: string
  cat: string
  year: string
  cats: Option[]
  years: string[]
}) {
  const router = useRouter()
  const [text, setText] = useState(q)

  const go = (next: { q?: string; turkum?: string; yil?: string }) => {
    const v = { q: text.trim(), turkum: cat, yil: year, ...next }
    const p = new URLSearchParams()
    if (v.q) p.set('q', v.q)
    if (v.turkum) p.set('turkum', v.turkum)
    if (v.yil) p.set('yil', v.yil)
    const s = p.toString()
    router.push(s ? `/yangiliklar?${s}` : '/yangiliklar')
  }
  const active = !!(q || cat || year)

  return (
    <div className="flex flex-col gap-3">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          go({ q: text.trim() })
        }}
      >
        <label className="flex h-[52px] items-center gap-3 rounded-[10px] bg-soft px-4">
          <SearchIcon width={20} height={20} className="flex-none text-subtle" />
          <span className="sr-only">{labels.search}</span>
          <input
            type="search"
            enterKeyHint="search"
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              // Maydon tozalanganda (×) qidiruv ham bekor qilinadi
              if (!e.target.value && q) go({ q: '' })
            }}
            placeholder={labels.search}
            className="h-full min-w-0 flex-1 border-0 bg-transparent text-base outline-none placeholder:text-subtle"
          />
        </label>
      </form>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex min-w-0 flex-col gap-2">
          <span className="text-[13px] font-semibold text-subtle">{labels.category}</span>
          <select
            className="input select h-[52px] truncate px-4 pr-10 text-[15px]"
            value={cat}
            onChange={(e) => go({ turkum: e.target.value })}
          >
            {cats.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-2">
          <span className="text-[13px] font-semibold text-subtle">{labels.year}</span>
          <select
            className="input select h-[52px] truncate px-4 pr-10 text-[15px]"
            value={year}
            onChange={(e) => go({ yil: e.target.value })}
          >
            <option value="">{labels.allYears}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </div>
      {active && (
        <button
          type="button"
          onClick={() => {
            setText('')
            router.push('/yangiliklar')
          }}
          className="inline-flex min-h-11 cursor-pointer items-center self-start text-[15px] font-semibold text-accent"
        >
          {labels.reset}
        </button>
      )}
    </div>
  )
}
