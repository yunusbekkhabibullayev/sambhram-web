import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { AdmissionSteps } from '@/components/AdmissionSteps'
import { ApplySection } from '@/components/ApplySection'
import { FaqAccordion, FaqAccordionDesktop } from '@/components/client/FaqAccordion'
import { GrantCard } from '@/components/GrantCard'
import { ArrowRight, CheckIcon, PhoneIcon } from '@/components/icons'
import { MobileAdmission } from '@/components/MobileAdmission'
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
      {/* Telefon (≤720px): alohida ko'rinish; "[Sana]", "[... javob]" kabi namunalar ko'rsatilmaydi.
          Ariza formasi (ApplySection) ikkalasi uchun bitta — #ariza havolasi bir joyga olib boradi */}
      <MobileAdmission
        t={t}
        titleParts={titleParts}
        lead={a.lead}
        isOpen={!!a.isOpen}
        steps={a.steps ?? []}
        dates={dates.flatMap((d) => {
          const date = filled(d.date)
          return date ? [{ id: d.id, label: d.label, date }] : []
        })}
        documents={documents.filter((d) => filled(d.text))}
        grant={grant}
        faq={faq.docs.flatMap((f) => {
          const answer = filled(f.answer)
          return answer ? [{ id: f.id, question: f.question, answer }] : []
        })}
      />
      <div className="max-tab:hidden">
        {/* Kompyuter (≥1101px): sarlavha, bosqichlar, sanalar va hujjatlar — Ta'lim uslubida (A variant).
            Planshet uchun pastdagi eski bloklar (tab:hidden) o'zgarmagan */}
        <div className="max-tab:hidden">
          <PageHero
            crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.admission') }]}
            parts={titleParts}
            lead={a.lead}
          >
            <div className="flex flex-col items-start gap-3.5 min-[1280px]:items-end">
              <span className="inline-flex h-9 items-center gap-2 rounded-full bg-soft px-3.5 text-sm font-bold text-ink">
                <span
                  aria-hidden="true"
                  className={`size-2 rounded-full ${a.isOpen ? 'bg-[#16a34a]' : 'bg-subtle'}`}
                />
                {a.isOpen ? t('admission.statusOpen') : t('admission.statusClosed')}
              </span>
              <div className="flex gap-3">
                {a.isOpen && (
                  <a href="#ariza" className="btn btn-accent">
                    {t('admission.submit')}
                  </a>
                )}
                <Link href="/talim" className="btn btn-line gap-2">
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
                  <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                    {t('admission.applyTag')}
                  </span>
                  <h2 className="m-0 text-[40px] leading-[1.12] font-extrabold tracking-[-.02em]">
                    {t('admission.steps')}
                  </h2>
                </div>
                {a.isOpen && (
                  <a href="#ariza" className="btn btn-md btn-accent flex-none gap-2.5">
                    {t('home.applyNow')}
                    <ArrowRight size={18} aria-hidden="true" />
                  </a>
                )}
              </div>
              <ol className="m-0 mt-10 grid list-none grid-cols-2 gap-8 p-0 lap:grid-cols-4">
                {(a.steps ?? []).map((s, i) => (
                  <li
                    key={s.id ?? i}
                    data-reveal
                    className={`flex flex-col gap-3 border-t-2 pt-6 ${i === 0 ? 'border-accent' : 'border-line'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`text-[44px] leading-none font-extrabold tracking-[-.03em] tabular-nums ${i === 0 ? 'text-accent' : 'text-[#c9ccd2]'}`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="mt-1 text-xl leading-[1.3] font-extrabold hyphens-auto">
                      {s.title}
                    </span>
                    {s.text && (
                      <span className="text-base leading-[1.55] text-muted">{s.text}</span>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {(dates.length > 0 || documents.length > 0) && (
            <section
              className={`wrap section grid items-start gap-16 ${dates.length > 0 && documents.length > 0 ? 'grid-cols-2' : ''}`}
            >
              {dates.length > 0 && (
                <div data-reveal className="flex flex-col gap-5">
                  <h2 className="m-0 text-[28px] leading-[1.2] font-extrabold tracking-[-.015em]">
                    {t('admission.dates')}
                  </h2>
                  <dl className="m-0 border-b border-line">
                    {dates.map((d, i) => (
                      <div
                        key={d.id ?? i}
                        className="flex items-baseline justify-between gap-4 border-t border-line py-[18px] text-[17px]"
                      >
                        <dt className="font-medium text-muted">{d.label}</dt>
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
                  <h2 className="m-0 text-[28px] leading-[1.2] font-extrabold tracking-[-.015em]">
                    {t('admission.documents')}
                  </h2>
                  <ul
                    className={`m-0 list-none border-b border-line p-0 ${dates.length === 0 ? 'grid grid-cols-2 gap-x-16' : ''}`}
                  >
                    {documents.map((d, i) => (
                      <li
                        key={d.id ?? i}
                        className="flex gap-3.5 border-t border-line py-[18px] text-[17px] leading-[1.5] font-medium"
                      >
                        <span className="mt-0.5 flex size-5 flex-none items-center justify-center rounded-full bg-accent text-white">
                          <CheckIcon size={12} />
                        </span>
                        {d.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </div>

        <div className="tab:hidden">
          <PageHero
            h1={false}
            crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.admission') }]}
            parts={titleParts}
            lead={a.lead}
          >
            <div className="flex flex-wrap gap-3">
              {/* Qabul yopiq bo'lsa "Arizani yuborish" ko'rsatilmaydi (matn bilan zid bo'lmasin) */}
              {a.isOpen && (
                <a href="#ariza" className="btn btn-accent">
                  {t('admission.submit')}
                </a>
              )}
              <Link href="/talim" className="btn btn-line">
                {t('nav.programs')}
              </Link>
            </div>
          </PageHero>

          <AdmissionSteps
            steps={a.steps ?? []}
            title={t('admission.steps')}
            kicker={t('admission.applyTag')}
            applyLabel={t('home.applyNow')}
            optionalLabel={t('admission.stepOptional')}
          />

          {(dates.length > 0 || documents.length > 0) && (
            <section
              className={`wrap section grid gap-6 ${dates.length > 0 && documents.length > 0 ? 'lap:grid-cols-2' : ''}`}
            >
              {dates.length > 0 && (
                <div data-reveal className="rounded-3xl border border-line p-6 tab:p-8">
                  <h2 className="h2s mb-4">{t('admission.dates')}</h2>
                  <dl className="m-0">
                    {dates.map((d, i) => (
                      <div
                        key={d.id ?? i}
                        className="flex items-baseline justify-between gap-4 border-b border-line py-4 last:border-0"
                      >
                        <dt className="text-lg font-semibold lap:text-xl">{d.label}</dt>
                        <dd className="m-0 flex-none text-lg font-bold text-accent lap:text-xl">
                          {d.date || t('common.tbd')}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
              {documents.length > 0 && (
                <div className="rounded-3xl border border-line p-6 tab:p-8">
                  <h2 className="h2s mb-5">{t('admission.documents')}</h2>
                  <ul
                    className={`m-0 grid list-none gap-3 p-0 ${dates.length === 0 ? 'tab:grid-cols-2' : ''}`}
                  >
                    {documents.map((d, i) => (
                      <li
                        key={d.id ?? i}
                        data-reveal
                        className="flex gap-3 rounded-2xl bg-soft p-4 text-lg leading-[1.55] lap:text-xl"
                      >
                        <span className="mt-0.5 flex size-7 flex-none items-center justify-center rounded-full bg-accent text-white">
                          <CheckIcon size={15} />
                        </span>
                        {d.text}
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
          <section className="wrap section max-tab:hidden">
            <GrantCard
              t={t}
              grantNote={a.grantNote}
              programs={programs.docs}
              primary={{ href: '/talim#narxlar', label: t('programs.tuitionTitle') }}
            />
          </section>
        )}
        {grant && (
          <section className="wrap section tab:hidden">
            <div
              data-reveal
              className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-[linear-gradient(120deg,color-mix(in_srgb,var(--accent)_80%,#000)_0%,var(--accent)_55%,color-mix(in_srgb,var(--accent)_75%,#ff3b5c)_100%)] p-7 text-white tab:p-10"
            >
              <div className="max-w-[760px]">
                <h2 className="m-0 text-2xl font-extrabold tab:text-[28px]">
                  {t('programs.grantsTitle')}
                </h2>
                <p className="m-0 mt-2 text-lg leading-[1.6] text-white/90 lap:text-xl">{grant}</p>
              </div>
              <Link href="/talim#narxlar" className="btn btn-white">
                {t('programs.tuitionTitle')}
              </Link>
            </div>
          </section>
        )}

        {faq.docs.length > 0 && (
          <section id="faq" className="wrap section scroll-mt-6">
            {/* Kompyuter: A variant — 40px sarlavha, chapda "Savolingizni topmadingizmi?" va telefon,
                o'ngda bosh sahifadagi kulrang "01" raqamli ro'yxat */}
            <div className="grid lap:grid-cols-[5fr_7fr] items-start gap-16 max-tab:hidden">
              <div className="flex flex-col">
                <span className="mb-3 text-xs font-bold tracking-[.12em] text-accent uppercase">
                  {t('home.faqEyebrow')}
                </span>
                <h2 className="m-0 mb-3 text-[40px] leading-[1.12] font-extrabold tracking-[-.02em]">
                  {t('admission.faq')}
                </h2>
                <p className="m-0 text-xl leading-[1.6] font-medium text-subtle">
                  {t('home.faqLead')}
                </p>
                {site.phone && (
                  <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6">
                    <span className="text-[15px] font-semibold text-subtle">
                      {t('home.faqAskTitle')}
                    </span>
                    <a
                      href={telHref(site.phone)}
                      className="inline-flex items-center gap-2.5 self-start text-2xl font-extrabold tabular-nums transition-colors duration-150 ease-out hover:text-accent"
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
            <div className="grid items-start gap-10 tab:hidden">
              <div className="flex flex-col">
                <span className="mb-3 text-xs font-bold tracking-[.12em] text-accent uppercase">
                  {t('home.faqEyebrow')}
                </span>
                <h2 className="h2 mb-3">{t('admission.faq')}</h2>
                <p className="m-0 text-lg leading-[1.65] font-medium text-muted lap:text-xl">
                  {t('home.faqLead')}
                </p>
              </div>
              <FaqAccordion
                items={faq.docs.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))}
              />
            </div>
          </section>
        )}
      </div>

      <ApplySection locale={locale} />
    </>
  )
}
