'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

/**
 * Telefon uchun bosh sahifadagi videolar lentasi kabi harakat: kartalar chapga to'xtovsiz sekin
 * siljiydi, oxiriga yetganda boshidan davom etadi (ro'yxat ikki marta chiziladi). Barmoq bilan surish
 * mumkin; surilgandan keyingi bosish havolani ochmaydi. Ostida nuqtalar va "1 / 5".
 * Ekranda ko'rinmasa yoki `prefers-reduced-motion` yoqilgan bo'lsa siljimaydi.
 * `children` — <li> elementlari.
 */
export function MarqueeRail({ children, count }: { children: ReactNode; count: number }) {
  const box = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const x = useRef(16)
  const visible = useRef(false)
  const drag = useRef<{ start: number; from: number; moved: boolean } | null>(null)
  const [cur, setCur] = useState(0)

  useEffect(() => {
    const el = track.current
    const wrap = box.current
    if (!el || !wrap) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting))
    io.observe(wrap)
    let raf = 0
    let last = performance.now()
    let shown = 0
    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      const set = el.scrollWidth / 2
      if (!still && visible.current && !drag.current) x.current -= (18 * dt) / 1000
      if (set > 0) {
        if (x.current <= 16 - set) x.current += set
        if (x.current > 16) x.current -= set
      }
      el.style.transform = `translate3d(${x.current}px,0,0)`
      // Chap chetdagi karta — faol nuqta
      const first = el.querySelector('li')
      if (first) {
        const step = first.offsetWidth + 12
        const i = (((Math.round((16 - x.current) / step) % count) + count) % count) | 0
        if (i !== shown) setCur((shown = i))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [count])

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
    const d = drag.current
    setTimeout(() => {
      if (drag.current === d) drag.current = null
    }, 0)
  }

  const list = 'm-0 flex list-none gap-3 p-0 pr-3 [&>li]:w-[232px] [&>li]:flex-none'

  return (
    <div className="flex flex-col gap-5">
      <div ref={box} className="-mx-4 overflow-hidden">
        <div
          ref={track}
          className="flex w-max touch-pan-y will-change-transform select-none [&_img]:pointer-events-none"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={onUp}
          onClickCapture={(e) => {
            if (drag.current?.moved) e.preventDefault()
          }}
        >
          <ul className={list}>{children}</ul>
          <ul className={list} aria-hidden="true" inert>
            {children}
          </ul>
        </div>
      </div>
      {count > 1 && (
        <div className="flex items-center justify-between">
          <span aria-hidden="true" className="flex gap-1.5">
            {Array.from({ length: count }, (_, i) => (
              <span
                key={i}
                className={`h-1 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${i === cur ? 'w-5 bg-accent' : 'w-2 bg-line'}`}
              />
            ))}
          </span>
          <span className="text-[13px] font-semibold text-subtle tabular-nums">
            {cur + 1} / {count}
          </span>
        </div>
      )}
    </div>
  )
}
