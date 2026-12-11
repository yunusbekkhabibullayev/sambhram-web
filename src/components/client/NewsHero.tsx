'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

import { Link } from '@/i18n/navigation'

import { ArrowRight } from '../icons'

export type NewsHeroSlide = { href: string; title: string; date: string; image: ReactNode }

/**
 * Telefondagi hero (karsu.uz kabi): butun ekran yangiliklar slayderi.
 * Barmoq bilan suriladi, nuqtalar bosilsa o'sha slaydga o'tadi, 6 soniyada o'zi almashadi.
 */
export function NewsHero({
  slides,
  more,
  label,
  slideLabel,
}: {
  slides: NewsHeroSlide[]
  more: string
  label: string
  /** "{n}-slayd" kabi andoza */
  slideLabel: string
}) {
  const track = useRef<HTMLDivElement>(null)
  const [cur, setCur] = useState(0)
  const n = slides.length

  const goTo = (k: number) => {
    const el = track.current
    if (el) el.scrollTo({ left: k * el.clientWidth, behavior: 'smooth' })
  }

  useEffect(() => {
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      const el = track.current
      if (!el || document.hidden) return
      const k = (Math.round(el.scrollLeft / Math.max(1, el.clientWidth)) + 1) % n
      el.scrollTo({ left: k * el.clientWidth, behavior: 'smooth' })
    }, 6000)
    return () => window.clearInterval(id)
  }, [n])

  if (!n) return null

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="relative h-[600px] bg-[#3A0A12]"
    >
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget
          setCur(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)))
        }}
        className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, k) => (
          <div
            key={s.href}
            role="group"
            aria-roledescription="slide"
            aria-label={slideLabel.replace('{n}', String(k + 1))}
            className="relative h-full w-full flex-none snap-start"
          >
            <div className="absolute inset-0 [&_.cms-img]:h-full">{s.image}</div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(40,4,10,.05)_30%,rgba(40,4,10,.9)_100%)]" />
            <div className="absolute inset-x-5 bottom-[76px] flex flex-col items-start gap-3.5 text-white">
              <span className="rounded-md bg-black/35 px-3 py-1.5 text-[13px] font-bold tracking-[.02em] backdrop-blur-md">
                {s.date}
              </span>
              <h2 className="m-0 line-clamp-4 text-[22px] leading-[1.3] font-extrabold uppercase">
                {s.title}
              </h2>
            </div>
          </div>
        ))}
      </div>
      {/* Tugma va nuqtalar slaydlar ustida turadi */}
      <div className="absolute inset-x-5 bottom-8 flex items-center gap-[18px]">
        <Link
          href={slides[Math.min(cur, n - 1)].href}
          className="press flex h-11 items-center gap-2.5 border-[1.6px] border-white px-5 text-sm font-bold tracking-[.04em] text-white uppercase"
        >
          {more}
          <ArrowRight size={18} />
        </Link>
        {n > 1 && (
          <div className="flex gap-2">
            {slides.map((_, k) => (
              <button
                key={k}
                type="button"
                onClick={() => goTo(k)}
                aria-label={slideLabel.replace('{n}', String(k + 1))}
                aria-current={k === cur ? 'true' : undefined}
                className="flex h-11 cursor-pointer items-center"
              >
                <span
                  className={`block h-2 rounded-[2px] transition-[width,background-color] duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${k === cur ? 'w-[26px] bg-white' : 'w-2 bg-white/45'}`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
