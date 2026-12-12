'use client'

import { useRef, useState } from 'react'

import { ChevronLeft, ChevronRight } from '../icons'

export type CarouselPartner = {
  id: string | number
  name: string
  country?: string | null
  kind?: string | null
  url?: string | null
}

// Hamkor belgisi: qavsdagi qisqartma (ISFT, AIT), bosh harfli birinchi so'z (AI2) yoki birinchi harf
function partnerMark(name: string) {
  const n = name.trim()
  const paren = n.match(/\(([A-Z0-9]{2,5})\)\s*$/)
  if (paren) return paren[1]
  const first = n.split(/\s+/)[0]
  if (/^[A-Z0-9]{2,4}$/.test(first)) return first
  return n[0]?.toUpperCase() ?? ''
}

const pad = (v: number) => String(v).padStart(2, '0')

/**
 * Telefondagi hamkorlar karuseli: barmoq bilan suriladi yoki o'qlar bilan almashadi.
 * Joriy karta qizil, keyingisi o'ng chetdan ko'rinib turadi; pastda nuqtalar va "01 / 08".
 */
export function PartnersCarousel({
  items,
  eyebrow,
  title,
  mouLabel,
  prevLabel,
  nextLabel,
}: {
  items: CarouselPartner[]
  eyebrow: string
  title: string
  mouLabel: string
  prevLabel: string
  nextLabel: string
}) {
  const rail = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const n = items.length

  const step = () => {
    const first = rail.current?.firstElementChild as HTMLElement | null
    return first ? first.offsetWidth + 12 : 312
  }
  const onScroll = () => {
    const el = rail.current
    if (!el) return
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2
    setI(atEnd ? n - 1 : Math.min(n - 1, Math.max(0, Math.round(el.scrollLeft / step()))))
  }
  const go = (k: number) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const to = Math.max(0, Math.min(n - 1, k))
    rail.current?.scrollTo({ left: to * step(), behavior: reduce ? 'auto' : 'smooth' })
  }

  const ARROW =
    'press flex size-11 flex-none items-center justify-center rounded-xl transition-opacity duration-200 disabled:opacity-40'

  return (
    <section className="flex flex-col gap-5 pt-10 pb-2">
      <div className="flex items-end justify-between gap-3 px-4">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
            {eyebrow}
          </span>
          <h2 className="m-0 max-w-[12ch] text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]">
            {title}
          </h2>
        </div>
        {n > 1 && (
          <div className="flex flex-none gap-2">
            <button
              type="button"
              onClick={() => go(i - 1)}
              disabled={i === 0}
              aria-label={prevLabel}
              className={`${ARROW} border border-[#EEF0F3] bg-white text-ink`}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => go(i + 1)}
              disabled={i === n - 1}
              aria-label={nextLabel}
              className={`${ARROW} bg-accent text-white`}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      <div
        ref={rail}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((p, k) => {
          const on = k === i
          const mark = partnerMark(p.name)
          return (
            <article
              key={p.id}
              aria-current={on || undefined}
              className={`flex min-h-[300px] w-[300px] max-w-[calc(100vw-56px)] flex-none snap-start flex-col gap-4 rounded-[20px] border p-5 transition-colors duration-300 ${on ? 'border-accent bg-accent text-white' : 'border-[#EEF0F3] bg-white text-ink'}`}
            >
              <span className="flex items-center justify-between">
                <span
                  className={`flex size-16 items-center justify-center rounded-2xl font-black tracking-[-0.01em] text-accent transition-colors duration-300 ${mark.length > 2 ? 'text-[17px]' : 'text-2xl'} ${on ? 'bg-white' : 'bg-[#FDF0F2]'}`}
                >
                  {mark}
                </span>
                <span className="text-xs font-bold tabular-nums opacity-60">{pad(k + 1)}</span>
              </span>
              <span className="flex flex-col gap-2">
                {p.country && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold opacity-75">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="size-[13px] flex-none"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    >
                      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                    {p.country}
                  </span>
                )}
                <span className="line-clamp-2 text-[19px] leading-[1.3] font-extrabold tracking-[-0.01em]">
                  {p.name}
                </span>
                {p.kind && <span className="text-[13px] leading-[1.45] opacity-75">{p.kind}</span>}
              </span>
              {p.url && (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`press mt-auto flex h-11 items-center justify-center gap-2 rounded-xl text-[13px] font-bold text-accent transition-colors duration-300 ${on ? 'bg-white' : 'bg-[#FDF0F2]'}`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-4 flex-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                    <path d="M14 3v5h5M9 13h6M9 17h4" />
                  </svg>
                  {mouLabel}
                </a>
              )}
            </article>
          )
        })}
      </div>

      {n > 1 && (
        <div className="flex items-center gap-1 px-4">
          {items.map((p, k) => (
            <button
              key={p.id}
              type="button"
              onClick={() => go(k)}
              aria-label={`${pad(k + 1)} / ${pad(n)}`}
              className={`flex h-8 items-center justify-center ${k === i ? 'w-[30px]' : 'w-3.5'}`}
            >
              <span
                className={`block h-1 rounded-sm transition-[width,background-color] duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${k === i ? 'w-[22px] bg-accent' : 'w-1.5 bg-[#D1D5DB]'}`}
              />
            </button>
          ))}
          <span className="flex-1" />
          <span aria-live="polite" className="text-[13px] font-extrabold tabular-nums">
            {pad(i + 1)} / {pad(n)}
          </span>
        </div>
      )}
    </section>
  )
}
