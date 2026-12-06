import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { EventRow } from '@/components/cards'
import { CmsImage, PageHero } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list } from '@/lib/cms'
import { dayMonth } from '@/lib/format'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, g] = await Promise.all([getTranslations({ locale }), getGlobal('student-life', locale)])
  return {
    alternates: alternates(locale, '/talabalar-hayoti'),
    title: t.raw('titles.life').join(''),
    description: g.intro || undefined,
  }
}

export default async function LifePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, g, clubs, events] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('student-life', locale),
    list('clubs', locale, { sort: 'order' }),
    list('events', locale, { where: { section: { equals: 'life' } }, sort: 'date' }),
  ])

  return (
    <>
      <PageHero
        crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.life') }]}
        parts={t.raw('titles.life')}
        lead={g.intro}
      />

      <section className="wrap pt-6">
        <CmsImage
          media={g.image}
          size="hero"
          label={t('common.photo')}
          className="aspect-[16/9] rounded-[28px] tab:aspect-[21/9]"
          sizes="1280px"
          priority
        />
      </section>

      {clubs.docs.length > 0 && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('life.clubs')}</h2>
          <div className="grid grid-cols-2 gap-3 tab:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] tab:gap-4">
            {clubs.docs.map((c) => (
              <div
                key={c.id}
                className="flex min-h-[140px] flex-col justify-end gap-1.5 rounded-3xl card p-5 tab:p-6"
              >
                <div className="text-base font-bold tab:text-lg">{c.title}</div>
                {c.description && (
                  <div className="text-[13px] leading-[1.45] text-muted tab:text-sm">
                    {c.description}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {!!g.facilities?.length && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('life.campus')}</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-6">
            {g.facilities.map((f, i) => (
              <div key={f.id ?? i} className="flex flex-col gap-3">
                <CmsImage
                  media={f.image}
                  label={f.title}
                  className="aspect-[4/3] rounded-[20px]"
                  sizes="(max-width: 720px) 100vw, 33vw"
                />
                <div className="text-lg font-bold">{f.title}</div>
                {f.text && <div className="text-sm text-muted">{f.text}</div>}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="wrap section flex flex-wrap gap-6">
        {events.docs.length > 0 && (
          <div className="flex flex-[2_1_440px] flex-col">
            <h2 className="h2s mb-4">{t('life.events')}</h2>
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
        {(g.supportTitle || g.supportText) && (
          <div className="flex flex-[1_1_300px] flex-col gap-4 self-start rounded-3xl bg-accent p-7 text-white tab:p-8">
            <span className="text-xs font-bold tracking-[.08em] text-white/80">
              {t('life.support')}
            </span>
            {g.supportTitle && <h2 className="m-0 text-2xl font-extrabold">{g.supportTitle}</h2>}
            {g.supportText && (
              <p className="m-0 text-lg leading-[1.6] text-white/90 lap:text-xl">{g.supportText}</p>
            )}
            <Link href="/aloqa" className="btn btn-white btn-md self-start">
              {t('life.contactUs')}
            </Link>
          </div>
        )}
      </section>
    </>
  )
}
