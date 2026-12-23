'use client'

import { useEffect, useRef, useState } from 'react'

type Item = { id?: string | null; year?: string | null; text?: string | null }

const DURATION = 4000

/**
 * Universitet tarixi — gorizontal vaqt chizig'i, faol yil navbat bilan almashadi.
 * Faol yil qizil, nuqtasi katta (halqali), matni qalin; undan keyingi chiziq 4 s da qizil
 * bo'lib to'ladi, so'ng keyingi yil faol bo'ladi (aylanib). Blok ekranga kirganda birinchi yildan
 * (1991) boshlanadi; animatsiyasiz holatda (JS yo'q / harakat kamaytirilgan) asosiy sana (2021) faol.
 * Sichqoncha yilga kelsa — o'sha faol va to'xtaydi; blok ko'rinmasa yoki
 * "harakatni kamaytirish" yoqilgan bo'lsa almashmaydi.
 */
export function HistoryCycle({
  items,
  founded,
  gapLabel,
}: {
  items: Item[]
  founded: number
  gapLabel?: string | null
}) {
  const start = founded >= 0 && founded < items.length ? founded : 0
  const [active, setActive] = useState(start)
  const [hold, setHold] = useState(false)
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = ref.current
    if (!el) return
    let seen = false
    const io = new IntersectionObserver(
      ([e]) => {
        const on = e.isIntersecting && !reduced
        // Ekranga har kirganda tarix boshidan (1991) boshlanadi
        if (on && !seen) setActive(0)
        seen = on
        setVisible(on)
      },
      {
        threshold: 0.35,
      },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const running = visible && !hold && items.length > 1

  useEffect(() => {
    if (!running) return
    const id = window.setTimeout(() => setActive((a) => (a + 1) % items.length), DURATION)
    return () => window.clearTimeout(id)
  }, [running, active, items.length])

  return (
    <ol
      ref={ref}
      className="m-0 mt-6 grid list-none p-0 max-lap:min-w-[940px] max-tab:mt-2 max-tab:min-w-0 max-tab:grid-cols-1!"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      onMouseLeave={() => setHold(false)}
    >
      {items.map((h, i) => {
        const on = i === active
        const gap = i === founded - 1
        const last = i === items.length - 1
        return (
          <li
            key={h.id ?? i}
            className={`relative flex flex-col gap-[18px] pr-7 max-tab:grid max-tab:grid-cols-[22px_minmax(0,1fr)] max-tab:gap-x-4 max-tab:gap-y-2 max-tab:pr-0 ${gap && gapLabel ? 'max-tab:pb-14' : 'max-tab:pb-8'}`}
            onMouseEnter={() => {
              setActive(i)
              setHold(true)
            }}
          >
            <span
              className={`text-[34px] leading-none font-extrabold tracking-[-.03em] tabular-nums transition-colors duration-300 ease-out max-tab:col-start-2 max-tab:row-start-1 max-tab:text-[32px] tab:text-[44px] ${on ? 'text-grad' : 'text-ink'}`}
            >
              {h.year || '[...]'}
            </span>
            {/* Telefonda nuqta chapda, chiziq pastga (keyingi yilgacha) */}
            <span
              aria-hidden="true"
              className="relative flex h-[22px] items-center max-tab:col-start-1 max-tab:row-span-2 max-tab:row-start-1 max-tab:h-auto max-tab:items-start max-tab:self-stretch max-tab:pt-1.5"
            >
              {!last && (
                <span
                  className={`absolute top-1/2 right-0 left-[7px] h-0.5 -translate-y-1/2 max-tab:top-[18px] max-tab:right-auto max-tab:left-[10px] max-tab:h-auto max-tab:w-0.5 max-tab:translate-y-0 ${gap && gapLabel ? 'max-tab:-bottom-[68px]' : 'max-tab:-bottom-[44px]'} ${gap ? 'bg-[repeating-linear-gradient(90deg,var(--color-accent)_0_6px,transparent_6px_12px)] opacity-45 max-tab:bg-[repeating-linear-gradient(180deg,var(--color-accent)_0_6px,transparent_6px_12px)]' : 'bg-accent/35'}`}
                />
              )}
              {/* Faol yildan keyingi chiziq qizil bo'lib to'ladi */}
              {!last && on && running && (
                <span
                  key={active}
                  className="absolute top-1/2 right-0 left-[7px] h-0.5 origin-left -translate-y-1/2 bg-accent max-tab:hidden"
                  style={{ animation: `hero-fill ${DURATION}ms linear forwards` }}
                />
              )}
              {gap && gapLabel && (
                <span className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-line bg-white px-2.5 py-0.5 text-[13px] font-bold whitespace-nowrap text-subtle tabular-nums max-tab:top-[calc(100%+4px)] max-tab:left-[34px] max-tab:translate-0">
                  {gapLabel}
                </span>
              )}
              <span className="relative flex size-[22px] items-center max-tab:justify-center">
                <span
                  className={`rounded-full transition-all duration-300 ease-out ${on ? 'size-[22px] bg-accent shadow-[0_0_0_6px_#FDE3E7]' : 'size-3.5 border-[3px] border-accent bg-white'}`}
                />
              </span>
            </span>
            <p
              className={`m-0 max-w-[34ch] text-base leading-[1.6] break-words transition-colors duration-300 ease-out max-tab:col-start-2 max-tab:row-start-2 max-tab:max-w-none max-tab:text-[15px] ${on ? 'font-semibold text-ink' : 'text-muted'}`}
            >
              {h.text}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
