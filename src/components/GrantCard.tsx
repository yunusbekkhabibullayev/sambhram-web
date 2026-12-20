import type { getTranslations } from 'next-intl/server'

import { ArrowRight, CheckIcon, DocIcon } from '@/components/icons'
import { Link } from '@/i18n/navigation'
import { filled } from '@/lib/format'

type T = Awaited<ReturnType<typeof getTranslations>>

/**
 * Kompyuter: Rektorat grantlari kartasi (Ta'lim va Qabul sahifalarida bir xil) —
 * chapda matn va tugmalar, o'ngda chegirma pulda.
 * Foiz grantNote ichidan olinadi; narx har daraja bo'yicha birinchi yo'nalishdan hisoblanadi.
 */
export function GrantCard({
  t,
  grantNote,
  programs,
  primary,
}: {
  t: T
  grantNote?: string | null
  programs: { level?: string | null; price?: string | null }[]
  /** Asosiy tugma (standart: "Qabul shartlari" → /qabul) */
  primary?: { href: string; label: string }
}) {
  const note = filled(grantNote)
  if (!note) return null
  const grantPct = Number(note.match(/(\d+)\s*%/)?.[1] ?? 0)
  const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  const grantRows = grantPct
    ? (['bachelor', 'master'] as const).flatMap((lv) => {
        const raw = programs.find((x) => x.level === lv && x.price)?.price
        const n = raw ? Number(raw.replace(/[^\d]/g, '')) : 0
        if (!n) return []
        return [
          {
            lv,
            label: lv === 'master' ? t('common.master') : t('common.bachelor'),
            full: fmt(n),
            withGrant: fmt((n * (100 - grantPct)) / 100),
          },
        ]
      })
    : []
  const btn = primary ?? { href: '/qabul', label: t('programs.conditions') }

  return (
    <div
      className={`grid gap-8 rounded-[28px] border border-line bg-white p-5 tab:gap-10 tab:p-8 shadow-[0_24px_48px_-32px_rgba(10,10,11,.3)] min-[1280px]:gap-14 min-[1280px]:p-10 ${grantRows.length ? 'lap:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]' : ''}`}
    >
      <div className="flex flex-col gap-4">
        <span className="text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
          {t('programs.grantsTitle')}
        </span>
        <h2 className="m-0 text-2xl leading-[1.15] tab:text-[30px] font-extrabold text-ink min-[1280px]:text-[34px]">
          {grantPct
            ? t.rich('programs.grantHead', {
                pct: grantPct,
                b: (c) => <span className="text-accent">{c}</span>,
              })
            : t('programs.grantsTitle')}
        </h2>
        <p className="m-0 text-[17px] leading-[1.6] text-muted">{note}</p>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {[t('programs.grantCond1'), t('programs.grantCond2')].map((c) => (
            <li key={c} className="flex items-center gap-2.5 text-[15px] font-semibold text-ink">
              <span className="flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full bg-accent/8 text-accent">
                <CheckIcon width={13} height={13} />
              </span>
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-1.5 flex flex-wrap gap-2.5 max-tab:[&>.btn]:h-auto max-tab:[&>.btn]:min-h-[52px] max-tab:[&>.btn]:w-full max-tab:[&>.btn]:py-3 max-tab:[&>.btn]:whitespace-normal">
          <Link href={btn.href} className="group btn btn-md btn-accent gap-2.5">
            {btn.label}
            <ArrowRight
              width={18}
              height={18}
              aria-hidden="true"
              className="transition-transform duration-150 ease-out group-hover:translate-x-[3px]"
            />
          </Link>
          <Link href="/ochiq-malumotlar?bolim=tuition" className="btn btn-md btn-line gap-2.5">
            <DocIcon size={18} />
            {t('programs.grantRegs')}
          </Link>
        </div>
      </div>
      {grantRows.length > 0 && (
        <div className="flex flex-col self-center">
          <span className="pb-3 text-[13px] font-extrabold tracking-[.08em] text-subtle uppercase">
            {t('programs.grantTableHead', { pct: grantPct })}
          </span>
          {grantRows.map((r) => (
            <div
              key={r.lv}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t tab:grid-cols-[minmax(0,.8fr)_minmax(0,1fr)_minmax(0,1.1fr)] tab:gap-5 border-line py-4"
            >
              <span className="text-[15px] font-bold text-ink">{r.label}</span>
              <s className="text-[15px] whitespace-nowrap text-subtle tabular-nums max-tab:hidden">
                {r.full}
              </s>
              <span className="flex flex-col">
                <span className="text-[20px] leading-tight font-extrabold whitespace-nowrap text-accent tabular-nums">
                  {r.withGrant}
                </span>
                <span className="text-[13px] text-subtle">{t('common.pricePerYear')}</span>
              </span>
            </div>
          ))}
          <span className="border-t border-line pt-3 text-[13px] text-subtle">
            {t('programs.grantNoteSmall', { pct: grantPct })}
          </span>
        </div>
      )}
    </div>
  )
}
