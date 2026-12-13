import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { Curriculum } from '@/components/client/Curriculum'
import { CheckIcon } from '@/components/icons'
import { MobileProgram } from '@/components/MobileProgram'
import { RichText } from '@/components/RichText'
import { CmsImage, Crumbs } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { findBySlug, getGlobal, list, mediaUrl } from '@/lib/cms'
import { filled, localizePrice } from '@/lib/format'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const p = await findBySlug('programs', slug, locale)
  if (!p) return {}
  return {
    alternates: alternates(locale, `/talim/${slug}`),

    title: p.meta?.title || `${p.title} (${p.degree})`,
    description: p.meta?.description || p.summary || undefined,
  }
}

export default async function ProgramPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const [t, p, all, site] = await Promise.all([
    getTranslations({ locale }),
    findBySlug('programs', slug, locale),
    list('programs', locale, { sort: 'order', depth: 0 }),
    getGlobal('site', locale),
  ])
  if (!p) notFound()

  const facts = [
    { k: t('program.duration'), v: t('program.yearsValue', { n: p.years }) },
    { k: t('program.form'), v: t('program.fullTime') },
    { k: t('program.language'), v: p.language || t('common.tbd') },
    {
      k: t('program.tuition'),
      v: p.price ? localizePrice(p.price, t('common.pricePerYear')) : t('common.tbd'),
    },
    { k: t('program.quota'), v: p.quota || t('common.tbd') },
  ]
  const levelLabel = p.level === 'master' ? t('common.master') : t('common.bachelor')
  const years = (p.curriculum ?? []).map((y) => ({
    year: y.year,
    courses: (y.courses ?? []).map((c) => ({ name: c.name, credits: c.credits })),
  }))
  const pdf = mediaUrl(p.curriculumPdf)

  return (
    <>
      {/* Telefon (≤720px): alohida ko'rinish; namunali qiymatlar ("[Soni]" kabi) ko'rsatilmaydi */}
      <MobileProgram
        t={t}
        p={{
          id: p.id,
          title: p.title,
          degree: p.degree,
          level: p.level,
          years: p.years,
          summary: filled(p.summary),
          language: filled(p.language),
          price: filled(p.price),
          quota: filled(p.quota),
          exams: filled(p.exams),
          skills: (p.skills ?? []).filter((s) => filled(s.text)),
          careers: (p.careers ?? []).filter((c) => filled(c.text)),
        }}
        others={all.docs.map((x) => ({ id: x.id, slug: x.slug ?? String(x.id), degree: x.degree }))}
        about={<RichText data={p.description} />}
        curriculum={years.length > 0 ? <Curriculum years={years} /> : null}
        pdf={pdf}
        phone={site.phone}
      />
      <div className="max-tab:hidden">
        <section className="wrap pt-6" data-no-reveal>
          <div className="phd relative flex min-h-[300px] flex-col justify-end gap-[18px] overflow-hidden rounded-[28px] text-white tab:min-h-[380px]">
            {mediaUrl(p.cover) && (
              <>
                <CmsImage
                  media={p.cover}
                  size="hero"
                  className="absolute inset-0"
                  sizes="1280px"
                  priority
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/75 to-black/20"
                  aria-hidden="true"
                />
              </>
            )}
            <div className="relative box flex flex-col gap-[18px]">
              <Crumbs
                light
                items={[
                  { label: t('common.home'), href: '/' },
                  { label: t('nav.programs'), href: '/talim' },
                  { label: p.degree },
                ]}
              />
              <span className="self-start rounded-full bg-accent px-3.5 py-2 text-xs font-bold tracking-[.05em] uppercase">
                {levelLabel}
              </span>
              <h1 className="h1 max-w-[820px]">
                {p.title} ({p.degree})
              </h1>
              {p.summary && (
                <p className="m-0 max-w-[680px] text-lg leading-[1.6] text-white/90 lap:text-xl">
                  {p.summary}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="wrap pt-6">
          <nav
            aria-label={t('program.choose')}
            className="mb-4 flex flex-wrap items-center gap-2.5"
          >
            <span className="mr-1 text-[13px] font-bold text-muted">{t('program.other')}</span>
            {all.docs.map((x) => (
              <Link
                key={x.id}
                href={`/talim/${x.slug}`}
                className="chip"
                aria-current={x.id === p.id ? 'page' : undefined}
              >
                {x.degree}
              </Link>
            ))}
          </nav>
          <dl className="m-0 grid grid-cols-2 gap-3 tab:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] tab:gap-4">
            {facts.map((f) => (
              <div key={f.k} className="rounded-[20px] card p-[18px] tab:p-6">
                <dt className="text-[13px] font-semibold text-muted">{f.k}</dt>
                <dd className="m-0 mt-2 text-lg font-extrabold text-accent tab:text-[22px]">
                  {f.v}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wrap section">
          <div className="flex flex-wrap gap-10">
            <div className="flex flex-[1_1_360px] flex-col gap-4">
              <h2 className="h2s">{t('program.about')}</h2>
              <RichText data={p.description} />
            </div>
            {!!p.skills?.length && (
              <div className="flex flex-[1_1_280px] flex-col gap-3.5 rounded-3xl card p-7 tab:p-8">
                <h3 className="m-0 text-lg font-extrabold">{t('program.learn')}</h3>
                <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
                  {p.skills.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-start gap-2.5 text-lg font-semibold lap:text-xl"
                    >
                      <CheckIcon className="flex-none text-accent" />
                      {s.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {years.length > 0 && (
          <section className="wrap section">
            <h2 className="h2s mb-2">{t('program.curriculum')}</h2>
            <p className="mt-0 mb-5 text-base text-subtle">{t('program.sampleNote')}</p>
            <Curriculum years={years} />
          </section>
        )}

        {!!p.careers?.length && (
          <section className="wrap section">
            <h2 className="h2s mb-6">{t('program.careers')}</h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4">
              {p.careers.map((c) => (
                <div
                  key={c.id}
                  className="flex min-h-[100px] items-end rounded-[20px] card p-6 text-[17px] font-bold"
                >
                  {c.text}
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="wrap section">
          <div className="box flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-accent text-white">
            <div className="flex-[1_1_320px]">
              <div className="text-[26px] leading-[1.2] font-extrabold tab:text-[32px]">
                {t('program.ctaTitle')}
              </div>
              {p.exams && (
                <div className="mt-2.5 text-[15px] text-white/90">
                  {t('program.ctaExams', { exams: p.exams })}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/qabul#ariza" className="btn btn-white">
                {t('home.applyNow')}
              </Link>
              {pdf && (
                <a href={pdf} target="_blank" rel="noopener noreferrer" className="btn btn-glass">
                  {t('program.downloadPlan')}
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
