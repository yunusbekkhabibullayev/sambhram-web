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
                <span className="w-11 flex-none text-[26px] leading-none font-extrabold text-grad tabular-nums tab:w-14 tab:text-[28px]">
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
                      ? 'rotate-45 bg-grad shadow-[inset_0_0_0_1px_var(--color-accent)]'
                      : 'shadow-[inset_0_0_0_1px_var(--color-line)] group-hover:bg-grad group-hover:shadow-[inset_0_0_0_1px_var(--color-accent)]'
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

/** O'zbekcha matndagi oddiy apostrof: o/g dan keyin ‘ (o‘, g‘), qolgan joyda ’ (ta’lim) */
const fixQuotes = (x: string) =>
  x.replace(/([A-Za-z\u0400-\u04FF])'(?=[A-Za-z\u0400-\u04FF])/g, (_, c: string) =>
    /[oOgG]/.test(c) ? `${c}\u2018` : `${c}\u2019`,
  )

/**
 * Kompyuter: boshida hammasi yopiq, bosilganda ochiladi (bir vaqtda bittasi). Kichik kulrang "01" raqam, 19px savol,
 * 40px "+" tugma (radius 10px); ochiqda tugma qizil va "×", savol qizil. Hover: faqat matn va "+" qizil.
 */
export function FaqAccordionDesktop({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const base = useId()

  return (
    <div className="border-b border-line">
      {items.map((f, i) => {
        const isOpen = open === i
        const btnId = `${base}-d${i}`
        const panelId = `${base}-q${i}`
        return (
          <div key={f.id} className="border-t border-line">
            <h3 className="m-0">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group grid w-full cursor-pointer grid-cols-[36px_minmax(0,1fr)_40px] items-center gap-4 py-6 text-left outline-none max-tab:grid-cols-[minmax(0,1fr)_24px] max-tab:gap-3 max-tab:py-[18px]"
              >
                <span className="text-sm font-bold text-[#9CA3AF] tabular-nums max-tab:hidden">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className={`text-[19px] leading-[1.35] font-bold max-tab:text-base transition-colors duration-150 ease-out group-hover:text-grad group-focus-visible:text-grad ${isOpen ? 'text-grad' : 'text-ink'}`}
                >
                  {fixQuotes(f.question)}
                </span>
                <span
                  aria-hidden="true"
                  className={`flex size-10 items-center justify-center rounded-[10px] transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none max-tab:size-6 max-tab:bg-none! max-tab:bg-transparent! ${
                    isOpen
                      ? 'bg-grad text-white max-tab:text-accent'
                      : 'bg-soft text-ink group-hover:text-accent group-focus-visible:text-accent max-tab:text-[#676A71]'
                  }`}
                >
                  {/* Telefon: "+" o'rniga pastga qaragan strelka, ochiqda tepaga aylanadi */}
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`tab:hidden transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    className={`transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none max-tab:hidden ${isOpen ? 'rotate-45' : ''}`}
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <p className="m-0 max-w-[68ch] pb-7 pl-[52px] text-lg leading-[1.7] whitespace-pre-line text-[#374151] max-tab:pb-[18px] max-tab:pl-0 max-tab:text-[15px] max-tab:leading-relaxed lap:text-[19px]">
                  {fixQuotes(f.answer)}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
