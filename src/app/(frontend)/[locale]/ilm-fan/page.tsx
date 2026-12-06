import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { EventRow } from '@/components/cards'
import { CmsImage, PageHero, SmartLink, StatCard } from '@/components/ui'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list } from '@/lib/cms'
import { dayMonth } from '@/lib/format'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, s] = await Promise.all([getTranslations({ locale }), getGlobal('science', locale)])
  return {
    alternates: alternates(locale, '/ilm-fan'),
    title: t.raw('titles.science').join(''),
    description: s.intro || undefined,
  }
}

export default async function SciencePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, s, centers, events, grants] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('science', locale),
    list('research-centers', locale, { sort: 'order' }),
    list('events', locale, { where: { section: { equals: 'science' } }, sort: 'date' }),
    list('grants', locale, { sort: 'order' }),
  ])
  const latest = cmsHref(s.journal?.latestUrl, locale)
  const submit = cmsHref(s.journal?.submitUrl, locale)

  return (
    <>
      <PageHero
        crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.science') }]}
        parts={t.raw('titles.science')}
        lead={s.intro}
      />

      {!!s.stats?.length && (
        <section className="wrap pt-6 grid grid-cols-2 gap-3 lap:grid-cols-4 tab:gap-4">
          {s.stats.map((x, i) => (
            <StatCard key={x.id ?? i} value={x.value} label={x.label} />
          ))}
        </section>
      )}

      {centers.docs.length > 0 && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('science.centers')}</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-6">
            {centers.docs.map((c) => (
              <div key={c.id} className="flex flex-col gap-3">
                <CmsImage
                  media={c.photo}
                  className="aspect-[16/10] rounded-[20px]"
                  sizes="(max-width: 720px) 100vw, 33vw"
                />
                <h3 className="m-0 text-lg font-bold">{c.title}</h3>
                {c.description && (
                  <p className="m-0 text-lg leading-[1.6] text-muted lap:text-xl">
                    {c.description}
                  </p>
                )}
                {c.head && (
                  <p className="m-0 text-base">
                    <span className="font-bold">{t('science.head')}</span> {c.head}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="wrap section flex flex-wrap gap-6">
        {events.docs.length > 0 && (
          <div className="flex flex-[2_1_440px] flex-col">
            <h2 className="h2s mb-4">{t('science.events')}</h2>
            {events.docs.map((e) => (
              <EventRow
                key={e.id}
                title={e.title}
                kind={e.kind}
                date={dayMonth(e.date, locale)}
                href={cmsHref(e.link, locale)}
              />
            ))}
          </div>
        )}
        {s.journal?.name && (
          <div className="flex flex-[1_1_300px] flex-col gap-4 self-start rounded-3xl bg-night p-7 text-white tab:p-8">
            <span className="text-xs font-bold tracking-[.08em] text-white/70">
              {t('science.journal')}
            </span>
            <h2 className="m-0 text-2xl font-extrabold">{s.journal.name}</h2>
            {s.journal.description && (
              <p className="m-0 text-lg leading-[1.65] text-white/80 lap:text-xl">
                {s.journal.description}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              {latest && (
                <SmartLink href={latest} className="btn btn-white btn-md">
                  {t('science.latestIssue')}
                </SmartLink>
              )}
              {submit && (
                <SmartLink href={submit} className="btn btn-glass btn-md">
                  {t('science.submit')}
                </SmartLink>
              )}
            </div>
          </div>
        )}
      </section>

      {grants.docs.length > 0 && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('science.grants')}</h2>
          <div className="overflow-x-auto rounded-[20px] border border-line">
            <table className="w-full min-w-[640px] border-collapse text-[15px]">
              <thead>
                <tr className="bg-soft text-left">
                  <th className="px-5 py-4 font-bold">{t('science.colProject')}</th>
                  <th className="px-5 py-4 font-bold">{t('science.colFunder')}</th>
                  <th className="px-5 py-4 font-bold">{t('science.colPeriod')}</th>
                  <th className="px-5 py-4 font-bold">{t('science.colStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {grants.docs.map((g) => (
                  <tr key={g.id} className="border-t border-line">
                    <td className="px-5 py-4 font-semibold">{g.title}</td>
                    <td className="px-5 py-4">{g.funder || t('common.tbd')}</td>
                    <td className="px-5 py-4">{g.period || t('common.tbd')}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${g.status === 'done' ? 'bg-soft text-muted' : 'bg-accent text-white'}`}
                      >
                        {g.status === 'done' ? t('science.done') : t('science.active')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}
