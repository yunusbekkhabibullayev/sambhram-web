'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Telefondagi sahifa bo'limlari qatori: sarlavha ostida yopishib turadi, ekrandagi bo'lim
 * qizil bo'ladi va qator o'zi o'sha tugmaga suriladi. Bosilganda bo'limga o'tadi.
 */
export function SectionNav({
  items,
  label,
}: {
  items: { id: string; label: string }[]
  label: string
}) {
  const [active, setActive] = useState(items[0]?.id)
  const bar = useRef<HTMLDivElement>(null)
  const ids = items.map((i) => i.id).join(',')

  useEffect(() => {
    const els = ids
      .split(',')
      .map((id) => document.getElementById(id))
      .filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-140px 0px -55% 0px' },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [ids])

  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`)
    if (!el || !bar.current) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    bar.current.scrollTo({ left: el.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' })
  }, [active])

  return (
    <nav
      aria-label={label}
      className="sticky top-[72px] z-30 border-b border-[#EEF0F3] bg-[#F8FAFC]/[.92] backdrop-blur-[10px]"
    >
      <div
        ref={bar}
        data-reveal
        className="flex gap-2 overflow-x-auto px-4 py-3 mask-[linear-gradient(90deg,#000_85%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((i) => {
          const on = i.id === active
          return (
            <a
              key={i.id}
              href={`#${i.id}`}
              data-id={i.id}
              aria-current={on ? 'true' : undefined}
              className={`press flex h-9 flex-none items-center rounded-full border px-3.5 text-[13px] font-bold whitespace-nowrap transition-colors duration-200 ${on ? 'border-accent bg-accent text-white' : 'border-[#E5E7EB] bg-white text-[#374151]'}`}
            >
              {i.label}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
