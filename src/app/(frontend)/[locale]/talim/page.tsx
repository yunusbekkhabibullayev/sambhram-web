import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ProgramsGrid } from '@/components/client/ProgramsGrid'
import { PageHero } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list } from '@/lib/cms'
import { toProgramItem } from '@/lib/mappers'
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
  const [programs, admission] = await Promise.all([
    list('programs', locale, { sort: 'order' }),
    getGlobal('admission', locale),
  ])
  const items = programs.docs.map((p) => ({ ...toProgramItem(p, t), level: p.level }))

  return (
    <>
      <PageHero
        crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.programs') }]}
        parts={t.raw('titles.programs')}
        lead={t('programs.lead')}
      />

      <section className="wrap pt-10">
        <ProgramsGrid items={items} />
      </section>

      <section id="narxlar" className="wrap section scroll-mt-6">
        <h2 className="h2 mb-2.5">{t('programs.tuitionTitle')}</h2>
        <p className="mt-0 mb-6 text-lg text-muted lap:text-xl">{t('programs.tuitionLead')}</p>
        <div className="overflow-x-auto rounded-[20px] border border-line">
          <table className="w-full min-w-[640px] border-collapse text-[15px]">
            <thead>
              <tr className="bg-soft text-left">
                <th className="px-5 py-4 font-bold">{t('programs.colProgram')}</th>
                <th className="px-5 py-4 font-bold">{t('programs.colDegree')}</th>
                <th className="px-5 py-4 font-bold">{t('programs.colLanguage')}</th>
                <th className="px-5 py-4 text-right font-bold">{t('programs.colPrice')}</th>
              </tr>
            </thead>
            <tbody>
              {programs.docs.map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="px-5 py-4 font-semibold">
                    <Link href={`/talim/${p.slug}`}>{p.title}</Link>
                  </td>
                  <td className="px-5 py-4">{p.degree}</td>
                  <td className="px-5 py-4">{p.language || t('common.tbd')}</td>
                  <td className="px-5 py-4 text-right font-bold">{p.price || t('common.tbd')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {admission.grantNote && (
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
      </section>
    </>
  )
}
