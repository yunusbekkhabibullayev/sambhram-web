'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'

type Step = { id?: string | null; title: string; text?: string | null; optional?: boolean | null }

const DURATION = 4000

/**
 * Qabul bosqichlari: faol bosqich navbat bilan almashadi.
 * Faol bosqichning tepa chizig'i qizil bo'lib to'ladi (4 s), to'lgach keyingisi faol bo'ladi.
 * Sichqoncha yoki fokus bosqichga kelsa — o'sha bosqich faol va to'xtab turadi.
 * Blok ekranda ko'rinmasa yoki "harakatni kamaytirish" yoqilgan bo'lsa almashmaydi.
 */
export function StepsCycle({
  steps,
  optionalLabel,
}: {
  steps: Step[]
  optionalLabel?: string | null
}) {
  const [active, setActive] = useState(0)
  const [hold, setHold] = useState(false)
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLOListElement>(null)

  useEffect(() => {
    // Harakatni kamaytirish yoqilgan bo'lsa almashtirmaymiz (blok "ko'rinmagan" deb hisoblanadi)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !reduced), {
      threshold: 0.35,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const running = visible && !hold && steps.length > 1

  return (
    <ol
      ref={ref}
      className="m-0 mt-10 grid list-none gap-8 p-0 tab:grid-cols-2 lap:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
      style={{ '--n': Math.min(steps.length, 4) } as CSSProperties}
      onMouseLeave={() => setHold(false)}
    >
      {steps.map((s, i) => {
        const on = i === active
        return (
          <li
            key={s.id ?? i}
            data-reveal
            tabIndex={-1}
            onMouseEnter={() => {
              setActive(i)
              setHold(true)
            }}
            onFocus={() => {
              setActive(i)
              setHold(true)
            }}
            onBlur={() => setHold(false)}
            className="relative flex flex-col gap-3 pt-6"
          >
            {/* Tepa chiziq: kulrang iz, faolida qizil to'lib boradi */}
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-line" />
            {on && (
              <span
                key={`${active}-${running}`}
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-0.5 origin-left bg-accent"
                style={
                  running
                    ? {
                        animation: `hero-fill ${DURATION}ms linear forwards`,
                      }
                    : undefined
                }
                onAnimationEnd={() => setActive((a) => (a + 1) % steps.length)}
              />
            )}
            <span
              aria-hidden="true"
              className={`text-[34px] leading-none font-extrabold tracking-[-.03em] tabular-nums transition-colors duration-300 ease-out tab:text-[44px] ${on ? 'text-accent' : 'text-[#c9ccd2]'}`}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="mt-1 text-xl leading-[1.3] font-extrabold hyphens-auto">
              {s.title}
            </span>
            {s.text && <span className="text-base leading-[1.55] text-muted">{s.text}</span>}
            {s.optional && optionalLabel && (
              <span className="self-start rounded-md bg-soft px-2.5 py-1 text-[13px] font-bold text-muted">
                {optionalLabel}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
