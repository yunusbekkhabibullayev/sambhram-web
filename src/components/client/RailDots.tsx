'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Yon tomonga suriladigan ro'yxat ostidagi ko'rsatkich: nuqtalar (faoli uzunroq va qizil) va "1 / 5".
 * Ro'yxatni id bo'yicha topib, surilishiga qarab joriy kartani hisoblaydi.
 * `autoplay` berilsa, karusel kabi har `autoplay` ms da keyingi kartaga silliq o'tadi, oxiridan boshiga
 * qaytadi. Foydalanuvchi tegsa to'xtaydi va bir oz kutib davom etadi; ekranda ko'rinmasa, tab yashirin
 * bo'lsa yoki `prefers-reduced-motion` yoqilgan bo'lsa aylanmaydi.
 */
export function RailDots({
  target,
  count,
  autoplay = 0,
}: {
  target: string
  count: number
  autoplay?: number
}) {
  const [cur, setCur] = useState(0)
  const curRef = useRef(0)

  useEffect(() => {
    const el = document.getElementById(target)
    if (!el) return
    const step = () => {
      const first = el.firstElementChild as HTMLElement | null
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0
      return first ? first.offsetWidth + gap : el.clientWidth
    }
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      // Oxiriga yetganda oxirgi karta faol (oxirgi kartalar chapga to'liq surila olmaydi)
      const i = el.scrollLeft >= max - 2 ? count - 1 : Math.round(el.scrollLeft / step())
      curRef.current = Math.min(count - 1, Math.max(0, i))
      setCur(curRef.current)
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)

    // --- Avtomatik o'tish ---
    let timer = 0
    let visible = false
    let pausedUntil = 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Brauzerning o'z silliq surishi: kompozitorda ishlaydi va snap bilan to'qnashmaydi
    // (kadrma-kadr scrollLeft o'zgartirish telefonda titrab, oxirida "sakrardi")
    const slideTo = (left: number) => el.scrollTo({ left, behavior: 'smooth' })

    const next = () => {
      const max = el.scrollWidth - el.clientWidth
      if (max <= 0 || !visible || document.visibilityState !== 'visible') return
      if (Date.now() < pausedUntil) return
      const n = curRef.current >= count - 1 ? 0 : curRef.current + 1
      slideTo(Math.min(max, n * step()))
    }

    // Foydalanuvchi o'zi sursa: harakat to'xtaydi, 6 soniyadan keyin davom etadi
    const hold = () => {
      pausedUntil = Date.now() + 6000
    }

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.5 })
    if (autoplay > 0 && !reduced && count > 1) {
      io.observe(el)
      el.addEventListener('pointerdown', hold, { passive: true })
      el.addEventListener('touchstart', hold, { passive: true })
      el.addEventListener('wheel', hold, { passive: true })
      timer = window.setInterval(next, autoplay)
    }

    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      el.removeEventListener('pointerdown', hold)
      el.removeEventListener('touchstart', hold)
      el.removeEventListener('wheel', hold)
      io.disconnect()
      window.clearInterval(timer)
    }
  }, [target, count, autoplay])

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
