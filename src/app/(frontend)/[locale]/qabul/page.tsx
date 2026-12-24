import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ApplySection } from '@/components/ApplySection'
import { FaqAccordionDesktop } from '@/components/client/FaqAccordion'
import { StepsCycle } from '@/components/client/StepsCycle'
import { GrantCard } from '@/components/GrantCard'
import { ArrowRight, CheckIcon, PhoneIcon } from '@/components/icons'

import { PageHero } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list } from '@/lib/cms'
import { filled, telHref } from '@/lib/format'
import { alternates, metaDesc } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, a] = await Promise.all([getTranslations({ locale }), getGlobal('admission', locale)])
  return {
    alternates: alternates(locale, '/qabul'),
    title: a.title || t('nav.admission'),
    description: metaDesc(a.lead || undefined),
  }
}

/**
 * Qabul sahifasi — boshqa sahifalar bilan bir xil uslubda:
 * kulrang sarlavha bloki → bosqichlar (vaqt chizig'i) → muhim sanalar va hujjatlar →
 * grantlar → savol-javoblar (raqamlangan) → ariza qoldirish (umumiy bo'lim).
 */
export default async function AdmissionPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, a, faq, site, programs] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('admission', locale),
    list('faq', locale, { sort: 'order' }),
    getGlobal('site', locale),
    list('programs', locale, { sort: 'order' }),
  ])
  const dates = a.dates ?? []
  const documents = a.documents ?? []
  const grant = filled(a.grantNote)
  // Sarlavhaning oxirgi so'zi (masalan, "2026") boshqa sahifalardagidek qizil rangda
  const title = a.title || t('nav.admission')
  const m = title.match(/^(.*\s)(\S+)$/)
  const titleParts: [string, string] = m ? [m[1], m[2]] : [title, '']

  return (
    <>
      {/* admission-page: telefonda oq fon va yengil qalinlik (globals.css) */}
      <div className="admission-page">
        {/* Kompyuter (≥1101px): sarlavha, bosqichlar, sanalar va hujjatlar — Ta'lim uslubida (A variant).
            Planshet uchun pastdagi eski bloklar (tab:hidden) o'zgarmagan */}
        <div>
          <PageHero
            crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.admission') }]}
            parts={titleParts}
            lead={a.lead}
            flat
          >
            <div className="flex flex-col items-start gap-3.5 min-[1280px]:items-end">
              <div className="flex flex-wrap gap-3">
                {a.isOpen && (
                  <a href="#ariza" className="btn btn-accent">
                    {t('admission.submit')}
                  </a>
                )}
                <Link href="/talim" className="link-more min-h-11 self-center">
                  {t('admission.programsLink')}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </PageHero>

          {(a.steps ?? []).length > 0 && (
            <section className="wrap section">
              <div className="flex items-end justify-between gap-10">
                <div className="flex flex-col gap-2.5">
                  <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                    {t('admission.applyTag')}
                  </span>
                  <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.12] font-extrabold tracking-[-.02em] max-tab:font-bold">
                    {t('admission.steps')}
                  </h2>
                </div>
                {a.isOpen && (
                  <a href="#ariza" className="btn btn-accent flex-none">
                    {t('home.applyNow')}
                    <ArrowRight size={18} aria-hidden="true" />
                  </a>
                )}
              </div>
              <StepsCycle steps={a.steps ?? []} />
            </section>
          )}

          {(dates.length > 0 || documents.length > 0) && (
            <section
              className={`wrap section grid items-start gap-10 tab:gap-16 ${dates.length > 0 && documents.length > 0 ? 'tab:grid-cols-2' : ''}`}
            >
              {dates.length > 0 && (
                <div data-reveal className="flex flex-col gap-5">
                  <h2 className="m-0 text-[28px] leading-[1.2] font-extrabold tracking-[-.015em] max-tab:font-bold">
                    {t('admission.dates')}
                  </h2>
                  <dl className="m-0 border-b border-line">
                    {dates.map((d, i) => (
                      <div
                        key={d.id ?? i}
                        className="flex items-baseline justify-between gap-4 border-t border-line py-[18px] text-[17px] max-tab:py-4 max-tab:text-[15px]"
                      >
                        {/* Telefonda uzun nom ikki qatorga o'tadi, sana doim o'ngda */}
                        <dt className="font-medium text-muted max-tab:min-w-0 max-tab:flex-1 max-tab:font-normal">
                          {d.label}
                        </dt>
                        <dd className="m-0 flex-none font-bold text-ink">
                          {d.date || t('common.tbd')}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
              {documents.length > 0 && (
                <div data-reveal className="flex flex-col gap-5">
                  <h2 className="m-0 text-[28px] leading-[1.2] font-extrabold tracking-[-.015em] max-tab:font-bold">
                    {t('admission.documents')}
                  </h2>
                  <ul
                    className={`m-0 list-none border-b border-line p-0 ${dates.length === 0 ? 'grid grid-cols-2 gap-x-16' : ''}`}
                  >
                    {documents.map((d, i) => (
                      <li
                        key={d.id ?? i}
                        className="flex gap-3.5 border-t border-line py-[18px] text-[17px] leading-[1.5] font-medium max-tab:py-4 max-tab:text-[15px]"
                      >
                        {/* Belgi birinchi qator balandligida markazlanadi — matn bilan bir chiziqda */}
                        <span className="flex h-[1.5em] flex-none items-center">
                          <span className="check-dot">
                            <CheckIcon />
                          </span>
                        </span>
                        <span className="min-w-0">{d.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Kompyuter: Ta'lim sahifasidagi grant kartasi (chegirma pulda); planshetda eski qizil blok */}
        {grant && (
          <section className="wrap section">
            <GrantCard
              t={t}
              grantNote={a.grantNote}
              programs={programs.docs}
              primary={{ href: '/talim#narxlar', label: t('programs.tuitionTitle') }}
            />
          </section>
        )}

        {faq.docs.length > 0 && (
          <section id="faq" className="wrap section scroll-mt-6">
            {/* Kompyuter: A variant — 40px sarlavha, chapda "Savolingizni topmadingizmi?" va telefon,
                o'ngda bosh sahifadagi kulrang "01" raqamli ro'yxat */}
            <div className="grid mid:grid-cols-[5fr_7fr] mid:gap-10 lap:grid-cols-[5fr_7fr] lap:gap-16 items-start gap-16">
              <div className="flex flex-col">
                <span className="eyebrow mb-3 text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  {t('home.faqEyebrow')}
                </span>
                <h2 className="m-0 mb-3 text-[28px] tab:text-[40px] leading-[1.12] font-extrabold tracking-[-.02em] max-tab:font-bold">
                  {t('admission.faq')}
                </h2>
                <p className="m-0 text-xl leading-[1.6] font-medium text-subtle max-tab:text-base max-tab:font-normal">
                  {t('home.faqLead')}
                </p>
                {site.phone && (
                  <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6">
                    <span className="text-[15px] font-semibold text-subtle">
                      {t('home.faqAskTitle')}
                    </span>
                    <a
                      href={telHref(site.phone)}
                      className="inline-flex items-center gap-2.5 self-start text-2xl font-extrabold tabular-nums max-tab:min-h-11 max-tab:text-xl max-tab:font-bold transition-colors duration-150 ease-out hover:text-grad"
                    >
                      <PhoneIcon size={20} />
                      {site.phone}
                    </a>
                  </div>
                )}
              </div>
              <FaqAccordionDesktop
                items={faq.docs.map((f) => ({
                  id: f.id,
                  question: f.question,
                  answer: f.answer ?? '',
                }))}
              />
            </div>
          </section>
        )}
      </div>

      <ApplySection locale={locale} />
    </>
  )
}
