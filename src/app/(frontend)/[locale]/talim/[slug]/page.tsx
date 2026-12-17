import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { Curriculum } from '@/components/client/Curriculum'
import { ArrowRight, CheckIcon } from '@/components/icons'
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
  // Kompyuter: faktlar lentasida kontrakt oxirida (qizil) turadi
  const stripFacts = [facts[0], facts[1], facts[2], facts[4], facts[3]]
  const others = all.docs.filter((x) => x.id !== p.id)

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
      {/* Kompyuter (≥1101px): katta daraja kodi, faktlar lentasi, matn + raqamli ro'yxatlar */}
      <div className="max-lap:hidden">
        <section className="wrap pt-8" data-no-reveal>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-12">
            <span
              aria-hidden="true"
              className="flex flex-col text-[150px] leading-[.85] font-black tracking-[-.05em] text-accent"
            >
              {p.degree.split(/\s+/).map((w, i) => (
                <span key={i}>{w}</span>
              ))}
            </span>
            <div className="flex min-w-0 flex-col gap-4 pb-2">
              <Crumbs
                items={[
                  { label: t('common.home'), href: '/' },
                  { label: t('nav.programs'), href: '/talim' },
                  { label: p.degree },
                ]}
              />
              <span className="text-sm font-extrabold tracking-[.12em] text-subtle uppercase">
                {levelLabel}
              </span>
              <h1 className="m-0 text-[48px] leading-[1.08] font-extrabold tracking-[-.025em] text-ink">
                <span className="sr-only">{p.degree} — </span>
                {p.title}
              </h1>
              {p.summary && (
                <p className="m-0 max-w-[720px] text-[19px] leading-[1.6] text-muted">
                  {p.summary}
                </p>
              )}
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/qabul#ariza" className="btn btn-md btn-accent gap-2.5">
                  {t('home.applyNow')}
                  <ArrowRight width={18} height={18} aria-hidden="true" />
                </Link>
                {pdf && (
                  <a
                    href={pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-md btn-line"
                  >
                    {t('program.downloadPlan')}
                  </a>
                )}
              </div>
            </div>
          </div>

          <dl className="m-0 mt-14 grid grid-cols-[1fr_1fr_1fr_.8fr_1.5fr] border-t-2 border-b border-t-ink border-b-line">
            {stripFacts.map((f, i) => (
              <div
                key={f.k}
                className={`flex flex-col gap-2 py-[22px] pr-5 ${i > 0 ? 'border-l border-line pl-6' : ''}`}
              >
                <dt className="text-[13px] font-bold tracking-[.04em] text-subtle uppercase">
                  {f.k}
                </dt>
                <dd
                  className={`m-0 font-extrabold tabular-nums whitespace-nowrap ${i === stripFacts.length - 1 ? 'text-lg text-accent' : 'text-xl text-ink'}`}
                >
                  {f.v}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wrap section">
          <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start gap-[72px]">
            <div className="flex flex-col gap-4">
              <h2 className="m-0 text-[28px] font-extrabold tracking-[-.015em] text-ink">
                {t('program.about')}
              </h2>
              <RichText data={p.description} className="prose-uz [&_p]:text-[17px] [&_p+p]:mt-4" />
            </div>
            <div className="flex flex-col gap-11">
              {!!p.skills?.length && (
                <div className="flex flex-col gap-2">
                  <h2 className="m-0 text-2xl font-extrabold text-ink">{t('program.learn')}</h2>
                  <ol className="m-0 mt-2 list-none p-0">
                    {p.skills.map((s, i) => (
                      <li
                        key={s.id ?? i}
                        className="flex items-baseline gap-4 border-t border-line py-4"
                      >
                        <span className="text-sm font-extrabold text-accent tabular-nums">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[17px] font-semibold text-ink">{s.text}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {!!p.careers?.length && (
                <div className="flex flex-col gap-2">
                  <h2 className="m-0 text-2xl font-extrabold text-ink">{t('program.careers')}</h2>
                  <ul className="m-0 mt-2 list-none columns-2 gap-6 p-0">
                    {p.careers.map((c, i) => (
                      <li
                        key={c.id ?? i}
                        className="break-inside-avoid border-t border-line py-3.5 text-[17px] font-semibold text-ink"
                      >
                        {c.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {years.length > 0 && (
          <section className="wrap section">
            <h2 className="h2s mb-2">{t('program.curriculum')}</h2>
            <p className="mt-0 mb-5 text-base text-subtle">{t('program.sampleNote')}</p>
            <Curriculum years={years} />
          </section>
        )}

        <section className="wrap">
          <div className="flex items-center justify-between gap-8 border-t-2 border-ink py-8">
            <div className="flex flex-col gap-2">
              <span className="text-[28px] leading-[1.2] font-extrabold text-ink">
                {t('program.ctaTitle')}
              </span>
              {p.exams && (
                <span className="text-[15px] text-muted">
                  {t('program.ctaExams', { exams: p.exams })}
                </span>
              )}
            </div>
            <Link href="/qabul#ariza" className="btn btn-md btn-accent flex-none gap-2.5">
              {t('home.applyNow')}
              <ArrowRight width={18} height={18} aria-hidden="true" />
            </Link>
          </div>
        </section>

        {others.length > 0 && (
          <section className="wrap section">
            <div className="flex flex-col gap-5 border-t border-line pt-12">
              <div className="flex items-end justify-between gap-6">
                <h2 className="m-0 text-[28px] font-extrabold tracking-[-.015em] text-ink">
                  {t('program.otherTitle')}
                </h2>
                <Link
                  href="/talim"
                  className="text-[15px] font-bold text-accent underline-offset-4 hover:underline"
                >
                  {t('program.allPrograms')} →
                </Link>
              </div>
              <ul
                className="m-0 grid list-none gap-4 p-0"
                style={{
                  gridTemplateColumns: `repeat(${Math.min(others.length, 4)}, minmax(0, 1fr))`,
                }}
              >
                {others.map((x) => (
                  <li key={x.id}>
                    <Link
                      href={`/talim/${x.slug}`}
                      className="flex h-full flex-col gap-2 rounded-[18px] border border-line p-5 transition-colors duration-150 ease-out hover:border-ink/40"
                    >
                      <span className="text-sm font-extrabold text-accent">{x.degree}</span>
                      <span className="text-base leading-[1.3] font-bold text-ink">{x.title}</span>
                      <span className="text-[13px] text-subtle">
                        {x.level === 'master' ? t('common.master') : t('common.bachelor')} ·{' '}
                        {t('program.yearsValue', { n: x.years })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>

      {/* Planshet (721–1100px) */}
      <div className="max-tab:hidden lap:hidden">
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
