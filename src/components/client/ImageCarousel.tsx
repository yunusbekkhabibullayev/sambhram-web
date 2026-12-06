'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { ChevronLeft, ChevronRight } from '@/components/icons'

import { useAutoplay } from './useAutoplay'

export type CarouselImage = { src: string; alt: string }

/** Rasmlar karuseli: o'ng pastki burchakda oldingi/keyingi tugmalari. */
export function ImageCarousel({
  images,
  className = '',
}: {
  images: CarouselImage[]
  className?: string
}) {
  const t = useTranslations('news')
  const [active, setActive] = useState(0)
  const go = (d: number) => setActive((i) => (i + d + images.length) % images.length)
  // Har 5 soniyada keyingi rasm
  const autoplay = useAutoplay(() => go(1), {
    delay: 5000,
    enabled: images.length > 1,
    resetKey: active,
  })
  if (!images.length) return null
  const btn =
    'flex size-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-accent bg-white text-accent shadow-md transition-colors hover:bg-accent hover:text-white tab:size-14'

  return (
    <div className={`relative overflow-hidden rounded-[28px] bg-soft ${className}`} {...autoplay}>
      {images.map((img, i) => (
        <Image
          key={img.src}
          src={img.src}
          alt={i === active ? img.alt : ''}
          aria-hidden={i !== active}
          fill
          sizes="(max-width: 1100px) 100vw, 640px"
          className={`object-cover transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      {images.length > 1 && (
        <div className="absolute right-5 bottom-5 flex gap-3">
          <button type="button" onClick={() => go(-1)} aria-label={t('prevPhoto')} className={btn}>
            <ChevronLeft size={22} />
          </button>
          <button type="button" onClick={() => go(1)} aria-label={t('nextPhoto')} className={btn}>
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </div>
  )
}
