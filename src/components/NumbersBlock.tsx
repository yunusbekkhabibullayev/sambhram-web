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
export function NumbersBlock({ title, stats }: { title: string; stats: Stat[] }) {
  if (!stats.length) return null
  return (
    <section className="wrap section">
      <div className={`rounded-[28px] p-5 tab:p-8 lap:p-12 ${RED_GRADIENT}`}>
        <h2 className="m-0 mb-6 text-2xl font-bold text-white tab:mb-8 tab:text-[32px]">{title}</h2>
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
  )
}
