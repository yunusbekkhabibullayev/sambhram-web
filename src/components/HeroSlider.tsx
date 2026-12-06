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
}

/**
 * Bosh sahifa slayderi.
 * - Planshet va kompyuterda matn chapda, rasm ustida chapdan o'ngga so'nadigan qoplama.
 * - Telefonda baland karta, matn pastda, qoplama pastdan.
 * - Strelkalar: ≥1500px da slaydning ikki yonida, undan tor ekranda slayd ostida.
 * - Faqat faol slayd o'qiladi va fokuslanadi (qolganlari inert), sarlavhasi h1.
 */
export function HeroSlider({ slides }: { slides: Slide[] }) {
  const t = useTranslations()
  const [i, setI] = useState(0)
  const touchX = useRef<number | null>(null)
  const many = slides.length > 1
  const go = (n: number) => setI((n + slides.length) % slides.length)
  // Har 6 soniyada keyingi slayd (sichqoncha ustida yoki fokusda to'xtaydi)
  const autoplay = useAutoplay(() => go(i + 1), { delay: 6000, enabled: many, resetKey: i })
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
        className="overflow-hidden rounded-3xl"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || !many) return
          const dx = e.changedTouches[0].clientX - touchX.current
          touchX.current = null
          if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1)
        }}
      >
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(.22,.61,.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${i * 100}%)` }}
        >
          {slides.map((s, n) => {
            const active = n === i
            const Title = active ? 'h1' : 'p'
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
                className="phd relative flex h-[560px] w-full flex-none overflow-hidden rounded-3xl bg-night text-white tab:h-[480px] lap:h-[560px]"
              >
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
                {/* Telefonda pastdan, planshet/kompyuterda chapdan qoplama — matn har qanday rasmda o'qiladi */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,6,8,.88)_0%,rgba(10,6,8,.6)_38%,rgba(10,6,8,.1)_70%,rgba(10,6,8,0)_100%)] tab:bg-[linear-gradient(90deg,rgba(10,6,8,.78)_0%,rgba(10,6,8,.66)_26%,rgba(10,6,8,.3)_52%,rgba(10,6,8,.06)_78%,rgba(10,6,8,0)_94%)]"
                />
                <div
                  className="relative flex w-full flex-col justify-end gap-6 p-5 pb-6 tab:max-w-[56%] tab:justify-between tab:px-10 tab:py-10 lap:max-w-[50%] lap:px-20 lap:py-[60px]"
                  aria-live={active ? 'polite' : undefined}
                >
                  <div className="flex flex-col gap-4 lap:gap-5">
                    {s.tag && (
                      <span
                        style={rise(0)}
                        className={`${anim} text-[13px] font-semibold tracking-[.06em] text-white/75 uppercase`}
                      >
                        {s.tag}
                      </span>
                    )}
                    <Title
                      style={rise(1)}
                      className={`${anim} m-0 text-[32px] leading-[1.15] font-bold tab:text-[38px] lap:text-[46px] lap:leading-[1.2]`}
                    >
                      {s.a}
                      <span className="text-accent-bright">{s.b}</span>
                      {s.c}
                    </Title>
                    {s.text && (
                      <p
                        style={rise(2)}
                        className={`${anim} m-0 text-[15px] leading-[1.45] font-medium text-white/75 tab:text-[17px] lap:text-[20px] lap:leading-[1.4]`}
                      >
                        {s.text}
                      </p>
                    )}
                  </div>
                  <div style={rise(3)} className={anim}>
                    <Link
                      href="/talim"
                      className="sweep sweep-dark inline-flex h-14 w-full items-center justify-center rounded-2xl bg-white px-10 text-[17px] font-extrabold whitespace-nowrap text-ink shadow-[0_8px_24px_-12px_rgba(0,0,0,.45)] transition-colors hover:bg-white/90 tab:w-auto lap:h-[68px] lap:px-12 lap:text-lg"
                    >
                      {t('home.heroCta')}
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {many && (
        <div className="mt-5 flex justify-center gap-4 tab:justify-end min-[1500px]:pointer-events-none min-[1500px]:absolute min-[1500px]:inset-0 min-[1500px]:mt-0">
          <Arrow dir="prev" label={t('home.prevSlide')} onClick={() => go(i - 1)} />
          <Arrow dir="next" label={t('home.nextSlide')} onClick={() => go(i + 1)} />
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
