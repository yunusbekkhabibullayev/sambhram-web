import type { CSSProperties } from 'react'

import { ArrowRight } from '@/components/icons'

type Step = { id?: string | null; title: string; text?: string | null; optional?: boolean | null }

/**
 * Qabul bosqichlari (Universitet va Qabul sahifalarida bir xil).
 * Kompyuter (≥1101px): kulrang blokda 4 ustun — raqamli doira (01…), punktir chiziq bilan
 * keyingi bosqichga ulanadi, "Zarur hollarda" yorlig'i va ariza formasiga tugma.
 * Telefon va planshet: vertikal vaqt chizig'i (qizil nuqta "yonadi", chiziq pastga chiziladi).
 */
export function AdmissionSteps({
  steps,
  title,
  lead,
  kicker,
  applyLabel,
  optionalLabel,
}: {
  steps: Step[]
  title: string
  lead?: string | null
  kicker?: string | null
  applyLabel?: string | null
  optionalLabel?: string | null
}) {
  if (!steps.length) return null
  return (
    <section className="wrap section">
      {/* Kompyuter */}
      <div className="flex flex-col gap-10 rounded-[28px] bg-soft p-10 max-tab:hidden min-[1280px]:p-14">
        <div className="flex items-end justify-between gap-10">
          <div className="flex max-w-[640px] flex-col gap-3.5">
            {kicker && (
              <span className="flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
                <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                {kicker}
              </span>
            )}
            <h2 className="m-0 text-[44px] leading-[1.1] font-extrabold tracking-[-.025em] text-ink">
              {title}
            </h2>
            {lead && <p className="m-0 text-[19px] leading-[1.6] text-muted">{lead}</p>}
          </div>
          {applyLabel && (
            <a href="#ariza" className="btn btn-md btn-accent flex-none gap-2.5">
              {applyLabel}
              <ArrowRight width={18} height={18} aria-hidden="true" />
            </a>
          )}
        </div>
        <ol
          className="m-0 grid list-none grid-cols-2 gap-5 p-0 lap:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
          style={{ '--n': Math.min(steps.length, 4) } as CSSProperties}
        >
          {steps.map((s, i) => (
            <li
              key={s.id ?? i}
              data-reveal
              className="relative flex flex-col gap-4 rounded-[22px] bg-white p-6 min-[1280px]:p-7 shadow-[0_1px_2px_rgba(10,10,11,.05)]"
            >
              <span aria-hidden="true" className="relative h-12">
                {i < steps.length - 1 && (i + 1) % 4 !== 0 && (
                  <span className="absolute top-[23px] right-[-20px] left-16 border-t-2 border-dashed border-[#d5d9e0]" />
                )}
                <span
                  className={`pop absolute top-0 left-0 flex size-12 items-center justify-center rounded-full border-2 border-accent text-[17px] font-extrabold tabular-nums ${i === 0 ? 'bg-accent text-white' : 'bg-white text-accent'}`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </span>
              <span className="mt-2 text-[19px] leading-[1.25] hyphens-auto min-[1280px]:text-[21px] font-extrabold tracking-[-.01em] text-ink">
                {s.title}
              </span>
              {s.text && <span className="text-base leading-[1.6] text-muted">{s.text}</span>}
              {s.optional && optionalLabel && (
                <span className="self-start rounded-full bg-soft px-[11px] py-[5px] text-[13px] font-bold text-muted">
                  {optionalLabel}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* Telefon va planshet */}
      <div className="rounded-[28px] bg-soft p-6 tab:p-10 tab:hidden">
        <h2 className="h2 mb-4">{title}</h2>
        {lead && <p className="m-0 mb-8 text-lg leading-[1.6] text-body">{lead}</p>}
        <ol className="m-0 flex list-none flex-col p-0">
          {steps.map((s, i) => (
            <li key={s.id ?? i} data-reveal className="grid grid-cols-[20px_1fr] gap-x-5">
              <span aria-hidden="true" className="relative flex justify-center">
                <span className="pop relative z-10 mt-1 size-4 rounded-full bg-accent" />
                {i < steps.length - 1 && (
                  <span className="draw-y absolute top-6 bottom-1 w-px bg-ink/40" />
                )}
              </span>
              <div className="flex flex-col gap-2 pb-7">
                <span className="text-lg leading-snug font-bold text-ink">{s.title}</span>
                {s.text && <span className="text-lg leading-[1.6] text-body">{s.text}</span>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
