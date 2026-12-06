type Step = { id?: string | null; title: string; text?: string | null }

/**
 * Qabul bosqichlari: kulrang blokda vertikal vaqt chizig'i — qizil nuqta "yonadi", chiziq
 * pastga chiziladi, bosqichlar ketma-ket chiqadi (Universitet va Qabul sahifalarida bir xil).
 */
export function AdmissionSteps({
  steps,
  title,
  lead,
}: {
  steps: Step[]
  title: string
  lead?: string | null
}) {
  if (!steps.length) return null
  return (
    <section className="wrap section">
      <div className="rounded-[28px] bg-soft p-6 tab:p-10 lap:p-12">
        <h2 className="h2 mb-4">{title}</h2>
        {lead && <p className="m-0 mb-8 text-lg leading-[1.6] text-body lap:text-xl">{lead}</p>}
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
                <span className="text-lg leading-snug font-bold text-ink lap:text-xl">
                  {s.title}
                </span>
                {s.text && (
                  <span className="text-lg leading-[1.6] text-body lap:text-xl">{s.text}</span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
