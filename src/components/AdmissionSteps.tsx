import type { CSSProperties } from 'react'

import { ArrowRight } from '@/components/icons'

type Step = { id?: string | null; title: string; text?: string | null; optional?: boolean | null }

/**
 * Qabul bosqichlari (Universitet sahifasi) — Qabul sahifasidagi bosqichlar uslubida:
 * har bosqich tepasida chiziq (birinchisi qizil), katta raqam (01…), nomi va izohi.
 * Kompyuterda 4 ustun, planshetda 2 ustun, telefonda bitta ustun.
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
      <div className="flex items-end justify-between gap-10">
        <div className="flex max-w-[640px] flex-col gap-2.5">
          {kicker && (
            <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
              {kicker}
            </span>
          )}
          <h2 className="m-0 text-[28px] leading-[1.12] font-extrabold tracking-[-.02em] tab:text-[40px]">
            {title}
          </h2>
          {lead && (
            <p className="m-0 text-[17px] leading-[1.6] font-medium text-subtle tab:text-xl">
              {lead}
            </p>
          )}
        </div>
        {applyLabel && (
          <a href="#ariza" className="btn btn-md btn-accent flex-none gap-2.5">
            {applyLabel}
            <ArrowRight width={18} height={18} aria-hidden="true" />
          </a>
        )}
      </div>
      <ol
        className="m-0 mt-10 grid list-none gap-8 p-0 tab:grid-cols-2 lap:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
        style={{ '--n': Math.min(steps.length, 4) } as CSSProperties}
      >
        {steps.map((s, i) => (
          <li
            key={s.id ?? i}
            data-reveal
            className={`flex flex-col gap-3 border-t-2 pt-6 ${i === 0 ? 'border-accent' : 'border-line'}`}
          >
            <span
              aria-hidden="true"
              className={`text-[34px] leading-none font-extrabold tracking-[-.03em] tabular-nums tab:text-[44px] ${i === 0 ? 'text-accent' : 'text-[#c9ccd2]'}`}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="mt-1 text-xl leading-[1.3] font-extrabold hyphens-auto">
              {s.title}
            </span>
            {s.text && <span className="text-base leading-[1.55] text-muted">{s.text}</span>}
            {s.optional && optionalLabel && (
              <span className="self-start rounded-md bg-[#F3F4F7] px-2.5 py-1 text-[13px] font-bold text-muted">
                {optionalLabel}
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
