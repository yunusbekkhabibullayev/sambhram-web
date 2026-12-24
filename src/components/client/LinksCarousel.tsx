'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState } from 'react'

import { ChevronLeft, ChevronRight, GlobeIcon } from '@/components/icons'

import { useAutoplay } from './useAutoplay'

export type LinkItem = { label: string; url: string; logo?: string }

/**
 * Foydali havolalar karuseli: logotip va nomi, o'ng tepada strelkalar, pastda sahifa chiziqchalari.
 * Kompyuterda 4 ta, planshetda 2 ta, telefonda 1 ta ko'rinadi; barmoq bilan ham suriladi.
 */
export function LinksCarousel({
  title,
  eyebrow,
  items,
  className = '',
}: {
  title: string
  eyebrow?: string
  items: LinkItem[]
  className?: string
}) {
  const t = useTranslations('home')
  const track = useRef<HTMLUListElement>(null)
  const [page, setPage] = useState(0)
  const [pages, setPages] = useState(1)

  const measure = useCallback(() => {
    const el = track.current
    // Kenglik 0 bo'lsa (yashirin oyna, hali chizilmagan) sahifalar soni cheksiz chiqib,
    // butun sahifa qulardi — shunday holatda o'lchamaymiz
    if (!el || el.clientWidth <= 0) return
    const ratio = Math.round(el.scrollWidth / el.clientWidth)
    const total = Number.isFinite(ratio) ? Math.min(50, Math.max(1, ratio)) : 1
    setPages(total)
    const max = el.scrollWidth - el.clientWidth
    setPage(max <= 0 ? 0 : Math.round((el.scrollLeft / max) * (total - 1)))
  }, [])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  const goTo = (p: number) => {
    const el = track.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    el.scrollTo({ left: pages > 1 ? (max * p) / (pages - 1) : 0, behavior: 'smooth' })
  }

  // Har 4 soniyada keyingi sahifa, oxirgisidan keyin boshiga qaytadi
  const autoplay = useAutoplay(() => goTo(page >= pages - 1 ? 0 : page + 1), {
    delay: 4000,
    enabled: pages > 1,
    resetKey: page,
  })

  const arrow =
    'flex size-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-paper text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-default disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink'

  return (
    <div className={className} {...autoplay}>
      <div className="mb-10 flex items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          {eyebrow && (
            <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
              {eyebrow}
            </span>
          )}
          <h2 className="h2">{title}</h2>
        </div>
        {pages > 1 && (
          <div className="flex gap-2">
            <button
              type="button"
              className={arrow}
              onClick={() => goTo(page - 1)}
              disabled={page === 0}
              aria-label={t('prevSlide')}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className={arrow}
              onClick={() => goTo(page + 1)}
              disabled={page >= pages - 1}
              aria-label={t('nextSlide')}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      <ul
        ref={track}
        onScroll={measure}
        className="m-0 flex snap-x snap-mandatory list-none gap-0 overflow-x-auto p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((l) => (
          <li
            key={l.url}
            className="w-full flex-none snap-start pr-6 tab:w-1/2 min-[900px]:w-1/3! lap:w-1/4!"
          >
            <a
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[96px] items-center gap-5"
            >
              <span className="flex size-20 flex-none items-center justify-center">
                {l.logo ? (
                  <Image
                    src={l.logo}
                    alt=""
                    width={80}
                    height={80}
                    sizes="80px"
                    className="h-auto max-h-20 w-auto max-w-20 object-contain"
                  />
                ) : (
                  <span className="flex size-[72px] items-center justify-center rounded-[10px] bg-soft text-accent">
                    <GlobeIcon size={30} />
                  </span>
                )}
              </span>
              <span className="text-[17px] leading-[1.45] font-semibold text-ink max-tab:text-base transition-colors group-hover:text-grad">
                {l.label}
              </span>
            </a>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <div className="mt-6 flex justify-center gap-3">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={t('slide', { n: i + 1 })}
              aria-current={i === page}
              className="flex h-11 cursor-pointer items-center"
            >
              <span
                className={`block h-1 w-8 rounded-full transition-colors ${i === page ? 'bg-accent' : 'bg-line'}`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
