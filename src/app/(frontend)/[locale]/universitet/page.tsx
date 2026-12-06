import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { DocRow } from '@/components/cards'
import { CmsImage, PageHero } from '@/components/ui'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaUrl } from '@/lib/cms'
import { formatDate } from '@/lib/format'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, a] = await Promise.all([getTranslations({ locale }), getGlobal('about', locale)])
  return {
    alternates: alternates(locale, '/universitet'),
    title: t.raw('titles.about').join(''),
    description: a.intro || undefined,
  }
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, a, leaders, docs] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('about', locale),
    list('leaders', locale, { sort: 'order' }),
    list('documents', locale, { where: { showOnAbout: { equals: true } }, sort: 'order' }),
  ])
  const mvv = [
    { k: t('about.mission'), v: a.mission },
    { k: t('about.vision'), v: a.vision },
    { k: t('about.values'), v: a.values },
  ].filter((x) => x.v)

  return (
    <>
      <PageHero
        crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.about') }]}
        parts={t.raw('titles.about')}
        lead={a.intro}
      />

      <section className="wrap pt-6">
        <CmsImage
          media={a.image}
          size="hero"
          label={t('common.photo')}
          className="aspect-[16/9] rounded-[28px] tab:aspect-[21/9]"
          sizes="1280px"
          priority
        />
      </section>

      {mvv.length > 0 && (
        <section className="wrap section grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4">
          {mvv.map((x, i) => (
            <div
              key={x.k}
              className={`flex flex-col gap-3 rounded-3xl p-7 tab:p-8 ${i === 0 ? 'bg-accent text-white' : 'bg-soft'}`}
            >
              <span
                className={`text-xs font-bold tracking-[.08em] ${i === 0 ? 'text-white/80' : 'text-accent'}`}
              >
                {x.k}
              </span>
              <p className="m-0 text-[17px] leading-[1.55] font-semibold">{x.v}</p>
            </div>
          ))}
        </section>
      )}

      {!!a.history?.length && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('about.history')}</h2>
          <ol className="m-0 list-none border-l-2 border-line p-0">
            {a.history.map((h, i) => (
              <li
                key={h.id ?? i}
                className="relative flex flex-wrap gap-x-6 gap-y-1 pb-7 pl-7 last:pb-0"
              >
                <span
                  className="absolute top-1.5 -left-[7px] size-3 rounded-full bg-accent"
                  aria-hidden="true"
                />
                <span className="w-24 flex-none text-lg font-extrabold text-accent">
                  {h.year || '[...]'}
                </span>
                <span className="flex-[1_1_300px] text-[15px] leading-[1.6]">{h.text}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {leaders.docs.length > 0 && (
        <section id="rahbariyat" className="wrap section scroll-mt-6">
          <h2 className="h2 mb-6">{t('about.leadership')}</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-6">
            {leaders.docs.map((l) => (
              <div key={l.id} className="flex flex-col gap-3">
                <CmsImage
                  media={l.photo}
                  label={t('common.photo')}
                  className="aspect-[4/5] rounded-[20px]"
                  sizes="(max-width: 720px) 100vw, 25vw"
                />
                <div className="text-lg font-bold">{l.name}</div>
                <div className="text-sm text-muted">{l.position}</div>
                {l.receptionHours && (
                  <div className="text-[13px]">
                    <span className="font-bold">{t('about.reception')}</span> {l.receptionHours}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {(!!a.faculties?.length || !!a.departments?.length) && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('about.structure')}</h2>
          <div className="flex flex-wrap gap-4">
            {[
              { title: t('about.faculties'), items: a.faculties },
              { title: t('about.departments'), items: a.departments },
            ]
              .filter((g) => g.items?.length)
              .map((g) => (
                <div key={g.title} className="flex-[1_1_320px] rounded-3xl bg-soft p-7">
                  <h3 className="m-0 mb-4 text-lg font-extrabold">{g.title}</h3>
                  <ul className="m-0 flex list-none flex-col gap-3 p-0">
                    {g.items!.map((x, i) => (
                      <li
                        key={x.id ?? i}
                        className="border-b border-line pb-3 text-[15px] font-semibold last:border-0 last:pb-0"
                      >
                        {x.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        </section>
      )}

      {docs.docs.length > 0 && (
        <section className="wrap section">
          <h2 className="h2 mb-4">{t('about.documents')}</h2>
          <div>
            {docs.docs.map((d) => (
              <DocRow
                key={d.id}
                title={d.title}
                meta={
                  d.publishedAt
                    ? t('openData.uploaded', { date: formatDate(d.publishedAt, locale) })
                    : undefined
                }
                href={mediaUrl(d.file) || d.url}
                action={mediaUrl(d.file) ? t('about.downloadPdf') : t('openData.view')}
              />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
