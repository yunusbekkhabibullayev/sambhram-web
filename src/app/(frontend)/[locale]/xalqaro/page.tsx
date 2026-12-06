import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { CmsImage, ContactValue, PageHero, SmartLink, StatCard } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list, mediaUrl } from '@/lib/cms'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, g] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('international', locale),
  ])
  return {
    alternates: alternates(locale, '/xalqaro'),
    title: t.raw('titles.international').join(''),
    description: g.intro || undefined,
  }
}

export default async function InternationalPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, g, partners] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('international', locale),
    list('partners', locale, { sort: 'order' }),
  ])
  const english = cmsHref(g.englishUrl, locale)
  const office = g.office

  return (
    <>
      <PageHero
        crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.international') }]}
        parts={t.raw('titles.international')}
        lead={g.intro}
      />

      {!!g.stats?.length && (
        <section className="wrap pt-6 grid grid-cols-2 gap-3 lap:grid-cols-4 tab:gap-4">
          {g.stats.map((x, i) => (
            <StatCard key={x.id ?? i} value={x.value} label={x.label} />
          ))}
        </section>
      )}

      {partners.docs.length > 0 && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('international.partners')}</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-4">
            {partners.docs.map((p) => {
              const inner = (
                <>
                  {mediaUrl(p.logo) ? (
                    <CmsImage
                      media={p.logo}
                      size="thumb"
                      className="h-14 w-28 [&_img]:object-contain"
                      sizes="120px"
                    />
                  ) : (
                    <div
                      className="flex size-14 items-center justify-center rounded-2xl bg-soft text-lg font-extrabold text-accent"
                      aria-hidden="true"
                    >
                      {p.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="text-base font-bold">{p.name}</div>
                  <div className="text-[13px] text-muted">
                    {[p.country, p.kind].filter(Boolean).join(' · ')}
                  </div>
                </>
              )
              const cls = 'flex min-h-[180px] flex-col justify-end gap-2.5 rounded-3xl card p-6'
              return p.url ? (
                <SmartLink key={p.id} href={p.url} className={cls}>
                  {inner}
                </SmartLink>
              ) : (
                <div key={p.id} className={cls}>
                  {inner}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {!!g.programs?.length && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('international.programs')}</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4">
            {g.programs.map((p, i) => (
              <div
                key={p.id ?? i}
                className="flex flex-col gap-3 rounded-3xl border-[1.5px] border-line p-7"
              >
                <h3 className="m-0 text-lg font-bold">{p.title}</h3>
                {p.text && (
                  <p className="m-0 flex-1 text-lg leading-[1.6] text-muted lap:text-xl">
                    {p.text}
                  </p>
                )}
                <a
                  href="#bolim"
                  className="inline-flex min-h-11 items-center self-start text-sm font-bold text-accent"
                >
                  {t('international.contactOffice')}
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="wrap section flex flex-wrap gap-6">
        <div className="flex flex-[1_1_360px] flex-col gap-4 rounded-3xl bg-night p-7 text-white tab:p-10">
          <span className="text-xs font-bold tracking-[.08em] text-white/70">
            {t('international.foreign')}
          </span>
          <h2 className="m-0 text-[28px] font-extrabold">{t('international.studyAt')}</h2>
          {g.foreignNote && (
            <p className="m-0 text-lg leading-[1.65] text-white/80 lap:text-xl">{g.foreignNote}</p>
          )}
          <div className="flex flex-wrap gap-3">
            <Link href="/qabul" className="btn btn-white btn-md">
              {t('international.admissionRules')}
            </Link>
            {english && (
              <SmartLink href={english} className="btn btn-glass btn-md">
                {t('international.english')}
              </SmartLink>
            )}
          </div>
        </div>
        <div
          id="bolim"
          className="flex flex-[1_1_300px] scroll-mt-6 flex-col gap-3 rounded-3xl card p-7 tab:p-10"
        >
          <h2 className="m-0 text-xl font-extrabold">{t('international.office')}</h2>
          <p className="m-0 text-lg lap:text-xl">
            <span className="font-bold">{t('international.head')}</span>{' '}
            {office?.head || t('common.tbd')}
          </p>
          <ContactValue
            kind="tel"
            value={office?.phone}
            className="inline-flex min-h-11 items-center self-start text-[15px] font-semibold text-accent"
          />
          <ContactValue
            kind="mail"
            value={office?.email}
            className="inline-flex min-h-11 items-center self-start text-[15px] font-semibold text-accent"
          />
          {office?.room && <p className="m-0 text-base text-muted">{office.room}</p>}
        </div>
      </section>
    </>
  )
}
