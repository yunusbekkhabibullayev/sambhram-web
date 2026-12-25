import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ProgramsCatalog } from '@/components/client/ProgramsCatalog'
import { GrantCard } from '@/components/GrantCard'
import { AccentTitle, Crumbs } from '@/components/ui'

import type { Locale } from '@/i18n/locales'
import { getGlobal, list } from '@/lib/cms'

import { filled, localizePrice } from '@/lib/format'
import { alternates, metaDesc } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/talim'),
    title: t.raw('titles.programs').join(''),
    description: metaDesc(t('programs.lead')),
  }
}

export default async function ProgramsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale })
  const [programs, admission] = await Promise.all([
    list('programs', locale, { sort: 'order' }),
    getGlobal('admission', locale),
  ])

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

  return (
    <>
      {/* Kompyuter (≥1101px): sarlavha va katalog-jadval (kartalar + narxlar bitta ro'yxatda) */}
      {/* programs-page: telefonda oq fon va yengil qalinlik (globals.css) */}
      <div className="programs-page">
        <section className="wrap pt-6">
          <div className="flex max-w-[760px] flex-col gap-[18px]">
            <Crumbs
              items={[{ label: t('common.home'), href: '/' }, { label: t('nav.programs') }]}
            />
            <AccentTitle parts={t.raw('titles.programs')} />
            <p className="lead mask-lead m-0 max-tab:text-base">{t('programs.lead')}</p>
          </div>
        </section>
        <ProgramsCatalog rows={rows} note={t('programs.tuitionLead')} />
        {filled(admission.grantNote) && (
          <section className="wrap section">
            <GrantCard t={t} grantNote={admission.grantNote} programs={programs.docs} />
          </section>
        )}
      </div>
    </>
  )
}
