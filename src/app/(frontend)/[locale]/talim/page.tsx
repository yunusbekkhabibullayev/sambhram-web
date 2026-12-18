import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { MobilePrograms } from '@/components/client/MobilePrograms'
import { ProgramsCatalog } from '@/components/client/ProgramsCatalog'
import { ProgramsGrid } from '@/components/client/ProgramsGrid'
import { ArrowRight, CheckIcon, DocIcon } from '@/components/icons'
import { AccentTitle, Crumbs, PageHero } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list } from '@/lib/cms'
import { toProgramItem } from '@/lib/mappers'
import { filled, localizePrice } from '@/lib/format'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/talim'),
    title: t.raw('titles.programs').join(''),
    description: t('programs.lead'),
  }
}

export default async function ProgramsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale })
  const [programs, admission, site] = await Promise.all([
    list('programs', locale, { sort: 'order' }),
    getGlobal('admission', locale),
    getGlobal('site', locale),
  ])
  const items = programs.docs.map((p) => ({ ...toProgramItem(p, t), level: p.level }))
  const rows = programs.docs.map((p) => ({
    id: p.id,
    slug: p.slug ?? '',
    title: p.title,
    degree: p.degree,
    summary: p.summary,
    years: p.years,
    language: p.language || t('common.tbd'),
    price: p.price ? localizePrice(p.price, t('common.pricePerYear')) : t('common.tbd'),
    level: p.level,
  }))
  const grants = filled(admission.grantNote) && (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-accent p-7 text-white tab:p-8">
      <div>
        <div className="text-[22px] font-extrabold">{t('programs.grantsTitle')}</div>
        <div className="mt-1.5 text-[15px] text-white/90">{admission.grantNote}</div>
      </div>
      <Link href="/qabul" className="btn btn-white">
        {t('programs.conditions')}
      </Link>
    </div>
  )

  // Kompyuter: grant bloki (C variant) — chapda matn va tugmalar, o'ngda chegirma pulda.
  // Foiz grantNote ichidan olinadi; narx har daraja bo'yicha birinchi yo'nalishdan hisoblanadi.
  const grantPct = Number(filled(admission.grantNote)?.match(/(\d+)\s*%/)?.[1] ?? 0)
  const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  const grantRows = grantPct
    ? (['bachelor', 'master'] as const).flatMap((lv) => {
        const raw = programs.docs.find((x) => x.level === lv && x.price)?.price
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
  const desktopGrants = filled(admission.grantNote) && (
    <div
      className={`grid gap-10 rounded-[28px] border border-line bg-white p-8 shadow-[0_24px_48px_-32px_rgba(10,10,11,.3)] min-[1280px]:gap-14 min-[1280px]:p-10 ${grantRows.length ? 'grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]' : ''}`}
    >
      <div className="flex flex-col gap-4">
        <span className="text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
          {t('programs.grantsTitle')}
        </span>
        <h2 className="m-0 text-[30px] leading-[1.15] font-extrabold text-ink min-[1280px]:text-[34px]">
          {grantPct
            ? t.rich('programs.grantHead', {
                pct: grantPct,
                b: (c) => <span className="text-accent">{c}</span>,
              })
            : t('programs.grantsTitle')}
        </h2>
        <p className="m-0 text-[17px] leading-[1.6] text-muted">{admission.grantNote}</p>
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
        <div className="mt-1.5 flex flex-wrap gap-2.5">
          <Link href="/qabul" className="group btn btn-md btn-accent gap-2.5">
            {t('programs.conditions')}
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
              className="grid grid-cols-[minmax(0,.8fr)_minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-5 border-t border-line py-4"
            >
              <span className="text-[15px] font-bold text-ink">{r.label}</span>
              <s className="text-[15px] whitespace-nowrap text-subtle tabular-nums">{r.full}</s>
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

  return (
    <>
      {/* Telefon (≤720px): alohida, ixcham ko'rinish */}
      <MobilePrograms
        programs={programs.docs.map((p) => ({
          slug: p.slug ?? String(p.id),
          title: p.title,
          degree: p.degree,
          level: p.level,
          years: p.years,
          summary: p.summary,
          // "[Ingliz / O'zbek]" kabi namunali til telefonda ko'rsatilmaydi
          language: filled(p.language),
          price: p.price,
        }))}
        phone={site.phone}
      />
      {/* Kompyuter (≥1101px): sarlavha va katalog-jadval (kartalar + narxlar bitta ro'yxatda) */}
      <div className="max-lap:hidden">
        <section className="wrap pt-6">
          <div className="flex max-w-[760px] flex-col gap-[18px]">
            <Crumbs
              items={[{ label: t('common.home'), href: '/' }, { label: t('nav.programs') }]}
            />
            <AccentTitle parts={t.raw('titles.programs')} />
            <p className="lead m-0">{t('programs.lead')}</p>
          </div>
        </section>
        <ProgramsCatalog rows={rows} note={t('programs.tuitionLead')} />
        {desktopGrants && <section className="wrap section">{desktopGrants}</section>}
      </div>

      {/* Planshet (721–1100px) */}
      <div className="max-tab:hidden lap:hidden">
        <PageHero
          crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.programs') }]}
          parts={t.raw('titles.programs')}
          lead={t('programs.lead')}
        />

        <ProgramsGrid
          items={items}
          rows={rows}
          tuitionHead={
            <>
              <h2 className="h2 mb-2.5">{t('programs.tuitionTitle')}</h2>
              <p className="mt-0 mb-6 text-lg text-muted lap:text-xl">
                {t('programs.tuitionLead')}
              </p>
            </>
          }
        >
          {grants}
        </ProgramsGrid>
      </div>
    </>
  )
}
