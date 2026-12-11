'use client'

import { useId, useState } from 'react'

export type FaqItem = { id: string | number; question: string; answer: string }

/**
 * Raqamlangan savol-javoblar: bir vaqtda bittasi ochiq (boshida hammasi yopiq).
 * Ochilganda chapda qizil chiziq o'sadi, "+" 45° aylanib "×" bo'ladi, javob silliq ochiladi.
 */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const base = useId()

  return (
    <div className="border-t border-line">
      {items.map((f, i) => {
        const isOpen = open === i
        const btnId = `${base}-b${i}`
        const panelId = `${base}-p${i}`
        return (
          <div key={f.id} className="relative border-b border-line">
            <span
              aria-hidden="true"
              className={`absolute top-[18px] bottom-[18px] -left-2.5 w-[3px] origin-top rounded-full bg-accent transition-transform duration-[420ms] ease-[cubic-bezier(.22,.61,.36,1)] motion-reduce:transition-none tab:-left-5 ${isOpen ? 'scale-y-100' : 'scale-y-0'}`}
            />
            <h3 className="m-0">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full cursor-pointer items-center gap-4 py-[22px] text-left text-[17px] leading-[1.35] font-bold text-ink tab:py-[26px] lap:text-xl"
              >
                <span className="w-11 flex-none text-[26px] leading-none font-extrabold text-accent tabular-nums tab:w-14 tab:text-[28px]">
                  {i + 1}
                </span>
                <span
                  className={`flex-1 transition-colors group-hover:text-[#a30d26] ${isOpen ? 'text-[#a30d26]' : ''}`}
                >
                  {f.question}
                </span>
                <span
                  aria-hidden="true"
                  className={`relative size-10 flex-none rounded-full transition-[background-color,box-shadow,transform] duration-[420ms] ease-[cubic-bezier(.22,.61,.36,1)] motion-reduce:transition-none tab:size-11 ${
                    isOpen
                      ? 'rotate-45 bg-accent shadow-[inset_0_0_0_1px_var(--color-accent)]'
                      : 'shadow-[inset_0_0_0_1px_var(--color-line)] group-hover:bg-accent group-hover:shadow-[inset_0_0_0_1px_var(--color-accent)]'
                  }`}
                >
                  <span
                    className={`absolute top-1/2 left-1/2 -mt-px -ml-1.5 h-0.5 w-3 rounded-[1px] transition-colors ${isOpen ? 'bg-white' : 'bg-accent group-hover:bg-white'}`}
                  />
                  <span
                    className={`absolute top-1/2 left-1/2 -mt-px -ml-1.5 h-0.5 w-3 rotate-90 rounded-[1px] transition-colors ${isOpen ? 'bg-white' : 'bg-accent group-hover:bg-white'}`}
                  />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className={`grid transition-[grid-template-rows] duration-[420ms] ease-[cubic-bezier(.22,.61,.36,1)] motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <p className="m-0 pr-14 pb-[26px] pl-14 text-lg leading-[1.65] whitespace-pre-line text-body lap:text-xl tab:pr-[60px] tab:pl-[72px]">
                  {f.answer}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
