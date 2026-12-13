import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { MobilePrograms } from '@/components/client/MobilePrograms'
import { ProgramsGrid } from '@/components/client/ProgramsGrid'
import { PageHero } from '@/components/ui'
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
      <div className="max-tab:hidden">
        <PageHero
          crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.programs') }]}
          parts={t.raw('titles.programs')}
          lead={t('programs.lead')}
        />

        <ProgramsGrid
          items={items}
          rows={programs.docs.map((p) => ({
            id: p.id,
            slug: p.slug ?? '',
            title: p.title,
            degree: p.degree,
            language: p.language || t('common.tbd'),
            price: p.price ? localizePrice(p.price, t('common.pricePerYear')) : t('common.tbd'),
            level: p.level,
          }))}
          tuitionHead={
            <>
              <h2 className="h2 mb-2.5">{t('programs.tuitionTitle')}</h2>
              <p className="mt-0 mb-6 text-lg text-muted lap:text-xl">
                {t('programs.tuitionLead')}
              </p>
            </>
          }
        >
          {filled(admission.grantNote) && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-accent p-7 text-white tab:p-8">
              <div>
                <div className="text-[22px] font-extrabold">{t('programs.grantsTitle')}</div>
                <div className="mt-1.5 text-[15px] text-white/90">{admission.grantNote}</div>
              </div>
              <Link href="/qabul" className="btn btn-white">
                {t('programs.conditions')}
              </Link>
            </div>
          )}
        </ProgramsGrid>
      </div>
    </>
  )
}
