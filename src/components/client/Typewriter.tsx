'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Matnni ekranga kirganda harfma-harf yozadi, oxirida miltillovchi kursor.
 * To'liq matn joyni egallab turadi (sahifa sakramaydi) va ekran o'quvchilarga darhol beriladi.
 * `prefers-reduced-motion` yoqilgan bo'lsa matn birdaniga ko'rinadi.
 */
export function Typewriter({
  text,
  speed = 18,
  typedClassName = '',
}: {
  text: string
  speed?: number
  typedClassName?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const out = useRef<HTMLSpanElement>(null)
  // Faqat yozish boshlanganini bildiradi; har bir harf React state orqali emas, to'g'ridan-to'g'ri DOM'ga yoziladi
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: number | undefined
    setTyping(true)
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        let i = 0
        timer = window.setInterval(() => {
          i += 1
          if (out.current) out.current.textContent = text.slice(0, i)
          if (i >= text.length) window.clearInterval(timer)
        }, speed)
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearInterval(timer)
    }
  }, [text, speed])

  return (
    <span ref={ref} className="relative inline-block">
      <span className={typing ? 'invisible' : ''}>{text}</span>
      {typing && (
        <span aria-hidden="true" className="absolute inset-0">
          <span ref={out} className={typedClassName} />
          <span className="ml-0.5 inline-block h-[0.82em] w-0.5 animate-[typewriter-blink_.9s_step-end_infinite] bg-accent align-[-0.08em]" />
        </span>
      )}
    </span>
  )
}
