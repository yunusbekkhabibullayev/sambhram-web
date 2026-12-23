'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { ChevronLeft, ChevronRight } from '@/components/icons'

export type GalleryImage = { src: string; thumb: string; alt: string }

/**
 * Yangilik rasmlari: tepada katta rasm, ostida kichik rasmlar.
 * Kichik rasm bosilsa katta rasm o'rnida ochiladi; strelkalar bilan ham almashtiriladi.
 */
export function NewsGallery({ images }: { images: GalleryImage[] }) {
  const t = useTranslations('news')
  const [active, setActive] = useState(0)
  if (!images.length) return null
  const many = images.length > 1
  const go = (d: number) => setActive((i) => (i + d + images.length) % images.length)
  const cur = images[active]

  return (
    <div className="flex flex-col gap-3" data-no-reveal>
      <div
        // Telefonda rasm ekran kengligida va 16:9 nisbatda — yon tomonlari (rasmdagi yozuv) qirqilmaydi
        className="relative aspect-[16/10] overflow-hidden bg-soft max-tab:-mx-4 max-tab:aspect-video"
        onKeyDown={(e) => {
          if (!many) return
          if (e.key === 'ArrowLeft') go(-1)
          if (e.key === 'ArrowRight') go(1)
        }}
      >
        <Image
          key={cur.src}
          src={cur.src}
          alt={cur.alt}
          fill
          priority={active === 0}
          sizes="(max-width: 1100px) 100vw, 780px"
          className="animate-[gallery-fade_.35s_ease] object-cover"
        />
        {many && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={t('prevPhoto')}
              className="absolute top-1/2 left-3 flex size-11 max-tab:left-2.5 max-tab:size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#b3132b] bg-white text-[#b3132b] shadow-md transition-[scale,background-color,color] duration-150 active:scale-[0.97] [@media(hover:hover)]:hover:bg-grad [@media(hover:hover)]:hover:text-white"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={t('nextPhoto')}
              className="absolute top-1/2 right-3 flex size-11 max-tab:right-2.5 max-tab:size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#b3132b] bg-white text-[#b3132b] shadow-md transition-[scale,background-color,color] duration-150 active:scale-[0.97] [@media(hover:hover)]:hover:bg-grad [@media(hover:hover)]:hover:text-white"
            >
              <ChevronRight size={20} />
            </button>
            <span
              aria-live="polite"
              className="absolute right-3 bottom-3 rounded-md bg-black/55 px-3 py-1 text-[13px] font-bold text-white tabular-nums max-tab:top-3 max-tab:bottom-auto max-tab:px-2.5 max-tab:text-[13px] max-tab:font-semibold"
            >
              {active + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {many && (
        <div className="grid grid-cols-4 gap-2.5 max-tab:gap-2 tab:grid-cols-5 tab:gap-3">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={t('photo', { n: i + 1 })}
              aria-pressed={i === active}
              className={`relative aspect-[4/3] cursor-pointer overflow-hidden outline-offset-2 transition-[opacity,box-shadow] ${
                i === active
                  ? 'opacity-100 ring-[3px] ring-accent max-tab:ring-2'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              <Image src={img.thumb} alt="" fill sizes="160px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
