'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { Cover } from '@/components/BookCover'
import { ChevronLeft, ChevronRight } from '@/components/icons'
import type { Book } from '@/data/books'
import { Link, useRouter } from '@/i18n/navigation'

export type ShelfBook = Book & { topicLabel: string }

type Labels = {
  shelf: string
  hint: string
  prev: string
  next: string
  details: string
  /** Ikki yil orasidagi farq yorlig'i: { 9: "9 yil" } */
  gaps: Record<number, string>
}

/** Kitob o'lchami (px) — ekran kengligiga qarab */
// Telefonda kitob kengligi javon kengligiga moslashadi (≈39%, 124–168px): 320px ekranda ham,
// 430px ekranda ham markazdagi muqova va yon qirralardagi yozuvlar o'qiladigan kattalikda
const phoneSize = (w: number) => {
  const W = Math.round(Math.min(168, Math.max(124, w * 0.39)))
  return { W, H: Math.round(W * 1.5), D: Math.round(W * 0.21) }
}

const sizeFor = (w: number) =>
  w < 520 ? phoneSize(w) : w < 900 ? { W: 168, H: 252, D: 32 } : { W: 210, H: 315, D: 38 }

/** Kitob sahifalari shu manzil ostida: /talabalar-hayoti/axborot-resurs-markazi/<id> */
const BASE = '/talabalar-hayoti/axborot-resurs-markazi'

const TURN = 80 // yon kitoblar burchagi (°): muqova qirrasi tomosha qiluvchiga qaraydi
const rad = (d: number) => (d * Math.PI) / 180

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
 * Markazdagi kitob yoki "Batafsil" bosilsa — kitobning alohida sahifasi ochiladi.
 */
export function BookShelf({ books, labels }: { books: ShelfBook[]; labels: Labels }) {
  const [active, setActive] = useState(Math.floor(books.length / 2))
  const router = useRouter()
  const [width, setWidth] = useState(1200)
  const stage = useRef<HTMLDivElement>(null)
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

  // Kitob sahifasidan qaytilganda (?kitob=id) javon o'sha kitobda turadi
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const id = new URLSearchParams(window.location.search).get('kitob')
      const i = id ? books.findIndex((b) => b.id === id) : -1
      if (i >= 0) setActive(i)
    })
    return () => cancelAnimationFrame(raf)
  }, [books])

  // Har bir kitobning alohida sahifasi bor. O'tishdan oldin javon manziliga ?kitob=id yoziladi —
  // brauzerdagi "Orqaga" bosilganda javon shu kitobda ochiladi
  const hrefFor = (id: string) => `${BASE}/${id}`
  const remember = (id: string) => {
    const u = new URL(window.location.href)
    u.searchParams.set('kitob', id)
    window.history.replaceState(window.history.state, '', `${u.pathname}${u.search}${u.hash}`)
  }
  const openBook = (id: string) => {
    remember(id)
    router.push(hrefFor(id))
  }

  // Klaviatura bilan aylantirilganda fokus yangi markazdagi kitobga o'tadi
  useEffect(() => {
    if (stage.current?.contains(document.activeElement))
      centerBtn.current?.focus({ preventScroll: true })
  }, [active])

  const years = [...new Set(books.map((b) => b.year))]
  const activeYear = years.indexOf(books[active].year)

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
    // Telefonda javon ekran chetigacha cho'ziladi: chetdagi kitob qisman ko'rinib, davomi borligini
    // bildiradi. Kengroq ekranda faqat to'liq sig'adigan kitoblar ko'rsatiladi
    const show = width < 520 ? x - turned / 2 < half - 6 : x + turned / 2 < half - 4
    return { x: sign * x, z: -n * 18, ry: sign * TURN, s, show }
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
        className="relative touch-pan-y overflow-x-clip max-tab:-mx-4 outline-none select-none"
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
              lang="en"
              ref={center ? centerBtn : undefined}
              type="button"
              tabIndex={center ? 0 : -1}
              aria-hidden={!center && !p.show}
              aria-label={center ? `${b.title} — ${b.authors}. ${labels.details}` : b.title}
              onClick={() => {
                if (drag.current?.moved) return
                if (center) openBook(b.id)
                else go(i)
              }}
              className="group absolute left-1/2 cursor-pointer [transform-style:preserve-3d] [transition:transform_700ms_var(--ease-out-soft),opacity_700ms_var(--ease-out-soft),translate_200ms_var(--ease-out-soft)] motion-reduce:transition-none [@media(hover:hover)]:hover:-translate-y-1.5 focus-visible:outline-none [&:focus-visible>.front]:outline-3 [&:focus-visible>.front]:outline-offset-4 [&:focus-visible>.front]:outline-accent"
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
                className="front absolute inset-0 block shadow-(--shadow-2) transition-shadow duration-200 [backface-visibility:hidden] [@media(hover:hover)]:group-hover:shadow-(--shadow-3)"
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
      <div className="mx-auto flex max-w-[720px] flex-nowrap! items-center justify-between gap-4 max-tab:gap-2">
        <button
          type="button"
          onClick={() => go(active - 1)}
          disabled={active === 0}
          aria-label={labels.prev}
          className="arrow-btn size-12"
        >
          <ChevronLeft size={20} />
        </button>
        <div
          className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center"
          aria-live="polite"
        >
          <span className="text-[13px] font-semibold tracking-[.12em] text-subtle uppercase max-tab:text-[11px] max-tab:tracking-[.08em]">
            {book.topicLabel}
          </span>
          <span
            lang="en"
            className="text-[26px] leading-[1.15] font-extrabold tracking-[-.02em] text-grad max-tab:text-xl"
          >
            {book.title}
          </span>
          <span lang="en" className="text-[15px] text-muted max-tab:text-sm">
            {book.authors} · {book.year}
          </span>
        </div>
        <button
          type="button"
          onClick={() => go(active + 1)}
          disabled={active === books.length - 1}
          aria-label={labels.next}
          className="arrow-btn size-12"
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <p className="mt-3 mb-0 text-center text-sm text-subtle">
        <Link
          href={hrefFor(book.id)}
          onClick={() => remember(book.id)}
          className="-my-3 py-3 font-bold text-accent underline-offset-4 hover:underline"
        >
          {labels.details}
        </Link>
        <span className="max-tab:hidden"> · {labels.hint}</span>
      </p>

      {/* Yillar shkalasi ("Universitet tarixi" vaqt chizig'i uslubida): har bir yil — bitta
          nuqta (bir yilda bir nechta kitob bo'lsa ham). O'tilgan yillar orasidagi chiziq qizil,
          tanlangan yildan keyingisi uzuq-uzuq va o'rtasida keyingi kitobgacha necha yil ekani yoziladi
          (bu yorliq faqat 1101px dan keng ekranda — torroqda nuqtalar orasiga sig'maydi).
          Telefon va planshetda (< 900px) tanlangan yil nuqta tagida markazda, chetlarda esa birinchi va oxirgi yil yoziladi
          (tanlangan yilga juda yaqin bo'lsa yashiriladi). */}
      <ol
        data-no-reveal=""
        className="relative m-0 mt-10 flex list-none p-0 pb-12 max-tab:mt-8 max-tab:px-1"
      >
        {years.map((y, k) => {
          const idx = books.flatMap((b, i) => (b.year === y ? [i] : []))
          const on = k === activeYear
          const last = k === years.length - 1
          // Telefonda chetdagi yil yorlig'i: tanlangan yil yonida bo'lsa ustma-ust tushmasin
          const edge = (k === 0 && activeYear > 1) || (last && activeYear < years.length - 2)
          return (
            <li key={y} className={`relative ${last ? 'flex-none' : 'flex-1'}`}>
              {!last && (
                <span
                  aria-hidden="true"
                  className={`absolute top-[11px] right-0 left-[11px] h-0.5 -translate-y-1/2 ${on ? 'bg-[repeating-linear-gradient(90deg,var(--color-accent)_0_6px,transparent_6px_12px)] opacity-60 max-tab:bg-[repeating-linear-gradient(90deg,var(--color-accent)_0_4px,transparent_4px_8px)]' : k < activeYear ? 'bg-accent' : 'bg-accent/35'}`}
                />
              )}
              {on && !last && (
                <span
                  aria-hidden="true"
                  className="absolute top-[11px] left-[calc(50%+11px)] -translate-1/2 rounded-full border border-line bg-paper px-2 py-0.5 text-xs font-bold whitespace-nowrap text-subtle tabular-nums max-lap:hidden"
                >
                  {labels.gaps[years[k + 1] - y]}
                </span>
              )}
              <button
                type="button"
                onClick={() =>
                  go(on && idx.length > 1 ? idx[(idx.indexOf(active) + 1) % idx.length] : idx[0])
                }
                aria-label={`${y}: ${idx.map((n) => books[n].title).join(', ')}`}
                aria-current={on ? 'true' : undefined}
                className="group relative flex size-[22px] items-center justify-center before:absolute before:-inset-[11px] before:content-['']"
              >
                <span
                  className={`rounded-full transition-all duration-300 ease-out ${on ? 'size-[22px] bg-accent shadow-[0_0_0_6px_#FDE3E7] max-tab:size-5 max-tab:shadow-[0_0_0_5px_#FDE3E7]' : `size-3.5 border-[3px] border-accent group-hover:bg-accent max-tab:size-3 max-tab:border-2 ${k < activeYear ? 'bg-paper max-tab:bg-accent' : 'bg-paper'}`}`}
                />
              </button>
              <span
                aria-hidden="true"
                className={`absolute top-[38px] text-[15px] whitespace-nowrap tabular-nums transition-colors duration-300 ${last ? 'right-0' : 'left-0'} ${on ? 'font-bold text-accent max-mid:top-9 max-mid:left-[11px] max-mid:-translate-x-1/2 max-mid:text-base' : `font-medium text-subtle max-mid:top-9 max-mid:text-xs ${edge ? '' : 'max-mid:hidden'}`}`}
              >
                {y}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
