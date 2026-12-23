import { StepsCycle } from '@/components/client/StepsCycle'
import { ArrowRight } from '@/components/icons'

type Step = { id?: string | null; title: string; text?: string | null; optional?: boolean | null }

/**
 * Qabul bosqichlari (Universitet sahifasi) — Qabul sahifasidagi bosqichlar uslubida:
 * har bosqich tepasida chiziq, katta raqam (01…), nomi va izohi; faol bosqich navbat bilan almashadi.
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
            <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
              {kicker}
            </span>
          )}
          <h2 className="m-0 text-[28px] leading-[1.12] font-extrabold tracking-[-.02em] max-tab:font-bold tab:text-[40px]">
            {title}
          </h2>
          {lead && (
            <p className="m-0 text-[17px] leading-[1.6] font-medium text-subtle max-tab:text-base max-tab:font-normal tab:text-xl">
              {lead}
            </p>
          )}
        </div>
        {applyLabel && (
          <a href="#ariza" className="link-more min-h-11">
            {applyLabel}
            <ArrowRight width={18} height={18} aria-hidden="true" />
          </a>
        )}
      </div>
      <StepsCycle steps={steps} optionalLabel={optionalLabel} />
    </section>
  )
}
