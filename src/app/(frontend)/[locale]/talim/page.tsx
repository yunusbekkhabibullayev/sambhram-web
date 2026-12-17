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

  // Kompyuter: grant bloki — katta foiz (grantNote ichidan olinadi), shartlar, ikki tugma
  const grantPct = filled(admission.grantNote)?.match(/(\d+)\s*%/)?.[1]
  const desktopGrants = filled(admission.grantNote) && (
    <div
      className={`grid items-center gap-8 rounded-[28px] bg-accent px-8 py-8 text-white min-[1280px]:gap-12 min-[1280px]:px-10 min-[1280px]:py-9 ${grantPct ? 'grid-cols-[auto_minmax(0,1fr)_auto]' : 'grid-cols-[minmax(0,1fr)_auto]'}`}
    >
      {grantPct && (
        <div className="flex flex-col gap-1.5 border-r border-white/25 pr-8 min-[1280px]:pr-12">
          <span className="text-[72px] leading-[.9] font-black tracking-[-.04em] min-[1280px]:text-[88px]">
            {grantPct}%
          </span>
          <span className="text-[15px] font-bold text-white/85">{t('programs.grantUpTo')}</span>
        </div>
      )}
      <div className="flex flex-col gap-3.5">
        <span className="text-[13px] font-extrabold tracking-[.12em] text-white/75 uppercase">
          {t('programs.grantsTitle')}
        </span>
        <p className="m-0 text-[22px] leading-[1.25] font-extrabold min-[1280px]:text-[26px]">
          {admission.grantNote}
        </p>
        <ul className="m-0 flex list-none flex-wrap gap-x-7 gap-y-2 p-0">
          {[t('programs.grantCond1'), t('programs.grantCond2')].map((c) => (
            <li key={c} className="flex items-center gap-2.5 text-[15px] font-semibold">
              <span className="flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full bg-white/20">
                <CheckIcon width={13} height={13} />
              </span>
              {c}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2.5">
        <Link href="/qabul" className="group btn btn-white gap-2.5">
          {t('programs.conditions')}
          <ArrowRight
            width={18}
            height={18}
            aria-hidden="true"
            className="transition-transform duration-150 ease-out group-hover:translate-x-[3px]"
          />
        </Link>
        <Link
          href="/ochiq-malumotlar?bolim=tuition"
          className="btn btn-md gap-2.5 border-[1.5px] border-white/40 text-white transition-colors duration-150 ease-out hover:bg-white/10"
        >
          <DocIcon size={18} />
          {t('programs.grantRegs')}
        </Link>
      </div>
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
