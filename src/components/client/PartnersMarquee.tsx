'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'

import { partnerMark, partnerShort } from '@/lib/partners'

export type PartnerItem = {
  id: string | number
  name: string
  logo: string | null
  url?: string | null
  country?: string | null
  /** Logotip keng (nomi yozilgan) — yoniga nom qo'shilmaydi */
  wide?: boolean
}

/**
 * Hamkorlar: ikki qatorli cheksiz lenta (misoldagidek). Yuqori qator chapga, pastki qator o'ngga
 * sirpanadi; sichqoncha yoki barmoq bilan surish mumkin, sichqoncha ustida turganda to'xtaydi.
 * `prefers-reduced-motion` yoqilgan bo'lsa o'zi aylanmaydi (surish ishlaydi).
 */
export function PartnersMarquee({
  items,
  label,
  logos = false,
}: {
  items: PartnerItem[]
  label: string
  /** Kompyuter: kartasiz logotiplar ikki qatorda qarama-qarshi yo'nalishda, chetlari so'nadi */
  logos?: boolean
}) {
  if (!items.length) return null
  if (logos) {
    const half = Math.ceil(items.length / 2)
    const rows = items.length >= 4 ? [items.slice(0, half), items.slice(half)] : [items, items]
    return (
      <div className="grid gap-6">
        {rows.map((row, i) => (
          <Row
            key={i}
            items={row}
            dir={i === 0 ? -1 : 1}
            label={i === 0 ? label : undefined}
            logos
          />
        ))}
      </div>
    )
  }
  // Hamkorlar ikki qatorga bo'linadi; kam bo'lsa ikkala qatorda hammasi chiqadi
  const half = Math.ceil(items.length / 2)
  const rows =
    items.length >= 6 ? [items.slice(0, half), items.slice(half)] : [items, [...items].reverse()]
  return (
    <div className="grid gap-4">
      {rows.map((row, i) => (
        <Row key={i} items={row} dir={i === 0 ? -1 : 1} label={i === 0 ? label : undefined} />
      ))}
    </div>
  )
}

const SPEED = 40 // px/soniya

function Row({
  items,
  dir,
  label,
  logos = false,
}: {
  items: PartnerItem[]
  dir: 1 | -1
  label?: string
  logos?: boolean
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const setRef = useRef<HTMLUListElement>(null)
  const moved = useRef(false)
  const offset = useRef(0)
  const drag = useRef<{ x: number; start: number } | null>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [dragging, setDragging] = useState(false)
  const paused = useRef(false)
  useEffect(() => {
    paused.current = hovered || dragging || focused
  }, [hovered, dragging, focused])

  // Bitta to'plam kamida 8 ta logotipdan iborat bo'lsin — keng ekranda ham bo'sh joy qolmaydi
  const reps = Math.max(1, Math.ceil((logos ? 6 : 8) / items.length))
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
      className={`overflow-hidden select-none touch-pan-y ${dragging ? 'cursor-grabbing' : 'cursor-grab'} ${logos ? '[mask-image:linear-gradient(90deg,transparent,#000_120px,#000_calc(100%-120px),transparent)]' : ''}`}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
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
            // Takror nusxadagi havolalarga Tab bilan o'tilmaydi
            inert={copy === 1 || undefined}
            className="m-0 flex list-none p-0"
          >
            {set.map((p, n) => (
              <li
                key={n}
                aria-hidden={(copy === 0 && n >= items.length) || undefined}
                inert={(copy === 0 && n >= items.length) || undefined}
                className={`flex flex-none items-center py-1 ${logos ? 'pr-16' : 'pr-4'}`}
              >
                {logos ? <LogoMark p={p} /> : <Logo p={p} />}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

/** Telefondagi kabi karta: chapda logotip (bo'lmasa pushti katakda bosh harflar), yonida qisqa nom */
function Logo({ p }: { p: PartnerItem }) {
  const mark = partnerMark(p.name)
  const inner = (
    <span className="flex h-[84px] items-center gap-4 rounded-[10px] border border-line2 bg-paper pr-6 pl-3 transition-colors group-hover:border-accent/40">
      {p.logo ? (
        <span className="flex h-14 w-20 flex-none items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.logo}
            alt=""
            draggable={false}
            loading="lazy"
            className="max-h-14 max-w-20 object-contain"
          />
        </span>
      ) : (
        <span
          className={`flex size-14 flex-none items-center justify-center rounded-[10px] bg-tint font-black text-accent ${mark.length > 2 ? 'text-base' : 'text-xl'}`}
        >
          <span className="text-grad">{mark}</span>
        </span>
      )}
      <span className="text-base font-bold whitespace-nowrap text-ink transition-colors group-hover:text-grad">
        {partnerShort(p.name)}
      </span>
    </span>
  )
  const cls = 'group block'
  return p.url ? (
    <a href={p.url} target="_blank" rel="noopener noreferrer" draggable={false} className={cls}>
      {inner}
    </a>
  ) : (
    <span className={cls}>{inner}</span>
  )
}

/**
 * Kompyuter: kartasiz logotip. Keng logotipda (nomi rasmning o'zida) faqat rasm, gerb shaklidagi
 * logotip yonida esa universitet nomi; logotip bo'lmasa bosh harflar katakchasi va nom.
 */
function LogoMark({ p }: { p: PartnerItem }) {
  const mark = partnerMark(p.name)
  const inner = (
    <span className="flex h-20 items-center gap-3.5">
      {p.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={p.logo}
          alt=""
          draggable={false}
          loading="lazy"
          className={`w-auto flex-none object-contain ${p.wide ? 'h-12 max-w-[220px]' : 'h-16 max-w-24'}`}
        />
      ) : (
        <span className="flex size-14 flex-none items-center justify-center rounded-[10px] bg-tint text-lg font-bold">
          <span className="text-grad">{mark}</span>
        </span>
      )}
      {!p.wide && (
        <span className="line-clamp-2 max-w-[210px] text-[17px] leading-[1.25] font-bold text-ink transition-colors duration-150 group-hover:text-grad group-focus-visible:text-grad">
          {partnerShort(p.name)}
        </span>
      )}
    </span>
  )
  const cls = 'group block rounded-[10px] outline-offset-4'
  return p.url ? (
    <a
      href={p.url}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      aria-label={p.wide ? p.name : undefined}
      className={cls}
    >
      {inner}
    </a>
  ) : (
    <span
      role={p.wide ? 'img' : undefined}
      aria-label={p.wide ? p.name : undefined}
      className={cls}
    >
      {inner}
    </span>
  )
}
