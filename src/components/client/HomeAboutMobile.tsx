'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'

import { Link } from '@/i18n/navigation'

import { ArrowRight } from '../icons'
import type { CarouselImage } from './ImageCarousel'

/**
 * Telefondagi bosh sahifa: "Biz haqimizda" (slayderdan keyin, yangiliklardan oldin).
 * Yonga suriladigan rasmlar (hisoblagich, nuqtalar, yorliq), kartasiz ikki raqam,
 * birinchi xatboshi ochiq, qolgani "Ko'proq o'qish" ortida, "Batafsil" tugmasi.
 */
export function HomeAboutMobile({
  paragraphs,
  highlights,
  images,
  tag,
}: {
  paragraphs: string[]
  highlights: { value: string; label: string }[]
  images: CarouselImage[]
  tag?: string | null
}) {
  const t = useTranslations()
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const [first, ...rest] = paragraphs
  if (!first) return null

  const onScroll = () => {
    const el = track.current
    if (!el) return
    setActive(Math.round(el.scrollLeft / el.clientWidth))
  }

  return (
    <section data-stagger className="flex flex-col gap-4 px-4 pt-10 pb-2">
      <div className="flex flex-col gap-1.5">
        <span data-reveal className="text-xs font-bold tracking-[.12em] text-accent uppercase">
          {t('nav.about')}
        </span>
        <h2 className="m-0 text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]">
          {t('home.aboutTitle')}
        </h2>
      </div>

      {images.length > 0 && (
        <div
          data-reveal
          className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-[#E5E7EB]"
        >
          <div
            ref={track}
            onScroll={onScroll}
            className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((img, i) => (
              <div key={img.src} className="relative h-full w-full flex-none snap-start">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="100vw"
                  priority={i === 0}
                  className="object-cover"
                />
              </div>
            ))}
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-black/55 to-transparent"
          />
          {images.length > 1 && (
            <span
              aria-live="polite"
              className="absolute top-3 right-3 rounded-lg bg-[#111827]/55 px-2.5 py-1 text-xs font-bold text-white tabular-nums"
            >
              {active + 1} / {images.length}
            </span>
          )}
          {tag && (
            <span className="absolute bottom-3.5 left-3.5 rounded-full bg-white px-[11px] py-1.5 text-xs font-bold tracking-[.04em] text-accent">
              {tag}
            </span>
          )}
          {images.length > 1 && (
            <span aria-hidden="true" className="absolute right-3.5 bottom-[18px] flex gap-[5px]">
              {images.map((img, i) => (
                <i
                  key={img.src}
                  className={`block h-1.5 rounded-[3px] transition-[width,background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${i === active ? 'w-[18px] bg-white' : 'w-1.5 bg-white/50'}`}
                />
              ))}
            </span>
          )}
        </div>
      )}

      {/* Raqamlar: kartasiz, ingichka chiziq bilan ajratilgan */}
      {highlights.length > 0 && (
        <div data-reveal className="flex px-0.5 py-1">
          {highlights.map((h, i) => (
            <div
              key={i}
              className={`flex flex-1 flex-col gap-2 ${i === 0 ? 'pr-4' : 'border-l border-[#E9EBEF] pl-4'}`}
            >
              <span aria-hidden="true" className="block h-[3px] w-7 rounded-sm bg-accent" />
              <span className="text-[34px] leading-none font-black tracking-[-0.02em] text-accent tabular-nums">
                {h.value}
              </span>
              <span className="text-sm leading-[1.4] text-[#4B5563]">{h.label}</span>
            </div>
          ))}
        </div>
      )}

      <div
        data-reveal
        className="flex flex-col gap-3 rounded-2xl border border-[#E9EBEF] bg-white px-4 py-[18px]"
      >
        <p className="m-0 text-base leading-[1.6] text-[#374151]">{first}</p>
        {rest.length > 0 && (
          <>
            <div
              id="about-more"
              className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="flex min-h-0 flex-col gap-3 overflow-hidden" inert={!open}>
                {rest.map((x, i) => (
                  <p key={i} className="m-0 text-base leading-[1.6] text-[#374151]">
                    {x}
                  </p>
                ))}
              </div>
            </div>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="about-more"
              onClick={() => setOpen((o) => !o)}
              className="press mt-1 flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#FDF0F2] text-sm font-bold text-accent"
            >
              {open ? t('home.readLess') : t('home.readMore')}
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${open ? 'rotate-180' : ''}`}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </>
        )}
      </div>

      <Link
        data-reveal
        href="/universitet"
        className="press flex h-[50px] items-center justify-center gap-2 rounded-xl border-[1.5px] border-accent text-[15px] font-bold text-accent"
      >
        {t('common.more')}
        <ArrowRight size={16} />
      </Link>
    </section>
  )
}
