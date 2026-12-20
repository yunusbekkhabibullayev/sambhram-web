'use client'

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import { ChevronLeft, ChevronRight, CloseIcon } from '@/components/icons'
import type { Reel } from '@/data/testimonials'

type Labels = {
  prev: string
  next: string
  close: string
  watch: string
  onTelegram: string
  swipe: string
}

const PlayIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
  </svg>
)

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** Video fikrlar: vertikal kartalar lentasi; bosilganda oyna ichida video (telefonda butun ekran). */
export function VideoReels({
  items,
  labels,
  channel,
  header,
  aside,
}: {
  items: Reel[]
  labels: Labels
  channel?: string | null
  header: ReactNode
  aside?: ReactNode
}) {
  const rail = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const [range, setRange] = useState({ first: 1, last: 1 })
  const [open, setOpen] = useState<number | null>(null)

  // Lenta holati: o'qlar faolligi va "1–4 / 10" ko'rsatkichi
  const measure = useCallback(() => {
    const el = rail.current
    if (!el) return
    const cards = Array.from(el.children) as HTMLElement[]
    const left = el.scrollLeft + parseFloat(getComputedStyle(el).paddingLeft)
    const right = el.scrollLeft + el.clientWidth
    let first = 0
    let last = 0
    cards.forEach((c, i) => {
      if (c.offsetLeft + 4 >= left && !first) first = i + 1
      if (c.offsetLeft + c.offsetWidth <= right + 4) last = i + 1
    })
    setRange({ first: first || 1, last: Math.max(last, first || 1) })
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }, [])

  useEffect(() => {
    measure()
    const el = rail.current
    el?.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      el?.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  const step = (dir: 1 | -1) => {
    const el = rail.current
    const card = el?.children[0] as HTMLElement | undefined
    if (!el || !card) return
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    const per = Math.max(1, Math.floor((el.clientWidth - 40) / (card.offsetWidth + gap)))
    el.scrollBy({ left: dir * per * (card.offsetWidth + gap), behavior: 'smooth' })
  }

  const count = items.length
  const pct = count ? ((range.last - range.first + 1) / count) * 100 : 0
  const offset = count ? ((range.first - 1) / count) * 100 : 0

  return (
    <>
      <div className="flex flex-col">
        <div className="wrap flex items-end justify-between gap-10">
          {header}
          <div className="flex gap-2.5 max-tab:hidden">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={edge.start}
              aria-label={labels.prev}
              className="grid size-[52px] place-items-center rounded-full bg-accent text-white transition-[background-color,color,scale] duration-200 active:scale-[0.97] disabled:bg-soft disabled:text-[#9CA3AF]"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={edge.end}
              aria-label={labels.next}
              className="grid size-[52px] place-items-center rounded-full bg-accent text-white transition-[background-color,color,scale] duration-200 active:scale-[0.97] disabled:bg-soft disabled:text-[#9CA3AF]"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
        {aside && <div className="wrap mt-8 max-tab:order-5 max-tab:mt-6">{aside}</div>}
        <div
          ref={rail}
          style={{
            paddingInline: 'max(var(--gx), calc((100% - 1280px) / 2 + var(--gx)))',
            scrollPaddingInline: 'max(var(--gx), calc((100% - 1280px) / 2 + var(--gx)))',
          }}
          className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto [--gx:1rem] [scrollbar-width:none] tab:mt-8 tab:gap-5 tab:[--gx:2rem] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((r, i) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`${r.name} — ${labels.watch}, ${r.dur}`}
              className="group flex w-[228px] flex-none snap-start flex-col gap-3.5 text-left tab:w-[272px]"
            >
              <span className="relative block aspect-[9/16] w-full overflow-hidden bg-[#1F2937]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={r.poster}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.04]"
                />
                <span className="absolute top-3.5 right-3.5 rounded-full bg-[rgba(10,10,11,.55)] px-2.5 py-[5px] text-[13px] leading-none font-semibold text-white tabular-nums">
                  {r.dur}
                </span>
                <span className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-accent transition-[background-color,color,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] tab:size-[68px] [@media(hover:hover)]:group-hover:scale-[1.06] [@media(hover:hover)]:group-hover:bg-accent [@media(hover:hover)]:group-hover:text-white group-focus-visible:bg-accent group-focus-visible:text-white">
                  <span className="ml-1">
                    <PlayIcon size={24} />
                  </span>
                </span>
              </span>
              <span className="flex flex-col gap-[3px]">
                <span className="text-base leading-snug font-bold text-ink transition-colors duration-150 tab:text-lg [@media(hover:hover)]:group-hover:text-accent">
                  {r.name}
                </span>
                <span className="text-[13px] leading-snug text-[#6B7280] tab:text-sm">{r.sub}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="wrap mt-5 flex items-center gap-6 tab:mt-7">
          <div className="flex min-w-0 flex-1 items-center gap-4 tab:flex-none">
            <span className="relative h-[3px] flex-1 overflow-hidden bg-line tab:w-[200px] tab:flex-none">
              <span
                className="absolute inset-y-0 bg-accent transition-[left,width] duration-300 ease-out"
                style={{ left: `${offset}%`, width: `${pct}%` }}
              />
            </span>
            <span className="text-[13px] font-semibold text-[#6B7280] tabular-nums tab:text-sm">
              {range.first === range.last ? range.first : `${range.first}–${range.last}`} / {count}
            </span>
          </div>
        </div>
      </div>

      {open !== null && (
        <Player
          items={items}
          index={open}
          setIndex={setOpen}
          labels={labels}
          channel={channel}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}

function Player({
  items,
  index,
  setIndex,
  labels,
  channel,
  onClose,
}: {
  items: Reel[]
  index: number
  setIndex: (i: number) => void
  labels: Labels
  channel?: string | null
  onClose: () => void
}) {
  const video = useRef<HTMLVideoElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const touch = useRef<{ y: number; x: number } | null>(null)
  const [time, setTime] = useState({ cur: 0, dur: 0 })
  const r = items[index]
  const go = useCallback(
    (d: 1 | -1) => setIndex((index + d + items.length) % items.length),
    [index, items.length, setIndex],
  )

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      prevFocus?.focus()
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose])

  const post = channel ? `${channel.replace(/\/$/, '')}/${r.id}` : null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={r.name}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(10,10,11,.92)] tab:gap-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label={labels.prev}
        className="grid size-[52px] flex-none place-items-center rounded-full bg-white/12 text-white transition-[background-color,scale] duration-200 hover:bg-white/20 active:scale-[0.97] max-tab:hidden"
      >
        <ChevronLeft size={20} />
      </button>

      <div className="flex w-full flex-col gap-4 max-tab:h-full tab:w-[min(376px,calc((100dvh-140px)*9/16))]">
        <div
          className="relative w-full overflow-hidden bg-black max-tab:h-full tab:aspect-[9/16]"
          onTouchStart={(e) =>
            (touch.current = { y: e.touches[0].clientY, x: e.touches[0].clientX })
          }
          onTouchEnd={(e) => {
            const s = touch.current
            touch.current = null
            if (!s) return
            const dy = e.changedTouches[0].clientY - s.y
            const dx = e.changedTouches[0].clientX - s.x
            if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx)) go(dy < 0 ? 1 : -1)
          }}
        >
          <video
            key={r.id}
            ref={video}
            src={r.src}
            poster={r.poster}
            autoPlay
            playsInline
            controls
            preload="auto"
            onTimeUpdate={(e) =>
              setTime({ cur: e.currentTarget.currentTime, dur: e.currentTarget.duration || 0 })
            }
            onEnded={() => go(1)}
            className="size-full object-contain"
          />
          {/* Telefon: ism yuqorida (videodagi yozuvni yopmaydi), pastda surish ishorasi */}
          <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/65 to-transparent pt-4 pr-[72px] pb-10 pl-4 text-white tab:hidden">
            <span className="block text-[17px] font-bold">{r.name}</span>
            <span className="block text-sm text-white/75">{r.sub}</span>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-16 text-center text-xs font-semibold text-white/80 tab:hidden">
            {labels.swipe}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 text-white max-tab:hidden">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[17px] font-bold">{r.name}</span>
            <span className="text-sm text-white/70">
              {r.sub}
              {time.dur > 0 && <span className="tabular-nums"> · {fmt(time.dur)}</span>}
            </span>
          </span>
          {post && (
            <a
              href={post}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-none items-center gap-1.5 text-sm font-bold text-white transition-colors hover:text-white/80"
            >
              {labels.onTelegram}
              <ChevronRight size={16} />
            </a>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => go(1)}
        aria-label={labels.next}
        className="grid size-[52px] flex-none place-items-center rounded-full bg-white/12 text-white transition-[background-color,scale] duration-200 hover:bg-white/20 active:scale-[0.97] max-tab:hidden"
      >
        <ChevronRight size={20} />
      </button>

      <button
        ref={closeBtn}
        type="button"
        onClick={onClose}
        aria-label={labels.close}
        className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-[rgba(10,10,11,.55)] text-white transition-[background-color,scale] duration-200 active:scale-[0.97] tab:top-6 tab:right-6 tab:size-12 tab:bg-white tab:text-ink"
      >
        <CloseIcon size={20} />
      </button>
    </div>
  )
}
