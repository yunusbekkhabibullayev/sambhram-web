'use client'

import { useMemo, useState } from 'react'

import { SearchIcon } from '@/components/icons'
import { Link } from '@/i18n/navigation'

export type StaffCard = {
  name: string
  group: 'prof' | 'dots' | 'teacher' | ''
  dept: string
  meta: string
  photo: string
  href: string
}
type Labels = {
  search: string
  found: string
  empty: string
  groups: { id: string; label: string }[]
}

/** Xodimlar ro'yxati: qidiruv, lavozim tugmalari (soni bilan) va 4 ustunli portretlar; telefonda qatorlar. */
export function StaffDirectory({ items, labels }: { items: StaffCard[]; labels: Labels }) {
  const [group, setGroup] = useState('all')
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return items.filter(
      (x) =>
        (group === 'all' || x.group === group) &&
        (!s || `${x.name} ${x.meta} ${x.dept}`.toLowerCase().includes(s)),
    )
  }, [items, group, q])

  return (
    <div className="flex min-w-0 flex-col gap-8">
      <div className="flex flex-col gap-4">
        <label className="flex h-14 items-center gap-3 rounded-[10px] bg-soft px-5 max-tab:h-[52px] max-tab:px-4">
          <SearchIcon width={20} height={20} className="flex-none text-subtle" />
          <span className="sr-only">{labels.search}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={labels.search}
            className="h-full min-w-0 flex-1 border-0 bg-transparent text-base outline-none placeholder:text-subtle"
          />
        </label>
        <div className="flex items-center justify-between gap-4 max-tab:flex-col max-tab:items-stretch">
          <div className="flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none] max-tab:-mx-4 max-tab:w-[calc(100%+2rem)] max-tab:px-4">
            {labels.groups.map((g) => {
              const n = g.id === 'all' ? items.length : items.filter((x) => x.group === g.id).length
              const on = group === g.id
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setGroup(g.id)}
                  className={`inline-flex h-12 flex-none cursor-pointer items-center gap-2.5 rounded-[10px] pr-2.5 pl-5 text-base font-bold transition-[background-color,color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] max-tab:h-11 max-tab:pl-4 max-tab:text-[15px] ${on ? 'bg-accent text-white' : 'bg-soft text-ink hover:bg-[#E9EBF0]'}`}
                >
                  {g.label}
                  <span
                    className={`inline-flex h-7 min-w-7 items-center justify-center rounded-[7px] px-1.5 text-sm tabular-nums ${on ? 'bg-white/20 text-white' : 'bg-white text-subtle'}`}
                  >
                    {n}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="m-0 text-base text-subtle" aria-live="polite">
            <b className="text-ink tabular-nums">{shown.length}</b> {labels.found}
          </p>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="m-0 border-t border-line py-10 text-lg text-subtle">{labels.empty}</p>
      ) : (
        <ul className="m-0 grid list-none gap-x-8 gap-y-12 p-0 max-tab:gap-0 max-tab:border-b max-tab:border-line tab:grid-cols-3 lap:grid-cols-4">
          {shown.map((x) => (
            <li key={x.name} className="max-tab:border-t max-tab:border-line">
              <Link
                href={x.href}
                className="group flex flex-col gap-4 max-tab:grid max-tab:grid-cols-[88px_minmax(0,1fr)] max-tab:items-center max-tab:py-3.5"
              >
                <div className="aspect-[4/5] overflow-hidden bg-soft max-tab:h-[110px] max-tab:w-[88px]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- portretlar rasmiy saytdan */}
                  <img
                    src={x.photo}
                    alt={x.name}
                    loading="lazy"
                    decoding="async"
                    className="block size-full object-cover object-[50%_22%] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex min-w-0 flex-col gap-1.5">
                  {x.dept && (
                    <span className="text-xs font-semibold tracking-[.06em] text-accent uppercase max-tab:text-[11px]">
                      {x.dept}
                    </span>
                  )}
                  <span className="text-xl leading-[1.3] font-bold tracking-[-.01em] transition-colors duration-150 group-hover:text-accent max-tab:text-[17px]">
                    {x.name}
                  </span>
                  {x.meta && (
                    <span className="text-[15px] font-semibold text-subtle max-tab:text-sm">
                      {x.meta}
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
