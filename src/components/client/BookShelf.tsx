'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { ArrowUpRight, ChevronLeft, ChevronRight, CloseIcon } from '@/components/icons'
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
  // Telefon va tik planshetda (< mid) tafsilot butun ekranni egallaydi — u yerda oyna modal
  const [fullscreen, setFullscreen] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(width < 56.25rem)')
    const sync = () => setFullscreen(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  const panel = useRef<HTMLDivElement>(null)
  const closing = useRef(false)
  const [width, setWidth] = useState(1200)
  const stage = useRef<HTMLDivElement>(null)
  const backBtn = useRef<HTMLButtonElement>(null)
  const phoneBack = useRef<HTMLButtonElement>(null)
  const centerBtn = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; moved: boolean } | null>(null)
  const swipe = useRef<number | null>(null)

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
      x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }),
    )
    // Yopilish ochilishdan qisqaroq va tezlanib boradi (ease-in) — foydalanuvchi kutmaydi
    el.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 50% 0 50%)' }], {
      duration: 380,
      delay: 60,
      easing: 'cubic-bezier(0.4, 0, 1, 1)',
      fill: 'forwards',
    }).onfinish = () => {
      closing.current = false
      setOpen(false)
    }
  }, [])

  // Har bir kitobning o'z havolasi bor (?kitob=id): ulashsa bo'ladi, brauzerdagi "Orqaga" javonga
  // qaytaradi. Ochilganda tarixga yozuv qo'shiladi, tafsilotda kitob almashsa — o'sha yozuv yangilanadi
  const urlFor = (id: string | null) => {
    const u = new URL(window.location.href)
    if (id) u.searchParams.set('kitob', id)
    else u.searchParams.delete('kitob')
    return `${u.pathname}${u.search}${u.hash}`
  }
  const openDetail = () => {
    setOpen(true)
    window.history.pushState({ kitob: true }, '', urlFor(books[active].id))
  }
  // Tugma yoki Esc bilan yopish: o'zimiz qo'shgan yozuv bo'lsa — "Orqaga" (popstate yopadi),
  // havola orqali to'g'ridan-to'g'ri kirilgan bo'lsa — manzildan ?kitob olib tashlanadi
  const requestClose = useCallback(() => {
    if ((window.history.state as { kitob?: boolean } | null)?.kitob) window.history.back()
    else {
      window.history.replaceState(window.history.state, '', urlFor(null))
      close()
    }
  }, [close])
  useEffect(() => {
    const sync = () => {
      const id = new URLSearchParams(window.location.search).get('kitob')
      const i = id ? books.findIndex((b) => b.id === id) : -1
      if (i >= 0) {
        setActive(i)
        setOpen(true)
      } else close()
    }
    // Havola bilan kirilganda kitob darhol ochiladi (gidratsiyadan keyin)
    const raf = requestAnimationFrame(() => {
      if (new URLSearchParams(window.location.search).get('kitob')) sync()
    })
    window.addEventListener('popstate', sync)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('popstate', sync)
    }
  }, [books, close])
  useEffect(() => {
    if (!open) return
    const id = books[active]?.id
    if (id && new URLSearchParams(window.location.search).get('kitob') !== id) {
      window.history.replaceState(window.history.state, '', urlFor(id))
    }
  }, [open, active, books])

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
    // Jami ≈780ms: panel 480ms, ichki elementlar 160ms dan boshlab 50ms oraliq bilan 420ms
    el.animate([{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }], {
      duration: 480,
      easing: ease,
    })
    el.querySelectorAll<HTMLElement>('[data-anim]').forEach((x) => {
      const n = Number(x.dataset.anim)
      const phone = window.matchMedia('(width < 56.25rem)').matches
      const right = x.dataset.from === 'right' && !phone
      x.animate(
        [
          {
            opacity: 0,
            transform: right
              ? 'translateX(60px)'
              : x.dataset.from === 'right'
                ? 'translateY(40px) scale(.94)'
                : phone
                  ? 'translateY(18px)'
                  : 'translate(-30px, 18px)',
          },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 420, delay: 160 + n * 50, easing: ease, fill: 'backwards' },
      )
    })
  }, [open])

  // Ochilganda fokus "Orqaga" tugmasiga, yopilganda markazdagi kitobga
  const wasOpen = useRef(false)
  useEffect(() => {
    // Kompyuter va telefon ko'rinishlaridan qaysi biri ekranda bo'lsa, o'shaning "Orqaga" tugmasi
    if (open)
      (backBtn.current?.offsetParent ? backBtn : phoneBack).current?.focus({ preventScroll: true })
    else if (wasOpen.current) centerBtn.current?.focus()
    wasOpen.current = open
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && requestClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, requestClose])

  // To'liq ekranli oyna ochiq paytda: orqadagi sahifa scroll bo'lmaydi va undagi elementlar
  // fokuslanmaydi (inert) — oynadan ota elementlargacha har bir qavatdagi qo'shnilar o'chiriladi
  useEffect(() => {
    const dlg = panel.current
    if (!open || !fullscreen || !dlg) return
    const off: HTMLElement[] = []
    for (let el: HTMLElement | null = dlg; el && el !== document.body; el = el.parentElement)
      for (const sib of el.parentElement?.children ?? [])
        if (sib !== el && sib instanceof HTMLElement && !sib.hasAttribute('inert')) {
          sib.setAttribute('inert', '')
          off.push(sib)
        }
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      off.forEach((el) => el.removeAttribute('inert'))
      root.style.overflow = prev
    }
  }, [open, fullscreen])

  // Klaviatura bilan aylantirilganda fokus yangi markazdagi kitobga o'tadi
  useEffect(() => {
    if (stage.current?.contains(document.activeElement))
      centerBtn.current?.focus({ preventScroll: true })
  }, [active])

  const position = labels.position
    .replace('{n}', String(active + 1).padStart(2, '0'))
    .replace('{total}', String(books.length).padStart(2, '0'))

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
                if (center) openDetail()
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
        <button
          type="button"
          onClick={openDetail}
          className="-my-3 py-3 font-bold text-accent underline-offset-4 hover:underline"
        >
          {labels.details}
        </button>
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

      {/* Batafsil ko'rinish: javon ustini to'liq yopadi (telefonda — butun ekran).
          Kompyuterda: chapda katta sarlavha, o'ngda katta muqova.
          Telefonda: jurnal uslubi — katta tartib raqami, sarlavha va muqova, ma'lumot jadvali,
          pastda qotgan tugmalar paneli */}
      {open && (
        <div
          ref={panel}
          role="dialog"
          data-no-reveal=""
          aria-modal={fullscreen}
          data-alpha-attr-skip=""
          aria-label={book.title}
          className="absolute inset-0 z-[200] overflow-hidden bg-paper max-mid:fixed max-mid:z-[1000] max-mid:overflow-x-hidden max-mid:overflow-y-auto max-mid:overscroll-contain"
        >
          <div className="grid h-full grid-cols-[minmax(0,1fr)_auto] items-center gap-16 [container-type:size] max-mid:hidden">
            <div className="flex min-w-0 flex-col items-start">
              <span
                data-anim="0"
                className="text-[13px] font-semibold tracking-[.12em] text-subtle uppercase"
              >
                {book.topicLabel}
              </span>
              <h2
                data-anim="1"
                lang="en"
                className="mt-4 mb-0 text-[clamp(40px,6.2vw,88px)] leading-[0.98] font-extrabold tracking-[-.035em] text-grad"
              >
                {book.title}
              </h2>
              <p data-anim="2" className="mt-6 mb-0 max-w-[520px] text-lg leading-[1.6] text-muted">
                <span className="text-subtle">{labels.author}:</span>{' '}
                <span lang="en" className="font-semibold text-ink">
                  {book.authors}
                </span>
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
                <button
                  ref={backBtn}
                  type="button"
                  onClick={requestClose}
                  className="btn btn-outline"
                >
                  <ChevronLeft size={18} />
                  {labels.back}
                </button>
              </div>
              {/* Javonga qaytmasdan oldingi/keyingi kitobga o'tish */}
              <div data-anim="4" className="mt-8 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => go(active - 1)}
                  disabled={active === 0}
                  aria-label={labels.prev}
                  className="arrow-btn size-11"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="min-w-[4.5ch] text-center text-sm text-subtle tabular-nums">
                  {position}
                </span>
                <button
                  type="button"
                  onClick={() => go(active + 1)}
                  disabled={active === books.length - 1}
                  aria-label={labels.next}
                  className="arrow-btn size-11"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
            <div
              data-anim="1"
              data-from="right"
              className="aspect-[2/3] w-(--bw) shadow-(--shadow-4) [--bw:min(330px,28vw,calc((100cqh-56px)/1.5))]"
            >
              <Cover book={book} />
            </div>
          </div>

          {/* Telefon: muqova o'rtada, biroz burilgan (3D); matn markazda; pastda strelkalar va
              asosiy tugma. Muqovani yonga surib ham keyingi/oldingi kitobga o'tiladi */}
          <div className="flex min-h-full flex-col mid:hidden">
            <div className="flex items-center justify-between px-3 pt-3">
              <button
                ref={phoneBack}
                type="button"
                onClick={requestClose}
                aria-label={labels.back}
                className="keep-bg flex size-11 items-center justify-center rounded-full bg-soft text-ink"
              >
                <CloseIcon size={20} />
              </button>
              <span className="pr-2 text-[13px] font-semibold text-subtle tabular-nums">
                {position}
              </span>
            </div>
            <div
              className="flex flex-1 touch-pan-y flex-col items-center px-5 pt-8 pb-6 select-none"
              onPointerDown={(e) => (swipe.current = e.clientX)}
              onPointerUp={(e) => {
                const dx = swipe.current === null ? 0 : e.clientX - swipe.current
                swipe.current = null
                if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1))
              }}
            >
              <div data-anim="1" data-from="right" className="[perspective:900px]">
                <div className="flex [transform:rotateY(-18deg)] [transform-style:preserve-3d]">
                  <span
                    aria-hidden="true"
                    className="w-4 shrink-0"
                    style={{ background: `color-mix(in srgb, ${book.cover.bg} 70%, black)` }}
                  />
                  <div className="aspect-[2/3] w-(--bw) shadow-[18px_30px_40px_-20px_rgb(10_10_11/.5)] [--bw:min(52vw,210px)]">
                    <Cover book={book} />
                  </div>
                </div>
              </div>
              <span
                aria-hidden="true"
                className="mt-3 h-4 w-[min(52vw,210px)] rounded-[50%] bg-[radial-gradient(closest-side,rgba(10,10,11,.18),transparent)]"
              />
              <div data-anim="2" className="mt-6 flex flex-col items-center text-center">
                <span className="text-[11px] font-bold tracking-[.12em] text-subtle uppercase">
                  {book.topicLabel}
                </span>
                <h2
                  lang="en"
                  className="mt-2 mb-0 text-[32px] leading-[1.06] font-extrabold tracking-[-.02em] text-balance text-grad"
                >
                  {book.title}
                </h2>
                <p lang="en" className="mt-2.5 mb-0 text-[15px] leading-snug text-muted">
                  {book.authors} · <span className="tabular-nums">{book.year}</span>
                </p>
              </div>
              <div data-anim="3" aria-hidden="true" className="mt-5 flex items-center gap-1.5">
                {books.map((b, n) => (
                  <span
                    key={b.id}
                    className={`h-1.5 rounded-full transition-all duration-300 ${n === active ? 'w-5 bg-accent' : 'w-1.5 bg-line'}`}
                  />
                ))}
              </div>
            </div>
            <div
              data-anim="4"
              className="sticky bottom-0 flex items-center gap-2.5 bg-paper px-5 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))]"
            >
              <button
                type="button"
                onClick={() => go(active - 1)}
                disabled={active === 0}
                aria-label={labels.prev}
                className="keep-bg arrow-btn size-[52px]"
              >
                <ChevronLeft size={20} />
              </button>
              <a
                href="https://www.nurlib.uz"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-accent h-[52px] flex-1 rounded-full"
              >
                {labels.open}
                <ArrowUpRight size={18} />
              </a>
              <button
                type="button"
                onClick={() => go(active + 1)}
                disabled={active === books.length - 1}
                aria-label={labels.next}
                className="keep-bg arrow-btn size-[52px]"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
