'use client'

import { useEffect, useRef, useState } from 'react'

/** Belgidan keyingi qo'shimcha to'xtash (asosiy tezlikka ko'paytiriladi): gap oxirida, vergulda uzoqroq */
const PAUSE: Record<string, number> = {
  ' ': 0.6,
  ',': 5,
  ';': 5,
  ':': 5,
  '—': 4,
  '–': 4,
  '.': 9,
  '!': 9,
  '?': 9,
}

/**
 * Matnni ekranga kirganda harfma-harf yozadi (tirik yozuv kabi: tezlik biroz o'zgarib turadi,
 * vergul va nuqtadan keyin to'xtaydi), yozilayotgan joyda miltillovchi kursor.
 *
 * - Yozish blok paydo bo'lib (reveal) bo'lgandan keyin boshlanadi — xira matn ustida yozilmaydi.
 * - Qator bo'linishi oldindan to'liq matn bo'yicha belgilangan: yozilmagan qism ko'rinmas holda
 *   joyida turadi, shuning uchun so'zlar qatordan qatorga sakramaydi va sahifa siljimaydi.
 * - Gradient (`className`) butun blokka beriladi — ranglar yozish davomida va oxirida bir xil.
 * - Tugagach kursor 1.6 s turib yo'qoladi. Ekran o'quvchilar to'liq matnni darhol oladi.
 * - `prefers-reduced-motion` yoqilgan bo'lsa matn birdaniga ko'rinadi.
 */
export function Typewriter({
  text,
  speed = 42,
  className = '',
}: {
  text: string
  /** Bir belgiga asosiy vaqt, ms */
  speed?: number
  /** Matn rangi/gradienti (masalan, bg-clip-text) */
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const typedRef = useRef<HTMLSpanElement>(null)
  const restRef = useRef<HTMLSpanElement>(null)
  // idle — hali boshlanmagan (to'liq matn ko'rinadi), typing — yozilmoqda, done — tugadi
  const [phase, setPhase] = useState<'idle' | 'wait' | 'typing' | 'done'>('idle')
  const [caret, setCaret] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer = 0
    let mo: MutationObserver | null = null
    setPhase('wait')

    const type = () => {
      setPhase('typing')
      let i = 0
      const step = () => {
        i += 1
        if (typedRef.current) typedRef.current.textContent = text.slice(0, i)
        if (restRef.current) restRef.current.textContent = text.slice(i)
        if (i >= text.length) {
          setPhase('done')
          timer = window.setTimeout(() => setCaret(false), 1600)
          return
        }
        const jitter = 1 + (Math.random() * 2 - 1) * 0.55
        timer = window.setTimeout(step, speed * jitter + speed * (PAUSE[text[i - 1]] ?? 0))
      }
      timer = window.setTimeout(step, speed)
    }

    // Blok paydo bo'lish animatsiyasi tugashini kutadi (agar u bor bo'lsa)
    const start = () => {
      const box = el.closest<HTMLElement>('.reveal')
      if (!box || box.classList.contains('is-revealed'))
        return void (timer = window.setTimeout(type, 200))
      let started = false
      const go = (delay: number) => {
        if (started) return
        started = true
        mo?.disconnect()
        window.clearTimeout(timer)
        timer = window.setTimeout(type, delay)
      }
      mo = new MutationObserver(() => {
        if (box.classList.contains('is-revealed') || !box.classList.contains('reveal')) go(350)
      })
      mo.observe(box, { attributes: true, attributeFilter: ['class'] })
      // Zaxira: paydo bo'lish belgisi kelmasa ham yozish boshlanadi
      timer = window.setTimeout(() => go(0), 1200)
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        start()
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      mo?.disconnect()
      window.clearTimeout(timer)
    }
  }, [text, speed])

  const animating = phase === 'wait' || phase === 'typing' || phase === 'done'

  return (
    <span ref={ref} className="relative block">
      <span className={`block ${className} ${animating ? 'invisible' : ''}`}>{text}</span>
      {animating && (
        <span aria-hidden="true" className={`absolute inset-0 block ${className}`}>
          <span ref={typedRef} />
          {/* Kursor kenglik egallamaydi — qator bo'linishiga ta'sir qilmaydi */}
          {caret && (
            <span className="relative">
              <span className="absolute top-[.14em] left-[3px] h-[.86em] w-[3px] animate-[typewriter-blink_.9s_step-end_infinite] rounded-[1px] bg-accent" />
            </span>
          )}
          <span ref={restRef} className="invisible">
            {text}
          </span>
        </span>
      )}
    </span>
  )
}
