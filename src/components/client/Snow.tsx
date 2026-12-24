'use client'

import { useEffect, useRef } from 'react'

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; a: number }

/**
 * Qor yog'ishi: butun ekran ustida qotirilgan shaffof canvas (bosishlarga xalaqit bermaydi).
 * Faqat qishda (dekabr, yanvar, fevral — Toshkent vaqti bilan) ko'rinadi.
 * Uchqunlar oq va och havorang — oq fonda ham ko'rinadi. "Harakatni kamaytirish" yoqilgan
 * qurilmalarda ko'rsatilmaydi; sahifa ko'rinmayotganda (boshqa tab) to'xtaydi.
 */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const month = Number(
      new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'Asia/Tashkent' }).format(
        new Date(),
      ),
    )
    if (![12, 1, 2].includes(month)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    let flakes: Flake[] = []
    let raf = 0
    let last = performance.now()

    const make = (y?: number): Flake => ({
      x: Math.random() * w,
      y: y ?? Math.random() * h,
      r: 1.2 + Math.random() * 2.6,
      vy: 18 + Math.random() * 42,
      sway: 8 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
      a: 0.45 + Math.random() * 0.45,
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      // O'lchamni CSS (fixed inset-0) beradi: aylantirish chizig'i hisobga olinmaydi, sahifa yonga surilmaydi
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Ekran kengligiga qarab: telefonda kamroq, kompyuterda ko'proq (eng ko'pi 110)
      const count = Math.min(110, Math.round(w / 14))
      flakes = Array.from({ length: count }, () => make())
    }

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        f.y += f.vy * dt
        f.phase += dt * 0.8
        const x = f.x + Math.sin(f.phase) * f.sway
        if (f.y - f.r > h) Object.assign(f, make(-f.r * 2))
        ctx.beginPath()
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(160, 196, 236, ${f.a})`
        ctx.fill()
        ctx.beginPath()
        ctx.arc(x, f.y, f.r * 0.55, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${f.a})`
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(draw)
      }
    }

    resize()
    raf = requestAnimationFrame(draw)
    // Aylantirish chizig'i paydo bo'lganda ham (window resize bo'lmaydi) o'lchamni yangilaydi
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] size-full print:hidden"
    />
  )
}
