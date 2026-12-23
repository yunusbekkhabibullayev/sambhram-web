'use client'

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import { RailDots } from './RailDots'

import { ChevronLeft, ChevronRight, CloseIcon } from '@/components/icons'
import type { Reel } from '@/data/testimonials'

type Labels = {
  prev: string
  next: string
  close: string
  watch: string
  play: string
  pause: string
  mute: string
  unmute: string
  loading: string
}

const PlayIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
  </svg>
)
const PauseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="6" y="4.5" width="4" height="15" rx="1" />
    <rect x="14" y="4.5" width="4" height="15" rx="1" />
  </svg>
)
const VolumeIcon = ({ muted }: { muted: boolean }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
    {muted ? (
      <path d="m22 9-6 6M16 9l6 6" />
    ) : (
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
    )}
  </svg>
)

const fmt = (s: number) =>
  Number.isFinite(s)
    ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
    : '0:00'

/** Video fikrlar: o'zi aylanib turadigan cheksiz lenta (sichqoncha ustida to'xtaydi, barmoq bilan
 * suriladi); karta bosilganda xiralashgan fon ustida video oynasi — o'z boshqaruv paneli bilan. */
export function VideoReels({
  items,
  labels,
  header,
  aside,
}: {
  items: Reel[]
  labels: Labels
  header: ReactNode
  aside?: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const x = useRef(0)
  const paused = useRef(false)
  const visible = useRef(false)
  const drag = useRef<{ start: number; from: number; moved: boolean } | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const openRef = useRef(open)
  useEffect(() => {
    openRef.current = open
  }, [open])

  // Lenta harakati: chapga sekin siljiydi, bir to'plam kengligiga yetganda boshiga qaytadi
  useEffect(() => {
    const el = track.current
    const wrap = box.current
    if (!el || !wrap) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting))
    io.observe(wrap)
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      const set = el.scrollWidth / 2
      const speed = window.innerWidth < 721 ? 18 : 28
      if (!still && visible.current && !paused.current && !drag.current && openRef.current === null)
        x.current -= (speed * dt) / 1000
      if (set > 0) {
        if (x.current <= -set) x.current += set
        if (x.current > 0) x.current -= set
      }
      el.style.transform = `translate3d(${x.current}px,0,0)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  const onDown = (e: React.PointerEvent) => {
    drag.current = { start: e.clientX, from: x.current, moved: false }
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.start
    if (Math.abs(dx) > 6) d.moved = true
    if (d.moved) x.current = d.from + dx
  }
  const onUp = () => {
    // Surishdan keyin keladigan bosish hodisasi videoni ochmasligi uchun bir lahza kutiladi
    const d = drag.current
    setTimeout(() => {
      if (drag.current === d) drag.current = null
    }, 0)
  }

  const loop = [...items, ...items]

  // Bitta video kartasi (lenta va telefon karuseli uchun umumiy)
  const card = (r: Reel, i: number, copy = false) => (
    <button
      type="button"
      tabIndex={copy ? -1 : 0}
      onClick={(e) => {
        if (drag.current?.moved) return e.preventDefault()
        setOpen(i)
      }}
      aria-label={`${r.name} — ${labels.watch}, ${r.dur}`}
      className="group relative block h-[391px] w-[220px] overflow-hidden rounded-[10px] bg-soft text-left text-white tab:h-[444px] tab:w-[250px]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={r.poster}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-105"
      />
      <span className="absolute top-3.5 right-3.5 rounded-[10px] bg-[rgba(10,10,11,.6)] px-2.5 py-[5px] text-[13px] leading-[14px] font-bold tabular-nums">
        {r.dur}
      </span>
      {/* Thompson'dagi kabi: oq doira, ichida o'tkir uchli qizil uchburchak */}
      <span className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white transition-[scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-active:scale-[0.96] [@media(hover:hover)]:group-hover:scale-110">
        <span className="ml-[3px] size-0 border-y-[10px] border-l-[16px] border-y-transparent border-l-accent" />
      </span>
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-gradient-to-b from-transparent to-[rgba(10,10,11,.85)] px-5 pt-14 pb-5">
        <span className="text-lg leading-tight font-extrabold max-tab:text-base">{r.name}</span>
        <span className="text-[13px] leading-snug text-white/75">{r.sub}</span>
      </span>
    </button>
  )

  return (
    <>
      <div className="wrap flex flex-col gap-5 tab:gap-6">
        {header}
        {aside}
      </div>

      <div className="mx-auto mt-6 w-full max-w-[1280px] tab:mt-8 tab:px-8">
        <div
          ref={box}
          className="overflow-hidden max-tab:hidden"
          onMouseEnter={() => (paused.current = true)}
          onMouseLeave={() => (paused.current = false)}
          onFocus={() => (paused.current = true)}
          onBlur={() => (paused.current = false)}
        >
          <ul
            ref={track}
            className="m-0 flex w-max touch-pan-y list-none p-0 will-change-transform select-none"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onPointerLeave={onUp}
          >
            {loop.map((r, i) => (
              <li
                key={`${r.id}-${i}`}
                className="flex-none pr-3 tab:pr-5"
                aria-hidden={i >= items.length || undefined}
              >
                {card(r, i % items.length, i >= items.length)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Telefon: rahbariyatdagidek karusel — kartalar suriladi, o'zi keyingisiga o'tadi,
        ostida nuqtalar va "1 / 6" */}
      <div className="mt-6 flex flex-col gap-5 tab:hidden">
        <ul
          id="reels-rail"
          className="m-0 flex snap-x snap-mandatory scroll-px-4 list-none gap-3 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((r, i) => (
            <li key={r.id} className="flex-none snap-start">
              {card(r, i)}
            </li>
          ))}
        </ul>
        <div className="px-4">
          <RailDots target="reels-rail" count={items.length} autoplay={open === null ? 4500 : 0} />
        </div>
      </div>

      {open !== null && (
        <Player
          items={items}
          index={open}
          setIndex={setOpen}
          labels={labels}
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
  onClose,
}: {
  items: Reel[]
  index: number
  setIndex: (i: number) => void
  labels: Labels
  onClose: () => void
}) {
  const video = useRef<HTMLVideoElement>(null)
  const seek = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const touch = useRef<{ y: number; x: number } | null>(null)
  const [time, setTime] = useState({ cur: 0, dur: 0 })
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  // Video tarmoqdan kelguncha (birinchi kadr yoki bufer tugaganda) yuklanish belgisi ko'rinadi
  const [loading, setLoading] = useState(true)
  const r = items[index]
  const go = useCallback(
    (d: 1 | -1) => setIndex((index + d + items.length) % items.length),
    [index, items.length, setIndex],
  )
  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) void v.play()
    else v.pause()
  }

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

  // Har bir video ochilganda ijro aniq boshlanadi: brauzer ovozli avtoijroni bloklasa,
  // ovozsiz boshlanadi (aks holda faqat muqova rasmi qolib ketardi)
  useEffect(() => {
    const v = video.current
    if (!v) return
    v.play().catch((err: unknown) => {
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        v.muted = true
        setMuted(true)
        void v.play().catch(() => setPlaying(false))
      }
    })
  }, [r.id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose])

  const setFrom = (clientX: number) => {
    const v = video.current
    const el = seek.current
    if (!v || !el || !v.duration) return
    const b = el.getBoundingClientRect()
    v.currentTime = Math.min(1, Math.max(0, (clientX - b.left) / b.width)) * v.duration
  }

  const pct = time.dur ? (time.cur / time.dur) * 100 : 0
  const round =
    'grid flex-none place-items-center rounded-full bg-white/14 text-white transition-[background-color,scale] duration-200 hover:bg-white/24 active:scale-[0.96]'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={r.name}
      className="fixed inset-0 z-[100] flex items-center justify-center gap-8 bg-[rgba(10,10,11,.88)] backdrop-blur-[6px]"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label={labels.prev}
        className={`${round} size-[52px] max-tab:hidden`}
      >
        <ChevronLeft size={22} />
      </button>

      <div
        className="relative overflow-hidden bg-black max-tab:size-full tab:aspect-[9/16] tab:h-[min(774px,calc(100dvh-126px))] tab:rounded-[10px]"
        onTouchStart={(e) => (touch.current = { y: e.touches[0].clientY, x: e.touches[0].clientX })}
        onTouchEnd={(e) => {
          const s = touch.current
          touch.current = null
          if (!s) return
          const dy = e.changedTouches[0].clientY - s.y
          const dx = e.changedTouches[0].clientX - s.x
          if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx)) go(dy < 0 ? 1 : -1)
          else if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1)
        }}
      >
        <video
          key={r.id}
          ref={video}
          src={r.src}
          poster={r.poster}
          autoPlay
          playsInline
          muted={muted}
          preload="auto"
          disablePictureInPicture
          controlsList="nodownload"
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onLoadStart={() => setLoading(true)}
          onWaiting={() => setLoading(true)}
          onPlaying={() => setLoading(false)}
          onCanPlay={() => setLoading(false)}
          onLoadedMetadata={(e) => setTime({ cur: 0, dur: e.currentTarget.duration })}
          onTimeUpdate={(e) =>
            setTime({ cur: e.currentTarget.currentTime, dur: e.currentTarget.duration || 0 })
          }
          onEnded={() => go(1)}
          className="size-full cursor-pointer object-cover max-tab:object-contain"
        />

        {loading && (
          <span
            role="status"
            aria-label={labels.loading}
            className="pointer-events-none absolute inset-0 grid place-items-center bg-black/25"
          >
            <span className="size-12 animate-spin rounded-full border-4 border-white/30 border-t-white" />
          </span>
        )}

        {/* Boshqaruv paneli: play/pauza, vaqt chizig'i, vaqt va ovoz */}
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-b from-transparent to-black/55 px-3.5 pt-10 pb-3.5 max-tab:pb-[max(14px,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? labels.pause : labels.play}
            className={`${round} size-[38px]`}
          >
            {playing ? (
              <PauseIcon />
            ) : (
              <span className="ml-0.5">
                <PlayIcon size={16} />
              </span>
            )}
          </button>
          <div
            ref={seek}
            role="slider"
            tabIndex={0}
            aria-label={r.name}
            aria-valuemin={0}
            aria-valuemax={Math.round(time.dur)}
            aria-valuenow={Math.round(time.cur)}
            aria-valuetext={`${fmt(time.cur)} / ${fmt(time.dur)}`}
            className="flex h-[22px] min-w-0 flex-1 cursor-pointer items-center"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              setFrom(e.clientX)
            }}
            onPointerMove={(e) => e.buttons === 1 && setFrom(e.clientX)}
            onKeyDown={(e) => {
              const v = video.current
              if (!v) return
              if (e.key === 'ArrowRight') v.currentTime = Math.min(v.duration, v.currentTime + 5)
              else if (e.key === 'ArrowLeft') v.currentTime = Math.max(0, v.currentTime - 5)
              else return
              e.stopPropagation()
              e.preventDefault()
            }}
          >
            <span className="relative block h-1 w-full rounded-sm bg-white/30">
              <span
                className="absolute inset-y-0 left-0 rounded-sm bg-white"
                style={{ width: `${pct}%` }}
              />
            </span>
          </div>
          <span className="flex-none text-[13px] font-semibold text-white tabular-nums">
            {fmt(time.cur)} / {fmt(time.dur)}
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? labels.unmute : labels.mute}
            className={`${round} size-[38px]`}
          >
            <VolumeIcon muted={muted} />
          </button>
        </div>

        {/* Telefon: ism yuqorida */}
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent pt-4 pr-[72px] pb-10 pl-4 text-white tab:hidden">
          <span className="block text-[17px] font-extrabold">{r.name}</span>
          <span className="block text-sm text-white/75">{r.sub}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => go(1)}
        aria-label={labels.next}
        className={`${round} size-[52px] max-tab:hidden`}
      >
        <ChevronRight size={22} />
      </button>

      <button
        ref={closeBtn}
        type="button"
        onClick={onClose}
        aria-label={labels.close}
        className={`${round} absolute top-3 right-3 size-11 max-tab:bg-black/45`}
      >
        <CloseIcon size={22} />
      </button>
    </div>
  )
}
