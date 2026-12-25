'use client'

import Image from 'next/image'
import { useMemo, useRef, useState } from 'react'

import { SearchIcon } from '@/components/icons'
import { Link } from '@/i18n/navigation'
import { foldUz } from '@/lib/alphabet'

export type StaffCard = {
  name: string
  group: 'prof' | 'dots' | 'teacher' | ''
  dept: string
  meta: string
  /** Telefon kartasi uchun: lavozim alohida, PhD rasm ustidagi belgida */
  role: string
  phd: boolean
  photo: string
  href: string
}
type Labels = {
  search: string
  found: string
  empty: string
  groups: { id: string; label: string }[]
  /** Telefondagi tanlash maydoni yorlig'i */
  position: string
  prev: string
  next: string
  pages: string
}

/** Bir sahifadagi xodimlar: 4 ustun × 3 qator */
const PER_PAGE = 12

/** Xodimlar ro'yxati: qidiruv, lavozim tugmalari (soni bilan) va 4 ustunli portretlar; telefonda qatorlar. */
export function StaffDirectory({ items, labels }: { items: StaffCard[]; labels: Labels }) {
  const [group, setGroup] = useState('all')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const top = useRef<HTMLDivElement>(null)
  const shown = useMemo(() => {
    // Yangi alifboda yozilgan so'rov ham topiladi: ikkala tomon bir xil ko'rinishga keltiriladi
    const s = foldUz(q.trim())
    return items.filter(
      (x) =>
        (group === 'all' || x.group === group) &&
        (!s || foldUz(`${x.name} ${x.meta} ${x.dept}`).includes(s)),
    )
  }, [items, group, q])
  const total = Math.max(1, Math.ceil(shown.length / PER_PAGE))
  const cur = Math.min(page, total)
  const paged = shown.slice((cur - 1) * PER_PAGE, cur * PER_PAGE)
  // Sahifa raqamlari: 1, oxirgi va joriy ±1; oraliqlar "…" (yangiliklardagi kabi)
  const pageNums = Array.from({ length: total }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === total || Math.abs(p - cur) <= 1,
  )
  const go = (p: number) => {
    setPage(p)
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div ref={top} className="flex min-w-0 scroll-mt-24 flex-col gap-8">
      <div className="flex flex-col gap-4">
        <label className="flex h-14 items-center gap-3 rounded-[10px] bg-soft px-5 max-tab:h-[52px] max-tab:px-4">
          <SearchIcon width={20} height={20} className="flex-none text-subtle" />
          <span className="sr-only">{labels.search}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
            placeholder={labels.search}
            className="h-full min-w-0 flex-1 border-0 bg-transparent text-base outline-none placeholder:text-subtle"
          />
        </label>
        <div className="flex items-center justify-between gap-4 max-tab:flex-col max-tab:items-stretch tab:max-lap:flex-col tab:max-lap:items-start">
          {/* Telefon: lavozim bitta tanlash maydonida (soni bilan) */}
          <label className="flex flex-col gap-2 tab:hidden">
            <span className="text-[13px] font-semibold text-subtle">{labels.position}</span>
            <select
              className="input select h-[52px] px-4 text-[15px]"
              value={group}
              onChange={(e) => {
                setGroup(e.target.value)
                setPage(1)
              }}
            >
              {labels.groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {`${g.label} (${g.id === 'all' ? items.length : items.filter((x) => x.group === g.id).length})`}
                </option>
              ))}
            </select>
          </label>
          <div className="flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none] max-tab:hidden">
            {labels.groups.map((g) => {
              const n = g.id === 'all' ? items.length : items.filter((x) => x.group === g.id).length
              const on = group === g.id
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setGroup(g.id)
                    setPage(1)
                  }}
                  className={`inline-flex h-12 flex-none cursor-pointer items-center gap-2.5 rounded-[10px] pr-2.5 pl-5 text-base font-bold transition-[background-color,color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] max-tab:h-11 max-tab:justify-center max-tab:px-1 max-tab:text-[15px] max-tab:whitespace-nowrap ${on ? 'bg-grad text-white' : 'bg-soft text-ink hover:bg-soft-hover'}`}
                >
                  {g.label}
                  <span
                    className={`inline-flex h-7 min-w-7 items-center justify-center rounded-[7px] px-1.5 text-sm tabular-nums max-tab:hidden ${on ? 'bg-white/20 text-white' : 'bg-paper text-subtle'}`}
                  >
                    {n}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="m-0 text-base text-subtle max-tab:text-[15px]" aria-live="polite">
            <b className="text-ink tabular-nums">{shown.length}</b> {labels.found}
          </p>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="m-0 border-t border-line py-10 text-lg text-subtle">{labels.empty}</p>
      ) : (
        // Telefon: 2 ustunli to'r (B variant) — katta rasm, PhD belgisi rasm ustida, ostida ism va lavozim
        <ul className="m-0 grid list-none gap-x-8 gap-y-12 p-0 max-tab:grid-cols-2 max-tab:gap-x-3 max-tab:gap-y-5 tab:grid-cols-3 tab:max-lap:gap-x-6 mid:grid-cols-4 lap:grid-cols-4">
          {paged.map((x) => (
            <li key={x.name}>
              <Link href={x.href} className="group flex flex-col gap-4 max-tab:gap-2.5">
                <div className="relative aspect-[4/5] overflow-hidden bg-soft max-tab:rounded-xl">
                  <Image
                    src={x.photo}
                    alt={x.name}
                    fill
                    sizes="(max-width: 720px) 50vw, (max-width: 900px) 33vw, 300px"
                    className="object-cover object-[50%_22%] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.04]"
                  />
                  {x.phd && (
                    <span className="absolute bottom-2 left-2 inline-flex h-6 items-center rounded-md bg-paper px-2 text-[13px] font-semibold tab:hidden">
                      PhD
                    </span>
                  )}
                </div>
                <div className="flex min-w-0 flex-col gap-1.5 max-tab:gap-1">
                  {/* Kafedra faqat kompyuterda; telefon kartasida rasm, ism va lavozim */}
                  {x.dept && (
                    <span className="text-[13px] font-semibold tracking-[.06em] text-grad uppercase max-tab:hidden">
                      {x.dept}
                    </span>
                  )}
                  <span className="text-xl leading-[1.3] font-bold tracking-[-.01em] tab:max-lap:text-lg transition-colors duration-150 group-hover:text-grad max-tab:text-[15px] max-tab:font-semibold!">
                    {x.name}
                  </span>
                  {x.meta && (
                    <span className="text-[15px] font-semibold text-subtle max-tab:hidden">
                      {x.meta}
                    </span>
                  )}
                  {x.role && <span className="text-[13px] text-subtle tab:hidden">{x.role}</span>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {total > 1 && (
        <nav
          aria-label={labels.pages}
          className="grid grid-cols-[1fr_auto_1fr] items-center border-t border-line pt-7"
        >
          <button
            type="button"
            disabled={cur === 1}
            onClick={() => go(cur - 1)}
            className="min-h-11 cursor-pointer justify-self-start text-[15px] font-bold text-ink transition-colors duration-150 ease-out hover:text-grad disabled:cursor-default disabled:text-subtle/60"
          >
            ← {labels.prev}
          </button>
          <div className="flex items-center gap-2">
            {pageNums.map((p, i) => (
              <span key={p} className="flex items-center gap-2">
                {i > 0 && p - pageNums[i - 1] > 1 && (
                  <span aria-hidden="true" className="w-6 text-center font-bold text-subtle">
                    …
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => go(p)}
                  aria-current={p === cur ? 'page' : undefined}
                  className={`sweep sweep-dark flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-[10px] px-2 text-[15px] font-bold tabular-nums transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[.97] ${p === cur ? 'bg-grad text-white' : 'border border-line hover:border-ink/40'}`}
                >
                  {p}
                </button>
              </span>
            ))}
          </div>
          <button
            type="button"
            disabled={cur === total}
            onClick={() => go(cur + 1)}
            className="min-h-11 cursor-pointer justify-self-end text-[15px] font-bold text-grad transition-colors duration-150 ease-out hover:text-ink disabled:cursor-default disabled:text-subtle/60"
          >
            {labels.next} →
          </button>
        </nav>
      )}
    </div>
  )
}
