'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'

export type PartnerItem = {
  id: string | number
  name: string
  logo: string | null
  url?: string | null
}

/**
 * Hamkorlar: ikki qatorli cheksiz lenta (misoldagidek). Yuqori qator chapga, pastki qator o'ngga
 * sirpanadi; sichqoncha yoki barmoq bilan surish mumkin, sichqoncha ustida turganda to'xtaydi.
 * `prefers-reduced-motion` yoqilgan bo'lsa o'zi aylanmaydi (surish ishlaydi).
 */
export function PartnersMarquee({ items, label }: { items: PartnerItem[]; label: string }) {
  if (!items.length) return null
  // Hamkorlar ikki qatorga bo'linadi; kam bo'lsa ikkala qatorda hammasi chiqadi
  const half = Math.ceil(items.length / 2)
  const rows =
    items.length >= 6 ? [items.slice(0, half), items.slice(half)] : [items, [...items].reverse()]
  return (
    <div className="grid gap-7 lap:gap-10">
      {rows.map((row, i) => (
        <Row key={i} items={row} dir={i === 0 ? -1 : 1} label={i === 0 ? label : undefined} />
      ))}
    </div>
  )
}

const SPEED = 40 // px/soniya

function Row({ items, dir, label }: { items: PartnerItem[]; dir: 1 | -1; label?: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const setRef = useRef<HTMLUListElement>(null)
  const moved = useRef(false)
  const offset = useRef(0)
  const drag = useRef<{ x: number; start: number } | null>(null)
  const [hovered, setHovered] = useState(false)
  const [dragging, setDragging] = useState(false)
  const paused = useRef(false)
  useEffect(() => {
    paused.current = hovered || dragging
  }, [hovered, dragging])

  // Bitta to'plam kamida 8 ta logotipdan iborat bo'lsin — keng ekranda ham bo'sh joy qolmaydi
  const reps = Math.max(1, Math.ceil(8 / items.length))
  const set = Array.from({ length: reps }, () => items).flat()

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000
      last = now
      const w = setRef.current?.offsetWidth ?? 0
      if (!reduce && !paused.current && document.visibilityState === 'visible') {
        offset.current += dir * SPEED * dt
      }
      if (w > 0 && trackRef.current) {
        // [0, w) oralig'ida ushlab turamiz: ikkinchi nusxa birinchisining o'rnini egallaydi
        const x = (((-offset.current % w) + w) % w) * -1
        trackRef.current.style.transform = `translate3d(${x}px,0,0)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [dir])

  const onDown = (e: PointerEvent) => {
    drag.current = { x: e.clientX, start: offset.current }
    moved.current = false
    setDragging(true)
  }
  const onMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!moved.current && Math.abs(dx) > 4) {
      moved.current = true
      // Faqat haqiqiy surishda ushlaymiz — oddiy bosish havolani ochaveradi
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    offset.current = d.start + dx
  }
  const onUp = () => {
    drag.current = null
    setDragging(false)
  }

  return (
    <div
      className={`overflow-hidden select-none touch-pan-y ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      onClickCapture={(e) => {
        // Surishdan keyin havola bosilib ketmasin
        if (moved.current) e.preventDefault()
      }}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            ref={copy === 0 ? setRef : undefined}
            aria-label={copy === 0 ? label : undefined}
            aria-hidden={copy === 1 || undefined}
            className="m-0 flex list-none p-0"
          >
            {set.map((p, n) => (
              <li
                key={n}
                aria-hidden={(copy === 0 && n >= items.length) || undefined}
                className="flex flex-none items-center py-2 pr-11 lap:pr-14"
              >
                <Logo p={p} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

function Logo({ p }: { p: PartnerItem }) {
  const inner = p.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={p.logo}
      alt={p.name}
      draggable={false}
      loading="lazy"
      className="h-11 w-[132px] object-contain lap:h-12 lap:w-40"
    />
  ) : (
    <span className="flex h-11 w-[200px] items-center justify-center text-center text-[17px] leading-tight font-extrabold text-ink/75 transition-colors group-hover:text-accent lap:h-12 lap:w-[230px] lap:text-lg">
      {p.name}
    </span>
  )
  const cls = 'group block opacity-90 transition-opacity hover:opacity-100'
  return p.url ? (
    <a href={p.url} target="_blank" rel="noopener noreferrer" draggable={false} className={cls}>
      {inner}
    </a>
  ) : (
    <span className={cls}>{inner}</span>
  )
}
