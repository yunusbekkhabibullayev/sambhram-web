'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { ArrowUpRight, ChevronLeft, ChevronRight } from '@/components/icons'
import type { Book } from '@/data/books'

export type ShelfBook = Book & { topicLabel: string }

type Labels = {
  shelf: string
  hint: string
  prev: string
  next: string
  details: string
  back: string
  author: string
  year: string
  open: string
  /** "{n} / {total}" */
  position: string
}

/** Kitob o'lchami (px) — ekran kengligiga qarab */
const sizeFor = (w: number) =>
  w < 520
    ? { W: 112, H: 168, D: 24 }
    : w < 900
      ? { W: 168, H: 252, D: 32 }
      : { W: 210, H: 315, D: 38 }

const TURN = 80 // yon kitoblar burchagi (°): muqova qirrasi tomosha qiluvchiga qaraydi
const rad = (d: number) => (d * Math.PI) / 180

/** CSS'da chiziladigan muqova (rasm emas): rang, naqsh, nom va muallif */
function Cover({ book }: { book: ShelfBook }) {
  const { bg, fg } = book.cover
  return (
    <span
      className="relative flex size-full flex-col overflow-hidden p-[9%]"
      style={{ background: bg, color: fg }}
    >
      {/* ichki ramka */}
      <span
        className="pointer-events-none absolute inset-[5%] border opacity-35"
        style={{ borderColor: fg }}
      />
      <span
        className={`relative z-1 font-extrabold uppercase leading-[1.05] tracking-[-.01em] [overflow-wrap:break-word] text-[length:calc(var(--bw)*0.085)]`}
      >
        {book.title}
      </span>
      <Motif motif={book.motif} color={fg} />
      <span
        className={`relative z-1 mt-auto font-semibold opacity-80 text-[length:calc(var(--bw)*0.05)] leading-tight`}
      >
        {/* Muqovada faqat birinchi muallif (bir nechta bo'lsa "et al.") */}
        {book.authors.split(',')[0]}
        {book.authors.includes(',') ? ' et al.' : ''}
      </span>
      {/* yorug'lik: chap tomonda yengil yaltiroq, o'ngda soya */}
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.14),transparent_14%,transparent_86%,rgba(0,0,0,.18))]" />
    </span>
  )
}

/** Muqova o'rtasidagi geometrik naqsh */
function Motif({ motif, color }: { motif: Book['motif']; color: string }) {
  const common =
    'pointer-events-none absolute left-1/2 top-[56%] w-[62%] -translate-x-1/2 -translate-y-1/2 opacity-30'
  if (motif === 0)
    return (
      <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
        {[46, 34, 22, 10].map((r) => (
          <circle key={r} cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="3" />
        ))}
      </svg>
    )
  if (motif === 1)
    return (
      <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
        {[10, 26, 42, 58, 74, 90].map((y, i) => (
          <rect
            key={y}
            x={i % 2 ? 18 : 0}
            y={y - 4}
            width={i % 2 ? 82 : 100}
            height="8"
            fill={color}
          />
        ))}
      </svg>
    )
  if (motif === 2)
    return (
      <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
        {[0, 1, 2, 3].flatMap((r) =>
          [0, 1, 2, 3].map((c) => (
            <rect
              key={`${r}${c}`}
              x={c * 26 + 2}
              y={r * 26 + 2}
              width="20"
              height="20"
              fill={(r + c) % 2 ? 'none' : color}
              stroke={color}
              strokeWidth="2.5"
            />
          )),
        )}
      </svg>
    )
  return (
    <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
      <path d="M50 6 94 90H6Z" fill="none" stroke={color} strokeWidth="4" />
      <path d="M50 34 74 80H26Z" fill={color} />
    </svg>
  )
}

/** Kitob qirrasi: nom vertikal yoziladi */
function Spine({ book, side, D }: { book: ShelfBook; side: 'l' | 'r'; D: number }) {
  return (
    <span
      className="absolute top-0 flex h-full flex-col items-center justify-between overflow-hidden py-[10px] [backface-visibility:hidden]"
      style={{
        width: D,
        left: `calc(50% - ${D / 2}px)`,
        background: book.cover.bg,
        color: book.cover.fg,
        transform: `rotateY(${side === 'l' ? -90 : 90}deg) translateZ(calc(var(--bw) / 2))`,
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.08), inset 6px 0 10px -6px rgba(0,0,0,.35)',
      }}
    >
      <span className="h-[3px] w-[60%] opacity-60" style={{ background: book.cover.fg }} />
      <span
        className="min-h-0 flex-1 overflow-hidden py-2 font-bold whitespace-nowrap text-ellipsis [writing-mode:vertical-rl]"
        style={{ fontSize: Math.max(9, D * 0.34) }}
      >
        {book.title}
      </span>
      <span className="text-[9px] font-bold opacity-70 tabular-nums [writing-mode:vertical-rl]">
        {book.year}
      </span>
    </span>
  )
}

/**
 * 3D kitob javoni: markazdagi kitob old tomoni bilan, qolganlari ikki yonda qirrasi bilan turadi.
 * Surish, strelka tugmalari, klaviatura (← →) va pastdagi yillar shkalasi bilan aylantiriladi.
 * Markazdagi kitob bosilsa — batafsil ko'rinish (muqova View Transitions bilan "uchib" o'tadi).
 */
export function BookShelf({ books, labels }: { books: ShelfBook[]; labels: Labels }) {
  const [active, setActive] = useState(Math.floor(books.length / 2))
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const closing = useRef(false)
  const [width, setWidth] = useState(1200)
  const stage = useRef<HTMLDivElement>(null)
  const backBtn = useRef<HTMLButtonElement>(null)
  const centerBtn = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; moved: boolean } | null>(null)

  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const go = useCallback(
    (i: number) => setActive(Math.max(0, Math.min(books.length - 1, i))),
    [books.length],
  )

  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Yopish: panel ikki chetdan o'rtaga qisqarib, orqasidagi javonni ochadi
  const close = useCallback(() => {
    const el = panel.current
    if (!el || closing.current) return
    if (reduceMotion()) return setOpen(false)
    closing.current = true
    el.querySelectorAll<HTMLElement>('[data-anim]').forEach((x) =>
      x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }),
    )
    el.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 50% 0 50%)' }], {
      duration: 560,
      delay: 80,
      easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
      fill: 'forwards',
    }).onfinish = () => {
      closing.current = false
      setOpen(false)
    }
  }, [])

  // Ochish: oq panel markazdagi kitob o'rnidan kattalashib butun javonni yopadi,
  // so'ng muqova o'ngdan, matn chapdan navbat bilan suzib chiqadi
  useLayoutEffect(() => {
    const el = panel.current
    if (!open || !el || reduceMotion()) return
    const ease = 'cubic-bezier(0.16, 0.84, 0.44, 1)'
    const p = el.getBoundingClientRect()
    const b = centerBtn.current?.querySelector('.front')?.getBoundingClientRect()
    const from = b
      ? `inset(${b.top - p.top}px ${p.right - b.right}px ${p.bottom - b.bottom}px ${b.left - p.left}px)`
      : 'inset(50% 50% 50% 50%)'
    el.animate([{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }], {
      duration: 650,
      easing: ease,
    })
    el.querySelectorAll<HTMLElement>('[data-anim]').forEach((x) => {
      const n = Number(x.dataset.anim)
      const right = x.dataset.from === 'right'
      x.animate(
        [
          { opacity: 0, transform: right ? 'translateX(60px)' : 'translate(-30px, 18px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 700, delay: 380 + n * 90, easing: ease, fill: 'backwards' },
      )
    })
  }, [open])

  // Ochilganda fokus "Orqaga" tugmasiga, yopilganda markazdagi kitobga
  const wasOpen = useRef(false)
  useEffect(() => {
    if (open) backBtn.current?.focus({ preventScroll: true })
    else if (wasOpen.current) centerBtn.current?.focus()
    wasOpen.current = open
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])

  // Klaviatura bilan aylantirilganda fokus yangi markazdagi kitobga o'tadi
  useEffect(() => {
    if (stage.current?.contains(document.activeElement))
      centerBtn.current?.focus({ preventScroll: true })
  }, [active])

  const { W, H, D } = sizeFor(width)
  // Burilgan kitobning ekrandagi kengligi (qirra + muqovaning ko'rinadigan bo'lagi)
  const turned = D * Math.sin(rad(TURN)) + W * Math.cos(rad(TURN))
  const half = width / 2

  // Har bir kitobning joyi: markazdan uzoqlashgan sari kichrayadi va orqaga suriladi
  const place = (k: number) => {
    const n = Math.abs(k)
    if (n === 0) return { x: 0, z: 0, ry: 0, s: 1, show: true }
    const sign = Math.sign(k)
    let x = W / 2 + (width < 520 ? 8 : 14)
    let prev = 0
    for (let i = 1; i <= n; i++) {
      const s = Math.max(0.62, 1 - 0.045 * i)
      const w = turned * s
      x += i === 1 ? w / 2 : (prev + w) / 2 + 2
      prev = w
    }
    const s = Math.max(0.62, 1 - 0.045 * n)
    return { x: sign * x, z: -n * 18, ry: sign * TURN, s, show: x + turned / 2 < half - 4 }
  }

  const book = books[active]

  return (
    <div className="relative">
      <div
        ref={stage}
        role="group"
        aria-roledescription="carousel"
        aria-label={labels.shelf}
        tabIndex={-1}
        className="relative touch-pan-y overflow-x-clip outline-none select-none"
        style={{ height: H + 70, perspective: 1600, perspectiveOrigin: '50% 38%' }}
        onKeyDown={(e) => {
          const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
          if (!step) return
          e.preventDefault()
          go(active + step)
        }}
        onWheel={(e) => {
          // Faqat gorizontal g'ildirak (trackpad) — sahifani vertikal aylantirish to'silmaydi
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 25) {
            go(active + Math.sign(e.deltaX))
          }
        }}
        onPointerDown={(e) => (drag.current = { x: e.clientX, moved: false })}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.x
          if (Math.abs(dx) > 48) {
            go(active - Math.sign(dx))
            drag.current = { x: e.clientX, moved: true }
          }
        }}
        onPointerUp={() => setTimeout(() => (drag.current = null))}
        onPointerCancel={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
      >
        {/* pol soyasi */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(10,10,11,.22),transparent)]"
          style={{ bottom: 28, width: Math.min(width, 1100), height: 46 }}
        />
        {books.map((b, i) => {
          const k = i - active
          const p = place(k)
          const center = k === 0
          return (
            <button
              key={b.id}
              ref={center ? centerBtn : undefined}
              type="button"
              tabIndex={center ? 0 : -1}
              aria-hidden={!center && !p.show}
              aria-label={center ? `${b.title} — ${b.authors}. ${labels.details}` : b.title}
              onClick={() => {
                if (drag.current?.moved) return
                if (center) setOpen(true)
                else go(i)
              }}
              className="absolute left-1/2 cursor-pointer [transform-style:preserve-3d] transition-[transform,opacity] duration-700 ease-out-soft motion-reduce:transition-none focus-visible:outline-none [&:focus-visible>.front]:outline-3 [&:focus-visible>.front]:outline-offset-4 [&:focus-visible>.front]:outline-accent"
              style={
                {
                  '--bw': `${W}px`,
                  width: W,
                  height: H,
                  bottom: 40,
                  marginLeft: -W / 2,
                  transform: `translate3d(${p.x}px,0,${p.z}px) rotateY(${p.ry}deg) scale(${p.s})`,
                  transformOrigin: '50% 100%',
                  zIndex: 100 - Math.abs(k),
                  opacity: p.show ? 1 : 0,
                  pointerEvents: p.show ? 'auto' : 'none',
                } as React.CSSProperties
              }
            >
              <span
                className="front absolute inset-0 block [backface-visibility:hidden] shadow-[0_18px_30px_-14px_rgba(10,10,11,.45)]"
                style={{
                  transform: `translateZ(${D / 2}px)`,
                }}
              >
                <Cover book={b} />
              </span>
              <Spine book={b} side="l" D={D} />
              <Spine book={b} side="r" D={D} />
            </button>
          )
        })}
      </div>

      {/* Markazdagi kitob nomi va boshqaruv */}
      <div className="mx-auto flex max-w-[720px] items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => go(active - 1)}
          disabled={active === 0}
          aria-label={labels.prev}
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-35 disabled:hover:border-line disabled:hover:text-ink"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="flex min-w-0 flex-col items-center gap-1 text-center" aria-live="polite">
          <span className="text-[13px] font-semibold tracking-[.12em] text-subtle uppercase">
            {book.topicLabel}
          </span>
          <span className="text-[26px] leading-[1.15] font-extrabold tracking-[-.02em] text-grad max-tab:text-xl">
            {book.title}
          </span>
          <span className="text-[15px] text-muted max-tab:text-sm">
            {book.authors} · {book.year}
          </span>
        </div>
        <button
          type="button"
          onClick={() => go(active + 1)}
          disabled={active === books.length - 1}
          aria-label={labels.next}
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-35 disabled:hover:border-line disabled:hover:text-ink"
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <p className="mt-3 mb-0 text-center text-sm text-subtle">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="-my-3 py-3 font-bold text-accent underline-offset-4 hover:underline"
        >
          {labels.details}
        </button>
        <span className="max-tab:hidden"> · {labels.hint}</span>
      </p>

      {/* Yillar shkalasi: har bir kitob — bitta belgi; yil belgi ostida (telefonda faqat tanlangani) */}
      <div className="relative mt-8 pb-6 max-tab:mt-6">
        <div aria-hidden="true" className="absolute inset-x-0 top-[11px] h-px bg-line" />
        <ol className="relative m-0 flex list-none justify-between p-0">
          {books.map((b, i) => {
            const on = i === active
            const showYear = on || width >= 900
            return (
              <li key={b.id} className="relative flex justify-center">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`${b.title}, ${b.year}`}
                  aria-current={on ? 'true' : undefined}
                  className="group flex size-6 items-center justify-center"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${on ? 'size-3 bg-accent ring-4 ring-tint' : 'size-[7px] bg-subtle/40 group-hover:bg-accent'}`}
                  />
                </button>
                {showYear && (
                  <span
                    aria-hidden="true"
                    className={`absolute top-7 whitespace-nowrap text-xs tabular-nums ${on ? 'font-bold text-accent' : 'text-subtle'} ${i === 0 ? 'left-0' : i === books.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}
                  >
                    {b.year}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </div>

      {/* Batafsil ko'rinish: javon ustini to'liq yopadi (telefonda — butun ekran). Chapda katta
          sarlavha, o'ngda katta muqova; ochilish/yopilish animatsiyasi yuqorida */}
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-modal="false"
          aria-label={book.title}
          className="absolute inset-0 z-[200] grid grid-cols-[minmax(0,1fr)_auto] items-center gap-16 overflow-y-auto overscroll-contain bg-paper max-mid:fixed max-mid:z-[1000] max-mid:grid-cols-1 max-mid:content-start max-mid:gap-7 max-mid:px-5 max-mid:pt-8 max-mid:pb-10"
        >
          <div className="flex min-w-0 flex-col items-start max-mid:order-2">
            <span
              data-anim="0"
              className="text-[13px] font-semibold tracking-[.12em] text-subtle uppercase"
            >
              {book.topicLabel} · {book.year}
            </span>
            <h3
              data-anim="1"
              className="mt-4 mb-0 text-[clamp(40px,6.2vw,88px)] leading-[0.98] font-extrabold tracking-[-.035em] text-grad max-mid:text-[40px]"
            >
              {book.title}
            </h3>
            <p
              data-anim="2"
              className="mt-6 mb-0 max-w-[520px] text-lg leading-[1.6] text-muted max-tab:text-base"
            >
              <span className="text-subtle">{labels.author}:</span>{' '}
              <span className="font-semibold text-ink">{book.authors}</span>
              <br />
              <span className="text-subtle">{labels.year}:</span>{' '}
              <span className="font-semibold text-ink tabular-nums">{book.year}</span>
            </p>
            <div data-anim="3" className="mt-8 flex flex-wrap gap-3">
              <a
                href="https://www.nurlib.uz"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-accent"
              >
                {labels.open}
                <ArrowUpRight size={18} />
              </a>
              <button ref={backBtn} type="button" onClick={close} className="btn btn-outline">
                <ChevronLeft size={18} />
                {labels.back}
              </button>
            </div>
            <span data-anim="4" className="mt-8 text-sm text-subtle tabular-nums">
              {labels.position
                .replace('{n}', String(active + 1).padStart(2, '0'))
                .replace('{total}', String(books.length).padStart(2, '0'))}
            </span>
          </div>
          <div
            data-anim="1"
            data-from="right"
            className="aspect-[2/3] w-(--bw) shadow-[0_40px_60px_-28px_rgba(10,10,11,.55)] [--bw:min(330px,28vw)] max-mid:order-1 max-mid:[--bw:150px]"
          >
            <Cover book={book} />
          </div>
        </div>
      )}
    </div>
  )
}
