'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import type { CarouselImage } from './ImageCarousel'

/**
 * Telefondagi bosh sahifa: "Biz haqimizda" (slayderdan keyin). Bitta oq karta: tepada bitta rasm,
 * birinchi xatboshi ochiq, qolgani "Ko'proq o'qish" yozuvi bilan ochiladi, oxirida ikki fakt qatori
 * (pushti katakda qiymat, yonida izoh).
 */
export function HomeAboutMobile({
  paragraphs,
  highlights,
  images,
}: {
  paragraphs: string[]
  highlights: { value: string; label: string }[]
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

          {highlights.length > 0 && (
            <ul className="m-0 mt-1 flex list-none flex-col gap-3 border-t border-[#E9EBEF] p-0 pt-4">
              {highlights.map((h, i) => (
                <li key={i} className="flex items-center gap-3.5">
                  <span className="flex h-[52px] min-w-16 flex-none items-center justify-center rounded-[14px] bg-[#FDF0F2] px-2.5 text-[19px] font-black tracking-[-0.01em] text-accent tabular-nums">
                    {h.value}
                  </span>
                  <span className="text-[15px] leading-[1.4] font-semibold">{h.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
