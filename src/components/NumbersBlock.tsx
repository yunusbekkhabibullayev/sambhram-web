export const RED_GRADIENT =
  'bg-[linear-gradient(120deg,color-mix(in_srgb,var(--accent)_80%,#000)_0%,var(--accent)_55%,color-mix(in_srgb,var(--accent)_75%,#ff3b5c)_100%)]'

type Stat = { id?: string | null; value: string; label?: string | null }

const COLS: Record<number, string> = {
  1: 'lap:grid-cols-1',
  2: 'lap:grid-cols-2',
  3: 'lap:grid-cols-3',
  4: 'lap:grid-cols-4',
}

/**
 * Qizil "... raqamlarda" bloki: oq kartalarda katta raqam (0 dan sanaladi) va izoh.
 * Ustunlar soni raqamlar soniga moslanadi — bo'sh joy qolmaydi.
 */
export function NumbersBlock({
  title,
  stats,
  eyebrow,
  lead,
}: {
  title: string
  stats: Stat[]
  eyebrow?: string
  lead?: string
}) {
  if (!stats.length) return null
  const [main, ...rest] = stats
  return (
    <>
      {/* Kompyuter (≥1101px): bosh sahifadagi "Universitet raqamlarda" tuzilishi —
        sarlavha oq fonda, birinchi raqam torroq qizil kartada (raqam va izoh yonma-yon),
        qolganlari o'ngda oq kartalarda — raqam va izoh bir qatorda */}
      <section className="wrap section flex flex-col gap-10 max-lap:hidden">
        <div className="flex flex-col gap-3">
          {eyebrow && (
            <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
              {eyebrow}
            </span>
          )}
          <h2 className="h2">{title}</h2>
          {lead && (
            <p className="m-0 max-w-[60ch] text-[17px] leading-relaxed text-pretty text-[#4B5563]">
              {lead}
            </p>
          )}
        </div>
        <div className={`grid gap-5 ${rest.length ? 'grid-cols-[5fr_7fr]' : ''}`}>
          <div
            data-reveal
            className="flex items-center gap-6 rounded-2xl bg-accent px-10 py-8 text-white"
          >
            <span
              data-countup
              className="inline-block flex-none text-[96px] leading-[.9] font-extrabold tracking-[-0.04em] tabular-nums"
            >
              {main.value}
            </span>
            {main.label && (
              <span className="text-[17px] leading-normal text-pretty text-white/90">
                {main.label}
              </span>
            )}
          </div>
          {rest.length > 0 && (
            <div className="flex flex-col gap-5 [&>*]:flex-1">
              {rest.map((x, i) => (
                <div
                  key={x.id ?? i}
                  data-reveal
                  className="flex items-center gap-5 rounded-2xl border border-line bg-white px-8 py-6"
                >
                  <span
                    data-countup
                    className="inline-block min-w-[72px] flex-none text-5xl leading-none font-extrabold tracking-[-0.03em] text-accent tabular-nums"
                  >
                    {x.value}
                  </span>
                  {x.label && (
                    <span className="text-base leading-normal text-pretty text-muted">
                      {x.label}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Telefon va planshet: qizil blok */}
      <section className="wrap section lap:hidden">
        <div className={`rounded-[28px] p-5 tab:p-8 lap:p-12 ${RED_GRADIENT}`}>
          <h2 className="m-0 mb-6 text-2xl font-bold text-white tab:mb-8 tab:text-[32px]">
            {title}
          </h2>
          <div
            className={`grid gap-4 tab:gap-5 ${stats.length === 1 ? '' : 'grid-cols-2'} ${COLS[Math.min(stats.length, 4)]}`}
          >
            {stats.map((x, i) => (
              <div
                key={x.id ?? i}
                data-reveal
                className={`flex flex-col items-center justify-center gap-3 rounded-3xl bg-[#fafafa] px-4 py-8 text-center transition-transform duration-300 hover:-translate-y-1.5 motion-reduce:transition-none tab:py-10 ${stats.length > 1 && stats.length % 2 === 1 && i === stats.length - 1 ? 'col-span-2 lap:col-span-1' : ''}`}
              >
                <span
                  data-countup
                  className="text-[44px] leading-none font-extrabold whitespace-nowrap text-accent tab:text-[56px]"
                >
                  {x.value}
                </span>
                {x.label && (
                  <span className="text-[17px] leading-snug text-body tab:text-xl">{x.label}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
