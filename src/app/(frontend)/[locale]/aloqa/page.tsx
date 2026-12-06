import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ContactForm, type Department } from '@/components/client/forms'
import { ContactValue, PageHero, SmartLink } from '@/components/ui'
import { SocialLinks } from '@/components/SocialLinks'
import type { Locale } from '@/i18n/locales'
import { getGlobal } from '@/lib/cms'
import { mailHref, telHref } from '@/lib/format'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/aloqa'),
    title: t.raw('titles.contact').join(''),
  }
}

const DEPTS = ['admission', 'rector', 'registrar', 'accounting'] as const

export default async function ContactPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, site, c] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('site', locale),
    getGlobal('contact', locale),
  ])
  const departments: Department[] = DEPTS.map((value) => ({
    value,
    label: t(`contact.departments.${value}`),
  }))
  const embed = c.mapEmbedUrl?.startsWith('https://') ? c.mapEmbedUrl : null

  const cards = [
    { k: t('contact.callCenter'), v: site.phone, href: telHref(site.phone), note: site.workHours },
    {
      k: t('contact.email'),
      v: site.email,
      href: mailHref(site.email),
      note: t('contact.emailNote'),
    },
    { k: t('contact.address'), v: site.address, href: c.mapUrl || undefined, note: null },
  ]

  return (
    <>
      <PageHero
        crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.contact') }]}
        parts={t.raw('titles.contact')}
      />

      <section className="wrap pt-6 grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
        {cards.map((x) => (
          <div key={x.k} className="flex flex-col gap-2 rounded-3xl bg-soft p-6 tab:p-7">
            <span className="text-xs font-bold tracking-[.08em] text-muted">{x.k}</span>
            {x.v && x.href ? (
              <SmartLink
                href={x.href}
                className="inline-flex min-h-11 items-center self-start text-lg font-extrabold break-words text-accent"
              >
                {x.v}
              </SmartLink>
            ) : (
              <span className="text-lg font-extrabold break-words">{x.v || t('common.tbd')}</span>
            )}
            {x.note && <span className="text-sm text-muted">{x.note}</span>}
          </div>
        ))}
      </section>

      <section className="wrap section flex flex-wrap gap-6">
        <ContactForm departments={departments} />
        <div className="flex flex-[1_1_320px] flex-col gap-4">
          <h2 className="sr-only">{t('contact.map')}</h2>
          {embed ? (
            <iframe
              src={embed}
              title={t('contact.map')}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="min-h-[360px] w-full flex-1 rounded-[28px] border-0"
            />
          ) : (
            <div className="ph flex min-h-[360px] flex-1 items-center justify-center rounded-[28px] text-[13px] font-semibold text-subtle">
              [{t('contact.map')}]
            </div>
          )}
          {c.mapUrl && (
            <SmartLink href={c.mapUrl} className="btn btn-outline btn-md self-start">
              {t('contact.openMap')}
            </SmartLink>
          )}
          <SocialLinks socials={site.socials ?? undefined} />
        </div>
      </section>

      {!!c.departments?.length && (
        <section className="wrap pb-16 tab:pb-24">
          <h2 className="h2 mb-6">{t('contact.phones')}</h2>
          <div className="overflow-x-auto rounded-[20px] border border-line">
            <table className="w-full min-w-[560px] border-collapse text-[15px]">
              <thead>
                <tr className="bg-soft text-left">
                  <th className="px-5 py-4 font-bold">{t('contact.colDept')}</th>
                  <th className="px-5 py-4 font-bold">{t('contact.colPhone')}</th>
                  <th className="px-5 py-4 font-bold">{t('contact.colEmail')}</th>
                </tr>
              </thead>
              <tbody>
                {c.departments.map((d, i) => (
                  <tr key={d.id ?? i} className="border-t border-line">
                    <td className="px-5 py-4 font-semibold">{d.name}</td>
                    <td className="px-5 py-4">
                      <ContactValue kind="tel" value={d.phone} className="text-accent" fallback={t('common.tbd')} />
                    </td>
                    <td className="px-5 py-4">
                      <ContactValue kind="mail" value={d.email} className="text-accent" fallback={t('common.tbd')} />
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
