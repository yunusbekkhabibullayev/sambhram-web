import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { MobilePrograms } from '@/components/client/MobilePrograms'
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
  const [programs, admission, site] = await Promise.all([
    list('programs', locale, { sort: 'order' }),
    getGlobal('admission', locale),
    getGlobal('site', locale),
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
      <div className="max-tab:hidden">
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
        {filled(admission.grantNote) && (
          <section className="wrap section">
            <GrantCard t={t} grantNote={admission.grantNote} programs={programs.docs} />
          </section>
        )}
      </div>
    </>
  )
}
