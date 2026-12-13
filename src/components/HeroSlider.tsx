'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useRef, useState, type CSSProperties } from 'react'

import { useAutoplay } from './client/useAutoplay'

import { Link } from '@/i18n/navigation'

import { ChevronLeft, ChevronRight } from './icons'

export type Slide = {
  tag?: string | null
  a?: string | null
  b?: string | null
  c?: string | null
  text?: string | null
  image?: string | null
  alt?: string
  /** Tugma manzili va yozuvi (berilmasa — ta'lim yo'nalishlari) */
  href?: string
  cta?: string
}

/**
 * Bosh sahifa slayderi.
 * - Planshet va kompyuterda matn chapda, rasm ustida chapdan o'ngga so'nadigan qoplama.
 * - Telefonda baland karta, matn pastda, qoplama pastdan.
 * - Strelkalar: ≥1500px da slaydning ikki yonida, undan tor ekranda slayd ostida.
 * - Faqat faol slayd o'qiladi va fokuslanadi (qolganlari inert), sarlavhasi h2 (sahifaning h1 i alohida).
 * - O'zi almashganda ekran o'quvchiga e'lon qilinmaydi (faqat qo'lda almashtirilganda); pauza tugmasi bor.
 */
export function HeroSlider({ slides }: { slides: Slide[] }) {
  const t = useTranslations()
  const [i, setI] = useState(0)
  const touchX = useRef<number | null>(null)
  const many = slides.length > 1
  const [paused, setPaused] = useState(false)
  // Foydalanuvchi o'zi almashtirganmi — faqat shunda yangi slayd ekran o'quvchiga e'lon qilinadi
  const [manual, setManual] = useState(false)
  const go = (n: number) => setI((n + slides.length) % slides.length)
  const goManual = (n: number) => {
    setManual(true)
    go(n)
  }
  // Har 6 soniyada keyingi slayd (sichqoncha ustida, fokusda yoki pauzada to'xtaydi)
  const autoplay = useAutoplay(() => go(i + 1), {
    delay: 6000,
    enabled: many && !paused,
    resetKey: i,
  })
  if (!slides.length) return null

  return (
    <div
      className="relative"
      data-no-reveal
      aria-roledescription="carousel"
      aria-label={t('home.slides')}
      {...autoplay}
    >
      <div
        className="relative overflow-hidden rounded-3xl max-tab:rounded-none"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || !many) return
          const dx = e.changedTouches[0].clientX - touchX.current
          touchX.current = null
          if (Math.abs(dx) > 50) goManual(dx < 0 ? i + 1 : i - 1)
        }}
      >
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(.22,.61,.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${i * 100}%)` }}
        >
          {slides.map((s, n) => {
            const active = n === i
            const Title = active ? 'h2' : 'p'
            // Faol slayd matni ketma-ket pastdan ko'tariladi (slayd almashganda qayta)
            const anim = active ? 'hero-rise' : ''
            return (
              <div
                key={n}
                role="group"
                aria-roledescription="slide"
                aria-label={t('home.slide', { n: n + 1 })}
                aria-hidden={!active}
                inert={!active}
                className="phd relative flex w-full flex-none overflow-hidden rounded-3xl bg-night text-white max-tab:flex-col max-tab:rounded-none max-tab:bg-white max-tab:bg-none max-tab:text-ink tab:h-[560px] lap:h-[560px]"
              >
                {/* Rasm: planshet/kompyuterda butun slayd, telefonda yuqoridagi 460px (matn rasm ostida) */}
                <div className="absolute inset-0 overflow-hidden bg-night max-tab:relative max-tab:h-[460px] max-tab:flex-none">
                  {s.image && (
                    <Image
                      src={s.image}
                      alt={s.alt ?? ''}
                      fill
                      priority={n === 0}
                      sizes="(max-width: 1280px) 100vw, 1280px"
                      className={`object-cover ${active ? 'hero-push' : ''}`}
                    />
                  )}
                  {/* Telefonda faqat pastki qismi qoraytiriladi (sarlavha uchun), planshet/kompyuterda chapdan */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,6,8,0)_45%,rgba(10,6,8,.82)_100%)] tab:bg-[linear-gradient(90deg,rgba(10,6,8,.78)_0%,rgba(10,6,8,.66)_26%,rgba(10,6,8,.3)_52%,rgba(10,6,8,.06)_78%,rgba(10,6,8,0)_94%)]"
                  />
                </div>
                <div
                  className="relative flex w-full flex-col justify-end gap-6 p-5 pb-6 max-tab:static max-tab:gap-4 max-tab:px-4 max-tab:pt-[18px] max-tab:pb-2 tab:max-w-[56%] tab:justify-between tab:px-10 tab:py-10 lap:max-w-[50%] lap:px-20 lap:py-[60px]"
                  aria-live={active && manual ? 'polite' : 'off'}
                >
                  <div className="flex flex-col gap-4 lap:gap-5">
                    {s.tag && (
                      <span
                        style={rise(0)}
                        // Telefonda rasm ustidagi belgi ko'rsatilmaydi
                        className={`${anim} text-[13px] font-semibold tracking-[.06em] text-white/75 uppercase max-tab:hidden`}
                      >
                        {s.tag}
                      </span>
                    )}
                    {/* Telefonda sarlavha rasmning pastki qismida turadi */}
                    <div className="max-tab:absolute max-tab:inset-x-4 max-tab:top-0 max-tab:flex max-tab:h-[440px] max-tab:items-end tab:contents">
                      <Title
                        style={rise(1)}
                        className={`${anim} m-0 line-clamp-4 text-[32px] leading-[1.15] font-bold max-tab:leading-[1.1] max-tab:font-extrabold max-tab:tracking-[-0.02em] max-tab:text-white tab:text-[38px] lap:text-[46px] lap:leading-[1.2]`}
                      >
                        {s.a}
                        <span className="text-accent-bright">{s.b}</span>
                        {s.c}
                      </Title>
                    </div>
                    {s.text && (
                      <p
                        style={rise(2)}
                        className={`${anim} m-0 text-[17px] leading-[1.45] font-medium text-white/85 max-tab:text-[15px] max-tab:leading-[1.55] max-tab:text-muted tab:text-lg lap:text-[22px] lap:leading-[1.4]`}
                      >
                        {s.text}
                      </p>
                    )}
                  </div>
                  {/* Telefonda tugmalar yo'q: matn va slayd nuqtalari yetarli */}
                  <div style={rise(3)} className={`${anim} flex gap-2.5 max-tab:hidden`}>
                    <Link
                      href={s.href ?? '/talim'}
                      className="sweep sweep-dark inline-flex h-14 w-full items-center justify-center rounded-2xl bg-white px-10 text-[17px] font-extrabold whitespace-nowrap text-ink shadow-[0_8px_24px_-12px_rgba(0,0,0,.45)] transition-colors hover:bg-white/90 tab:w-auto lap:h-[68px] lap:px-12 lap:text-lg"
                    >
                      {s.cta ?? t('home.heroCta')}
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        {many && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? t('home.play') : t('home.pause')}
            className="press absolute right-5 bottom-5 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55 max-tab:hidden"
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              {paused ? (
                <path d="M8 5.5v13l11-6.5z" />
              ) : (
                <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
              )}
            </svg>
          </button>
        )}
      </div>

      {many && (
        // Telefonda strelkalar o'rniga nuqtalar (barmoq bilan suriladi)
        <div className="flex justify-center bg-white pb-2 tab:hidden">
          {slides.map((_, n) => (
            <button
              key={n}
              type="button"
              onClick={() => goManual(n)}
              aria-label={t('home.slide', { n: n + 1 })}
              aria-current={n === i ? 'true' : undefined}
              className="flex h-11 cursor-pointer items-center px-[3px]"
            >
              <span
                className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${n === i ? 'w-[22px] bg-accent' : 'w-1.5 bg-[#c9c9cf]'}`}
              />
            </button>
          ))}
        </div>
      )}
      {many && (
        <div className="mt-5 flex justify-center gap-4 max-tab:hidden tab:justify-end min-[1500px]:pointer-events-none min-[1500px]:absolute min-[1500px]:inset-0 min-[1500px]:mt-0">
          <Arrow dir="prev" label={t('home.prevSlide')} onClick={() => goManual(i - 1)} />
          <Arrow dir="next" label={t('home.nextSlide')} onClick={() => goManual(i + 1)} />
        </div>
      )}
    </div>
  )
}

/** hero-rise kechikishi: har bir qator 120ms keyin, slayd siljishidan so'ng boshlanadi */
const rise = (n: number) => ({ '--d': `${250 + n * 120}ms` }) as CSSProperties

function Arrow({
  dir,
  label,
  onClick,
}: {
  dir: 'prev' | 'next'
  label: string
  onClick: () => void
}) {
  const side = dir === 'prev' ? 'min-[1500px]:-left-[72px]' : 'min-[1500px]:-right-[72px]'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`flex size-12 cursor-pointer items-center justify-center rounded-full border border-accent bg-white text-accent transition-colors hover:bg-accent hover:text-white min-[1500px]:pointer-events-auto min-[1500px]:absolute min-[1500px]:top-1/2 min-[1500px]:-mt-6 ${side}`}
    >
      {dir === 'prev' ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
    </button>
  )
}
