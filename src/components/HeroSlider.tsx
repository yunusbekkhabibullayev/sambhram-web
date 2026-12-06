'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { Link } from '@/i18n/navigation'

import { ArrowRight, ChevronLeft, ChevronRight } from './icons'

export type Slide = {
  tag?: string | null
  a?: string | null
  b?: string | null
  c?: string | null
  text?: string | null
  image?: string | null
  alt?: string
}

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const t = useTranslations()
  const [i, setI] = useState(0)
  if (!slides.length) return null
  const s = slides[i]
  const go = (n: number) => setI((n + slides.length) % slides.length)

  return (
    <div
      className="phd relative flex min-h-[420px] items-end overflow-hidden rounded-[28px] text-white tab:min-h-[520px]"
      aria-roledescription="carousel"
      aria-label={t('home.slides')}
    >
      {s.image ? (
        <>
          <Image src={s.image} alt={s.alt ?? ''} fill priority sizes="(max-width: 1280px) 100vw, 1280px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/55 to-black/25" aria-hidden="true" />
        </>
      ) : (
        <div className="absolute top-5 right-6 text-xs font-semibold text-white/60" aria-hidden="true">
          [{t('common.photo')} — 1920×1080]
        </div>
      )}
      <div className="relative box flex max-w-[680px] flex-col gap-5" aria-live="polite">
        {s.tag && <span className="self-start rounded-full bg-white/15 px-3.5 py-2 text-[13px] font-semibold">{s.tag}</span>}
        <h1 className="h1">
          {s.a}
          <span className="text-accent-light">{s.b}</span>
          {s.c}
        </h1>
        {s.text && <p className="m-0 text-[17px] leading-[1.6] text-white/90">{s.text}</p>}
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/qabul#ariza" className="btn btn-white">
            {t('nav.apply')} <ArrowRight />
          </Link>
          <Link href="/talim" className="btn btn-glass">
            {t('home.programsCta')}
          </Link>
        </div>
        {slides.length > 1 && (
          <div role="group" aria-label={t('home.slides')} className="-ml-2.5 flex">
            {slides.map((_, n) => (
              <button
                key={n}
                type="button"
                onClick={() => go(n)}
                aria-label={t('home.slide', { n: n + 1 })}
                aria-current={n === i ? 'true' : undefined}
                className="flex size-11 cursor-pointer items-center justify-center"
              >
                <span className={`block h-1.5 rounded-full transition-all ${n === i ? 'w-8 bg-white' : 'w-3 bg-white/45'}`} />
              </button>
            ))}
          </div>
        )}
      </div>
      {slides.length > 1 && (
        <div className="absolute right-6 bottom-6 hidden gap-2.5 tab:flex">
          <button
            type="button"
            onClick={() => go(i - 1)}
            aria-label={t('home.prevSlide')}
            className="flex size-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-white/60"
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => go(i + 1)}
            aria-label={t('home.nextSlide')}
            className="flex size-12 cursor-pointer items-center justify-center rounded-full bg-white text-ink"
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  )
}
