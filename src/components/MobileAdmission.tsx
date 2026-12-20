import Image from 'next/image'

import roundLogo from '@/assets/sambhram-round.webp'
import { Link } from '@/i18n/navigation'

import { ChevronRight } from './icons'

type T = ((key: string, values?: Record<string, string | number>) => string) & {
  raw: (key: string) => string | string[]
}

export type MobileAdmissionProps = {
  t: T
  /** Sarlavha ikki qismda: oxirgi so'z ("2026") qizil */
  titleParts: [string, string]
  lead?: string | null
  isOpen: boolean
  steps: { id?: string | null; title: string; text?: string | null }[]
  /** Faqat haqiqiy sanalar ("[Sana]" namunalari olib tashlangan) */
  dates: { id?: string | null; label: string; date: string }[]
  documents: { id?: string | null; text: string }[]
  grant?: string | null
  /** Faqat javobi to'ldirilgan savollar */
  faq: { id: string | number; question: string; answer: string }[]
}

/** Vazmin oq karta: ingichka kulrang chegara, soyasiz (Universitet sahifasidagi kabi) */
const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'
const SECTION = 'flex flex-col gap-3.5 px-4 pt-8'

/** Bo'lim sarlavhasi: oq yorliq, katta harflar, ostida qizil chiziq */
export function TabHead({ children }: { children: React.ReactNode }) {
  return (
    <div data-reveal className="flex items-end border-b-2 border-accent">
      <h2 className="m-0 rounded-t-xl bg-white px-3.5 py-2.5 text-lg leading-[1.2] font-black tracking-[.04em] text-[#111827] uppercase">
        {children}
      </h2>
    </div>
  )
}

const DocIcon = () => (
  <svg
    aria-hidden="true"
    width={22}
    height={22}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
)

/** "Bakalavriat uchun: ..." → boshidagi "…uchun:" qismi qalin */
const splitLead = (text: string) => {
  const m = text.match(/^([^:]{2,40}:)\s*(.+)$/s)
  return m ? { lead: m[1], rest: m[2] } : { lead: '', rest: text }
}

/**
 * Telefondagi "Qabul" sahifasi (≤720px), Universitet sahifasi uslubida: bosh karta (holat xabari va
 * yo'nalishlar tugmasi), bosqichlar qizil raqamli vaqt chizig'ida, hujjatlar belgili qatorlarda.
 * Ariza formasi sahifadagi umumiy `ApplySection` (telefonda o'z ko'rinishi bilan). "[...]" namunalari
 * ko'rsatilmaydi. Har bir karta va qator alohida `data-reveal` bilan ketma-ket chiqadi.
 */
export function MobileAdmission({
  t,
  titleParts,
  lead,
  isOpen,
  steps,
  dates,
  documents,
  grant,
  faq,
}: MobileAdmissionProps) {
  return (
    <div className="flex flex-col bg-[#F8FAFC] text-[#111827] tab:hidden">
      {/* Yo'l qatori */}
      <div className="px-4 pt-3">
        <nav
          data-reveal
          aria-label={t('common.home')}
          className="flex items-center gap-2 rounded-xl border border-[#E9EBEF] bg-white px-3.5 py-3 text-sm font-medium"
        >
          <Link href="/" className="text-accent">
            {t('common.home')}
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            /
          </span>
          <span className="text-[#6B7280]">{titleParts.join('')}</span>
        </nav>
      </div>

      {/* Bosh karta: logotip, sarlavha, holat xabari, tugmalar */}
      <section className="px-4 pt-3">
        <div data-reveal className={`flex flex-col gap-3 px-4 pt-5 pb-[18px] ${CARD}`}>
          <div data-reveal className="flex items-center gap-3">
            <Image
              src={roundLogo}
              alt=""
              width={56}
              height={56}
              priority
              className="size-14 rounded-full border border-[#E9EBEF]"
            />
            <span className="text-[13px] font-semibold tracking-[.08em] text-accent uppercase">
              {titleParts[0].trim() || t('nav.admission')}
            </span>
          </div>
          <div
            role="heading"
            aria-level={1}
            data-reveal
            className="m-0 text-[27px] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
          >
            {titleParts[0]}
            <span className="text-accent">{titleParts[1]}</span>
          </div>
          {lead && (
            <p
              data-reveal
              className="m-0 rounded-[14px] border border-[#F8DDE2] bg-[#FFF8F9] px-4 py-3.5 text-[15px] leading-[1.55] text-[#374151]"
            >
              {lead}
            </p>
          )}
          {/* Qabul yopiq bo'lsa "Arizani yuborish" ko'rsatilmaydi (matn bilan zid bo'lmasin) */}
          {isOpen && (
            <a
              href="#ariza"
              data-reveal
              className="press flex h-[50px] items-center justify-center rounded-xl bg-accent text-[15px] font-semibold text-white"
            >
              {t('admission.submit')}
            </a>
          )}
          <Link
            href="/talim"
            data-reveal
            className="press flex h-[50px] items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-accent text-[15px] font-semibold text-accent"
          >
            {(t.raw('titles.programs') as string[]).join('')}
            <ChevronRight size={16} />
          </Link>
        </div>
      </section>

      {/* Bosqichlar: qizil raqamli doiralar, ular orasida och pushti chiziq */}
      {steps.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('admission.steps')}</TabHead>
          <ol data-reveal className={`m-0 flex list-none flex-col px-4 py-5 ${CARD}`}>
            {steps.map((s, i) => (
              <li key={s.id ?? i} data-reveal className="relative flex gap-3.5 pb-5 last:pb-0">
                {i < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-11 -bottom-1 left-[19px] w-0.5 bg-[#F3C9D1]"
                  />
                )}
                <span className="relative flex size-10 flex-none items-center justify-center rounded-full bg-accent text-base font-extrabold text-white tabular-nums shadow-[0_6px_14px_rgba(179,19,43,.25)]">
                  {i + 1}
                </span>
                <span className="flex flex-col gap-1 pt-2">
                  <span className="text-[17px] leading-[1.3] font-bold">{s.title}</span>
                  {s.text && (
                    <span className="text-[15px] leading-normal text-[#6B7280]">{s.text}</span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Muhim sanalar (faqat to'ldirilganlari) */}
      {dates.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('admission.dates')}</TabHead>
          <dl data-reveal className={`m-0 px-4 py-0.5 ${CARD}`}>
            {dates.map((d, i) => (
              <div
                key={d.id ?? i}
                data-reveal
                className="flex items-baseline justify-between gap-4 border-t border-[#E9EBEF] py-3.5 first:border-t-0"
              >
                <dt className="text-[15px] font-semibold">{d.label}</dt>
                <dd className="m-0 flex-none text-[15px] font-bold text-accent tabular-nums">
                  {d.date}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Kerakli hujjatlar: pushti katakda belgi, "…uchun:" qismi qalin */}
      {documents.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('admission.documents')}</TabHead>
          <ul data-reveal className={`m-0 list-none px-4 py-0.5 ${CARD}`}>
            {documents.map((d, i) => {
              const { lead: pre, rest } = splitLead(d.text)
              return (
                <li
                  key={d.id ?? i}
                  data-reveal
                  className="flex items-center gap-3.5 border-t border-[#E9EBEF] py-3.5 first:border-t-0"
                >
                  <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-[#FDF0F2] text-accent">
                    <DocIcon />
                  </span>
                  <span className="text-[15px] leading-normal text-[#374151]">
                    {pre && <b className="font-bold text-[#111827]">{pre} </b>}
                    {rest}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {/* Grantlar (CMS'da to'ldirilgan bo'lsa) */}
      {grant && (
        <section className="px-4 pt-8">
          <div
            data-reveal
            className="relative flex flex-col gap-2.5 overflow-hidden rounded-[18px] bg-accent px-5 py-[22px] text-white"
          >
            <span
              aria-hidden="true"
              className="absolute -top-10 -right-10 size-40 rounded-full bg-white/[.07]"
            />
            <h2 className="relative m-0 text-xl font-bold">{t('programs.grantsTitle')}</h2>
            <p className="relative m-0 text-[15px] leading-[1.55] text-white/[.88]">{grant}</p>
            <Link
              href="/talim#narxlar"
              className="press relative mt-1.5 flex h-[50px] items-center justify-center gap-1.5 rounded-xl bg-white text-[15px] font-semibold text-accent"
            >
              {t('programs.tuitionTitle')}
              <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* Savol-javoblar (faqat javobi to'ldirilganlari) */}
      {faq.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('admission.faq')}</TabHead>
          <div data-reveal className={`px-4 ${CARD}`}>
            {faq.map((f) => (
              <details
                key={f.id}
                data-reveal
                className="group border-t border-[#E9EBEF] first:border-t-0"
              >
                <summary className="press flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 py-3 text-base font-bold [&::-webkit-details-marker]:hidden">
                  {f.question}
                  <ChevronRight
                    size={18}
                    className="flex-none rotate-90 text-accent transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-open:-rotate-90 motion-reduce:transition-none"
                  />
                </summary>
                <p className="m-0 pb-4 text-[15px] leading-[1.6] text-[#374151]">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
