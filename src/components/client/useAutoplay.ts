'use client'

import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from 'react'

/**
 * Karuselni har `delay` ms da keyingi slaydga o'tkazadi.
 * - `resetKey` o'zgarsa (masalan, foydalanuvchi strelkani bosdi) taymer qaytadan boshlanadi.
 * - Sichqoncha ustida turganda yoki ichidagi tugmaga fokus tushganda to'xtaydi.
 * - Tab yashirin bo'lsa yoki `prefers-reduced-motion` yoqilgan bo'lsa aylanmaydi.
 * Qaytgan handler'larni karusel ildiz elementiga yoyib qo'yish kerak.
 */
export function useAutoplay(
  next: () => void,
  {
    delay = 6000,
    enabled = true,
    resetKey,
  }: { delay?: number; enabled?: boolean; resetKey?: unknown },
) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const nextRef = useRef(next)

  useEffect(() => {
    nextRef.current = next
  })

  useEffect(() => {
    if (!enabled || hovered || focused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') nextRef.current()
    }, delay)
    return () => window.clearInterval(id)
  }, [enabled, hovered, focused, delay, resetKey])

  return {
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType === 'mouse') setHovered(true)
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType === 'mouse') setHovered(false)
    },
    onFocus: (e: FocusEvent) => {
      // Faqat klaviatura fokusida to'xtatamiz (sichqoncha bosishidan keyin aylanish davom etadi)
      if ((e.target as HTMLElement).matches?.(':focus-visible')) setFocused(true)
    },
    onBlur: (e: FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
    },
  }
}
