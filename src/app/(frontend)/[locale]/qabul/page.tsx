import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { AdmissionForm, type ProgramOption } from '@/components/client/forms'
import { ChevronRight } from '@/components/icons'
import { Crumbs } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list } from '@/lib/cms'
import { telHref } from '@/lib/format'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, a] = await Promise.all([getTranslations({ locale }), getGlobal('admission', locale)])
  return {
    alternates: alternates(locale, '/qabul'),
    title: a.title || t('nav.admission'),
    description: a.lead || undefined,
  }
}

export default async function AdmissionPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, a, site, programs, faq] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('admission', locale),
    getGlobal('site', locale),
    list('programs', locale, { sort: 'order', depth: 0 }),
    list('faq', locale, { sort: 'order' }),
  ])
  const options: ProgramOption[] = programs.docs.map((p) => ({
    id: p.id,
    label: `${p.title} (${p.degree})`,
    level: p.level,
  }))

  return (
    <>
      <section className="wrap pt-6">
        <div className="box flex flex-col gap-5 rounded-[28px] bg-accent text-white">
          <Crumbs
            light
            items={[{ label: t('common.home'), href: '/' }, { label: t('nav.admission') }]}
          />
          <h1 className="h1 max-w-[820px]">{a.title || t('nav.admission')}</h1>
          {a.lead && (
            <p className="m-0 max-w-[680px] text-lg leading-[1.6] text-white/90 lap:text-xl">
              {a.lead}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            {a.isOpen !== false && (
              <a href="#ariza" className="btn btn-white">
                {t('admission.submit')}
              </a>
            )}
            <Link href="/talim" className="btn btn-glass">
              {t('nav.programs')}
            </Link>
          </div>
        </div>
      </section>

      {!!a.steps?.length && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('admission.steps')}</h2>
          <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4 p-0">
            {a.steps.map((s, i) => (
              <li key={s.id ?? i} className="flex flex-col gap-3 rounded-3xl card p-6 tab:p-7">
                <span className="text-[40px] leading-none font-extrabold text-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-lg font-bold">{s.title}</span>
                {s.text && <span className="text-[15px] leading-[1.55] text-muted">{s.text}</span>}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="wrap section flex flex-wrap gap-6">
        {!!a.dates?.length && (
          <div className="flex-[1_1_340px] rounded-3xl border-[1.5px] border-line p-6 tab:p-8">
            <h2 className="h2s mb-4">{t('admission.dates')}</h2>
            <dl className="m-0">
              {a.dates.map((d, i) => (
                <div
                  key={d.id ?? i}
                  className="flex justify-between gap-4 border-b border-line py-4 last:border-0"
                >
                  <dt className="text-[15px] font-semibold">{d.label}</dt>
                  <dd className="m-0 flex-none text-lg font-bold text-accent">
                    {d.date || t('common.tbd')}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {!!a.documents?.length && (
          <div className="flex-[1_1_340px] rounded-3xl card p-6 tab:p-8">
            <h2 className="h2s mb-4">{t('admission.documents')}</h2>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {a.documents.map((d, i) => (
                <li key={d.id ?? i} className="flex gap-3 text-lg leading-[1.55] lap:text-xl">
                  <span
                    className="mt-2 size-1.5 flex-none rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  {d.text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {a.grantNote && (
        <section className="wrap">
          <p className="m-0 rounded-[20px] bg-sun px-6 py-5 text-lg leading-[1.6] font-semibold text-sun-ink lap:text-xl">
            {a.grantNote}
          </p>
        </section>
      )}

      <section id="ariza" className="wrap section scroll-mt-6">
        <div className="flex flex-wrap gap-10 rounded-[28px] border-[1.5px] border-line px-5 py-7 tab:p-10">
          <div className="flex flex-[1_1_260px] flex-col gap-4">
            <h2 className="h2 m-0">{t('admission.formTitle')}</h2>
            <p className="m-0 text-lg leading-[1.6] text-muted lap:text-xl">
              {t('admission.formLead')}
            </p>
            {site.phone && (
              <p className="m-0 text-lg lap:text-xl">
                {t('admission.questions')}{' '}
                <a href={telHref(site.phone)} className="font-bold text-accent">
                  {site.phone}
                </a>
              </p>
            )}
          </div>
          {a.isOpen === false ? (
            <div
              role="status"
              className="flex flex-[2_1_400px] flex-col items-start gap-4 rounded-[20px] card p-8"
            >
              <p className="m-0 text-lg leading-[1.6] font-semibold lap:text-xl">
                {t('admission.closed')}
              </p>
              {site.socials?.telegram && (
                <a
                  href={site.socials.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-accent btn-md"
                >
                  {t('admission.closedTelegram')}
                </a>
              )}
            </div>
          ) : (
            <AdmissionForm programs={options} />
          )}
        </div>
      </section>

      {faq.docs.length > 0 && (
        <section id="faq" className="wrap section scroll-mt-6">
          <h2 className="h2 mb-6">{t('admission.faq')}</h2>
          <div className="flex flex-col gap-3">
            {faq.docs.map((f) => (
              <details key={f.id} className="group rounded-[20px] card">
                <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-base font-bold [&::-webkit-details-marker]:hidden">
                  {f.question}
                  <ChevronRight className="flex-none rotate-90 text-accent transition-transform group-open:-rotate-90" />
                </summary>
                <p className="m-0 px-6 pb-5 text-lg leading-[1.65] whitespace-pre-line text-muted lap:text-xl">
                  {f.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
