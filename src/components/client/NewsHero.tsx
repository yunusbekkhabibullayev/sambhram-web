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

  // Har bir slayd 6 soniya turadi; foydalanuvchi o'zi almashtirsa hisob qaytadan boshlanadi
  // (faol nuqtaning to'lishi bilan bir vaqtda)
  useEffect(() => {
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      if (!document.hidden) goTo((cur + 1) % n)
    }, 6000)
    return () => window.clearInterval(id)
  }, [cur, n])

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
            // Faqat birinchi slayd matni paydo bo'lish animatsiyasi bilan chiqadi; qolganlari
            // surilib kelganda tayyor turadi (kech paydo bo'lmasin)
            data-no-reveal={k > 0 || undefined}
            className="relative h-full w-full flex-none snap-start"
          >
            {/* Fon rasm joyida turadi, siljimaydi */}
            <div data-no-reveal className="absolute inset-0 [&_.cms-img]:h-full">
              {s.image}
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(40,4,10,0)_38%,rgba(40,4,10,.55)_62%,rgba(40,4,10,.92)_100%)]" />
            {/* Matn pastki qatordan (tugma va nuqtalar) doim 24px yuqorida tugaydi */}
            <div className="absolute inset-x-4 bottom-[100px] flex flex-col items-start gap-3 text-white">
              <span
                data-reveal
                className="rounded-[4px] border border-white/35 bg-white/[.14] backdrop-blur-[8px] px-3 py-1.5 text-[13px] font-bold tabular-nums"
              >
                {s.date}
              </span>
              <h2 className="m-0 line-clamp-3 text-[22px] leading-[1.25] font-extrabold tracking-[-0.01em] text-pretty">
                {s.title}
              </h2>
            </div>
          </div>
        ))}
      </div>
      {n > 1 && (
        <span
          aria-hidden="true"
          className="absolute top-4 right-4 rounded-[4px] border border-white/35 bg-white/[.14] backdrop-blur-[8px] px-2.5 py-[5px] text-xs font-bold text-white tabular-nums"
        >
          {String(Math.min(cur, n - 1) + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
        </span>
      )}
      {/* Tugma chapda, nuqtalar o'ngda; slaydlar ustida turadi */}
      <div className="absolute inset-x-4 bottom-8 flex h-11 items-center justify-between">
        <Link
          href={slides[Math.min(cur, n - 1)].href}
          data-reveal
          className="press flex h-11 items-center gap-2.5 border-[1.6px] border-white px-5 text-sm font-bold tracking-[.04em] text-white uppercase"
        >
          {more}
          <ArrowRight size={18} />
        </Link>
        {n > 1 && (
          <div data-reveal className="flex items-center">
            {slides.map((_, k) => (
              <button
                key={k}
                type="button"
                onClick={() => goTo(k)}
                aria-label={slideLabel.replace('{n}', String(k + 1))}
                aria-current={k === cur ? 'true' : undefined}
                className={`flex h-11 cursor-pointer items-center justify-center ${k === cur ? 'w-10' : 'w-5'}`}
              >
                <span
                  className={`relative block h-1 overflow-hidden rounded-[2px] bg-white/40 transition-[width] duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${k === cur ? 'w-7' : 'w-2'}`}
                >
                  {/* O'tgan slaydlar to'liq, faoli 6 soniyada to'ladi */}
                  {k < cur && <span className="absolute inset-0 bg-white" />}
                  {k === cur && (
                    <span
                      key={cur}
                      className="absolute inset-0 origin-left bg-white motion-safe:animate-[hero-fill_6s_linear_both]"
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
