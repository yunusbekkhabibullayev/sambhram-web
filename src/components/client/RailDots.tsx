'use client'

import { useEffect, useState } from 'react'

/**
 * Yon tomonga suriladigan ro'yxat ostidagi ko'rsatkich: nuqtalar (faoli uzunroq va qizil) va "1 / 5".
 * Ro'yxatni id bo'yicha topib, surilishiga qarab joriy kartani hisoblaydi. Faqat ko'rsatadi, bosilmaydi.
 */
export function RailDots({ target, count }: { target: string; count: number }) {
  const [cur, setCur] = useState(0)

  useEffect(() => {
    const el = document.getElementById(target)
    if (!el) return
    const update = () => {
      const first = el.firstElementChild as HTMLElement | null
      if (!first) return
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0
      const step = first.offsetWidth + gap
      const max = el.scrollWidth - el.clientWidth
      // Oxiriga yetganda oxirgi karta faol (oxirgi kartalar chapga to'liq surila olmaydi)
      const i = el.scrollLeft >= max - 2 ? count - 1 : Math.round(el.scrollLeft / step)
      setCur(Math.min(count - 1, Math.max(0, i)))
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [target, count])

  if (count < 2) return null
  return (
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
  )
}
