'use client'

import { type ReactNode, useRef, useState } from 'react'

import { ChevronLeft, ChevronRight } from '../icons'
import { useAutoplay } from './useAutoplay'

const ARROW =
  'press flex size-11 flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-white text-ink'

/**
 * Telefonda bitta karta ko'rinadi, o'qlar bilan almashadi (karsu.uz dagi "1 / 17" kabi).
 * `head` — o'qlar chapidagi sarlavha; berilmasa "1 / 5" hisoblagich chiqadi. `dots` — pastda sahifalar chizig'i.
 * `autoplay` — shuncha ms da o'zi keyingi kartaga o'tadi (o'q bosilsa taymer qaytadan boshlanadi).
 */
export function Stepper({
  items,
  head,
  dots = false,
  autoplay,
  prevLabel,
  nextLabel,
  className = '',
}: {
  items: ReactNode[]
  head?: ReactNode
  dots?: boolean
  autoplay?: number
  prevLabel: string
  nextLabel: string
  className?: string
}) {
  const [i, setI] = useState(0)
  const touchX = useRef<number | null>(null)
  const n = items.length
  const go = (d: number) => setI((v) => (v + d + n) % n)
  const auto = useAutoplay(() => go(1), {
    delay: autoplay ?? 0,
    enabled: !!autoplay && n > 1,
    resetKey: i,
  })
  if (!n) return null

  return (
    <div className={`flex flex-col gap-3 ${className}`} {...(autoplay ? auto : {})}>
      <div className="flex items-center justify-between gap-3">
        {head ?? (
          <span className="rounded-lg bg-[#F3F4F6] px-3 py-1.5 text-sm font-extrabold tabular-nums">
            {i + 1} / {n}
          </span>
        )}
        {n > 1 && (
          <div data-reveal className="flex flex-none gap-2">
            <button type="button" onClick={() => go(-1)} aria-label={prevLabel} className={ARROW}>
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={nextLabel} className={ARROW}>
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
      {/* Tashqi blok bir marta paydo bo'ladi; ichidagi kartaning o'z almashish animatsiyasi bor */}
      {/* Barmoq bilan chapga/o'ngga surish (50px dan ko'p) — vertikal aylantirish brauzerda qoladi */}
      <div
        data-reveal
        className="touch-pan-y"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || n < 2) return
          const dx = e.changedTouches[0].clientX - touchX.current
          touchX.current = null
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        }}
      >
        <div
          key={i}
          aria-live={autoplay ? 'off' : 'polite'}
          className="transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none starting:translate-x-3 starting:opacity-0"
        >
          {items[i]}
        </div>
      </div>
      {dots && n > 1 && (
        <div data-reveal aria-hidden="true" className="mt-1 flex justify-center gap-1.5">
          {items.map((_, k) => (
            <span
              key={k}
              className={`h-1 rounded-sm transition-[width,background-color] duration-300 ${k === i ? 'w-6 bg-accent' : 'w-3 bg-[#D1D5DB]'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
