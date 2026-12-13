'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import type { CarouselImage } from './ImageCarousel'

/**
 * Telefondagi bosh sahifa: "Biz haqimizda" (slayderdan keyin). Bitta oq karta: tepada bitta rasm,
 * birinchi xatboshi ochiq, qolgani "Ko'proq o'qish" yozuvi bilan ochiladi.
 */
export function HomeAboutMobile({
  paragraphs,
  images,
}: {
  paragraphs: string[]
  images: CarouselImage[]
}) {
  const t = useTranslations()
  const [open, setOpen] = useState(false)
  const [first, ...rest] = paragraphs
  if (!first) return null
  const cover = images[0]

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

      <div data-reveal className="overflow-hidden rounded-2xl border border-[#E9EBEF] bg-white">
        {cover && (
          <div className="relative aspect-video bg-[#E5E7EB]">
            <Image src={cover.src} alt={cover.alt} fill sizes="100vw" className="object-cover" />
          </div>
        )}
        <div className="flex flex-col gap-3 px-4 pt-[18px] pb-4">
          <p className="m-0 text-base leading-[1.6] text-[#374151]">{first}</p>
          {rest.length > 0 && (
            <>
              <div
                id="about-more"
                className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${open ? 'grid-rows-[1fr]' : '-mt-3 grid-rows-[0fr]'}`}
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
                className="press -my-1 flex min-h-11 cursor-pointer items-center gap-1.5 self-start text-[15px] font-bold text-accent"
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
      </div>
    </section>
  )
}
