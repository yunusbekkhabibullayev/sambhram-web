import Image from 'next/image'

import roundLogo from '@/assets/sambhram-round.webp'
import { Link } from '@/i18n/navigation'

import { TabHead } from './MobileAdmission'
import { SmartLink } from './ui'

type T = (key: string, values?: Record<string, string | number>) => string

export type MobileOpenDataProps = {
  t: T
  title: [string, string]
  intro?: string | null
  /** Bo'limlar tartibi bilan; soni faqat haqiqiy (namuna emas) hujjatlardan */
  cats: { value: string; count: number }[]
  current: string
  /** Tanlangan bo'lim hujjatlari ("[Yil] ..." kabi namunalar olib tashlangan) */
  docs: { id: string | number; title: string; meta?: string; href?: string | null }[]
  survey?: string | null
}

const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'
const SECTION = 'flex flex-col gap-3.5 px-4 pt-8'

const Line = ({ d, size = 21 }: { d: string; size?: number }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
)

/** Bo'lim belgilari: tarozi, ustunli grafik, karta, shapka, kitob, bank */
const CAT_ICONS: Record<string, string> = {
  legal: 'M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z',
  finance: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  tuition: 'M5 6h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM3 10h18M16 15h2',
  admission: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
  study: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7',
  requisites: 'M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18',
}
const DOC = 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4'
const EXT = 'M7 17 17 7M8 7h9v9'

/**
 * Telefondagi "Ochiq ma'lumotlar" sahifasi (≤720px), Universitet sahifasi uslubida: bosh karta,
 * bo'limlar ikki ustunli kartalarda (tanlangani qizil, burchakda hujjatlar soni), tanlangan bo'lim
 * hujjatlari bitta oq kartada qatorlar. Havolasi bor hujjatda ochish tugmasi, yo'g'ida faqat nom.
 */
export function MobileOpenData({
  t,
  title,
  intro,
  cats,
  current,
  docs,
  survey,
}: MobileOpenDataProps) {
  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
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
          <span className="text-[#6B7280]">{title.join('')}</span>
        </nav>
      </div>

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
              {title.join('')}
            </span>
          </div>
          <div
            role="heading"
            aria-level={1}
            data-reveal
            className="m-0 text-[27px] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
          >
            {title[0]}
            <span className="text-accent">{title[1]}</span>
          </div>
          {intro && (
            <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
              {intro}
            </p>
          )}
        </div>
      </section>

      {/* Bo'limlar: ikki ustunli kartalar */}
      <section className={SECTION}>
        <TabHead>{t('openData.sections')}</TabHead>
        <nav aria-label={t('openData.sections')} className="grid grid-cols-2 gap-2.5">
          {cats.map((c, i) => {
            const on = c.value === current
            return (
              <Link
                key={c.value}
                href={i === 0 ? '/ochiq-malumotlar' : `/ochiq-malumotlar?bolim=${c.value}`}
                scroll={false}
                aria-current={on ? 'page' : undefined}
                data-reveal
                className={`press flex min-h-[112px] flex-col gap-3 rounded-2xl border p-3.5 ${on ? 'border-accent bg-accent text-white' : 'border-[#E9EBEF] bg-white'}`}
              >
                <span className="flex items-start justify-between">
                  <span
                    className={`flex size-10 items-center justify-center rounded-xl ${on ? 'bg-white/[.16] text-white' : 'bg-[#FDF0F2] text-accent'}`}
                  >
                    <Line d={CAT_ICONS[c.value] ?? DOC} />
                  </span>
                  <span
                    className={`flex h-[26px] min-w-[26px] items-center justify-center rounded-full px-2 text-[13px] font-bold tabular-nums ${on ? 'bg-white text-accent' : 'bg-[#F3F4F6] text-[#6B7280]'}`}
                  >
                    {c.count}
                  </span>
                </span>
                <span className="text-[15px] leading-[1.3] font-bold">
                  {t(`openData.categories.${c.value}`)}
                </span>
              </Link>
            )
          })}
        </nav>
      </section>

      {/* Tanlangan bo'lim hujjatlari */}
      <section className={SECTION}>
        <TabHead>{t(`openData.categories.${current}`)}</TabHead>
        {docs.length === 0 ? (
          <p data-reveal className={`m-0 p-5 text-[15px] leading-[1.55] text-[#6B7280] ${CARD}`}>
            {t('openData.empty')}
          </p>
        ) : (
          <div data-reveal className={`px-4 py-0.5 ${CARD}`}>
            {docs.map((d) => {
              const inner = (
                <>
                  <span
                    className={`flex size-11 flex-none items-center justify-center rounded-xl ${d.href ? 'bg-[#FDF0F2] text-accent' : 'bg-[#F3F4F6] text-[#9CA3AF]'}`}
                  >
                    <Line d={DOC} size={22} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-[15px] leading-[1.45] font-semibold">{d.title}</span>
                    {d.meta && (
                      <span className="text-[13px] text-[#6B7280] tabular-nums">{d.meta}</span>
                    )}
                  </span>
                  {d.href && (
                    <span className="flex size-9 flex-none items-center justify-center rounded-full border-[1.5px] border-accent text-accent">
                      <Line d={EXT} size={16} />
                    </span>
                  )}
                </>
              )
              const cls =
                'flex items-center gap-3.5 border-t border-[#E9EBEF] py-3.5 first:border-t-0'
              return d.href ? (
                <a
                  key={d.id}
                  href={d.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-reveal
                  className={`press ${cls}`}
                >
                  {inner}
                </a>
              ) : (
                <div key={d.id} data-reveal className={cls}>
                  {inner}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* So'rovnoma (CMS'da havola bo'lsa) */}
      {survey && (
        <section className="px-4 pt-8">
          <div
            data-reveal
            className="flex flex-col gap-2.5 rounded-[18px] border border-[#F8DDE2] bg-[#FFF8F9] px-5 py-[22px]"
          >
            <h2 className="m-0 text-xl font-bold">{t('openData.rateTitle')}</h2>
            <p className="m-0 text-[15px] leading-[1.55] text-[#374151]">
              {t('openData.rateText')}
            </p>
            <SmartLink
              href={survey}
              className="press mt-1.5 flex h-[50px] items-center justify-center rounded-xl bg-accent text-[15px] font-semibold text-white"
            >
              {t('openData.survey')}
            </SmartLink>
          </div>
        </section>
      )}
    </div>
  )
}
