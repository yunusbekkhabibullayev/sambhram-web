import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { Curriculum } from '@/components/client/Curriculum'
import {
  ArrowRight,
  BookIcon,
  CheckIcon,
  ClockIcon,
  DocIcon,
  GlobeIcon,
  PeopleIcon,
  PhoneIcon,
} from '@/components/icons'
import { MobileProgram } from '@/components/MobileProgram'
import { RichText } from '@/components/RichText'
import { CmsImage, Crumbs } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { findBySlug, getGlobal, list, mediaUrl } from '@/lib/cms'
import { filled, localizePrice, telHref } from '@/lib/format'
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
  const others = all.docs.filter((x) => x.id !== p.id)
  // Kompyuter: ma'lumot kartasi — narx alohida katta, qolgan faktlar 2×2
  const priceNum = p.price
    ?.trim()
    .match(/^([\d\s  .,]+)\s*so[‘’'`ʻ]?m\s*\/\s*yil$/i)?.[1]
    .trim()
  const quota = p.quota?.trim()
  const cardFacts = [
    { k: t('program.duration'), v: t('program.yearsValue', { n: p.years }), Icon: ClockIcon },
    { k: t('program.form'), v: t('program.fullTime'), Icon: BookIcon },
    { k: t('program.language'), v: p.language || t('common.tbd'), Icon: GlobeIcon },
    {
      k: t('program.quota'),
      v: quota
        ? /^\d+$/.test(quota)
          ? t('program.seats', { n: Number(quota) })
          : quota
        : t('common.tbd'),
      Icon: PeopleIcon,
    },
  ]
  const tabs = [
    { id: 'd-about', label: t('program.about') },
    ...(p.skills?.length ? [{ id: 'd-learn', label: t('program.learn') }] : []),
    ...(p.careers?.length ? [{ id: 'd-careers', label: t('program.careers') }] : []),
  ]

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
      {/* Kompyuter (≥1101px): kulrang sarlavha, o'ngda yopishib turuvchi ma'lumot kartasi (D variant) */}
      <div className="max-lap:hidden">
        <div className="wrap pt-6" data-no-reveal>
          <section className="rounded-t-[28px] bg-soft px-14 pt-12">
            <div className="flex flex-col gap-[18px]">
              <Crumbs
                items={[
                  { label: t('common.home'), href: '/' },
                  { label: t('nav.programs'), href: '/talim' },
                  { label: p.degree },
                ]}
              />
              <span className="flex items-center gap-2.5">
                <span className="rounded-[10px] bg-accent px-3 py-1.5 text-sm font-extrabold text-white">
                  {p.degree}
                </span>
                <span className="text-[15px] font-bold text-muted">
                  {levelLabel} · {t('program.yearsValue', { n: p.years })}
                </span>
              </span>
              <h1
                className={`m-0 max-w-[880px] text-[48px] leading-[1.08] font-extrabold tracking-[-.025em] text-ink ${p.summary ? '' : 'pr-[416px]'}`}
              >
                <span className="sr-only">{p.degree} — </span>
                {p.title}
              </h1>
              {p.summary && (
                <p className="m-0 mr-[416px] text-[19px] leading-[1.6] text-muted">{p.summary}</p>
              )}
            </div>
            <nav
              aria-label={t('program.onPage')}
              className="mt-[26px] mr-[416px] flex gap-5 border-t border-line"
            >
              {tabs.map((x) => (
                <a
                  key={x.id}
                  href={`#${x.id}`}
                  className="-mb-px border-b-[3px] border-transparent py-[18px] text-[15px] font-bold whitespace-nowrap text-muted transition-colors duration-150 ease-out hover:border-accent hover:text-ink"
                >
                  {x.label}
                </a>
              ))}
            </nav>
          </section>

          <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-12 px-14">
            <div className="flex min-w-0 flex-col gap-12 pt-12">
              <section id="d-about" className="flex scroll-mt-6 flex-col gap-4">
                <h2 className="m-0 text-[28px] font-extrabold tracking-[-.015em] text-ink">
                  {t('program.about')}
                </h2>
                <RichText
                  data={p.description}
                  className="prose-uz [&_p]:text-[17px] [&_p+p]:mt-4"
                />
              </section>
              {!!p.skills?.length && (
                <section id="d-learn" className="flex scroll-mt-6 flex-col gap-[18px]">
                  <h2 className="m-0 text-[28px] font-extrabold tracking-[-.015em] text-ink">
                    {t('program.learn')}
                  </h2>
                  <ul className="m-0 grid list-none grid-cols-2 gap-x-7 gap-y-4 p-0">
                    {p.skills.map((s, i) => (
                      <li
                        key={s.id ?? i}
                        className="flex items-center gap-3 text-[17px] font-semibold text-ink"
                      >
                        <span className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full bg-accent/8 text-accent">
                          <CheckIcon width={15} height={15} />
                        </span>
                        {s.text}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {!!p.careers?.length && (
                <section id="d-careers" className="flex scroll-mt-6 flex-col gap-[18px]">
                  <h2 className="m-0 text-[28px] font-extrabold tracking-[-.015em] text-ink">
                    {t('program.careers')}
                  </h2>
                  <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
                    {p.careers.map((c, i) => (
                      <li
                        key={c.id ?? i}
                        className="rounded-full bg-soft px-[17px] py-[11px] text-[15px] font-bold text-ink"
                      >
                        {c.text}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {years.length > 0 && (
                <section className="flex flex-col gap-2">
                  <h2 className="m-0 text-[28px] font-extrabold tracking-[-.015em] text-ink">
                    {t('program.curriculum')}
                  </h2>
                  <p className="mt-0 mb-3 text-base text-subtle">{t('program.sampleNote')}</p>
                  <Curriculum years={years} />
                </section>
              )}
            </div>

            <aside className="sticky top-6 -mt-[140px]">
              <div className="flex flex-col gap-5 rounded-[22px] border border-line bg-white p-7 shadow-[0_1px_2px_rgba(10,10,11,.04),0_24px_48px_-28px_rgba(10,10,11,.35)]">
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-subtle">{t('program.tuition')}</span>
                  {priceNum ? (
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-[34px] leading-none font-extrabold tracking-[-.02em] text-ink tabular-nums">
                        {priceNum}
                      </span>
                      <span className="text-base font-semibold text-muted">
                        {t('common.pricePerYear')}
                      </span>
                    </span>
                  ) : (
                    <span className="text-2xl font-extrabold text-ink">
                      {p.price || t('common.tbd')}
                    </span>
                  )}
                </div>
                <dl className="m-0 grid grid-cols-2 gap-2.5">
                  {cardFacts.map((f) => (
                    <div
                      key={f.k}
                      className="flex items-start gap-3 rounded-[14px] bg-[#F6F7F9] p-3.5"
                    >
                      <f.Icon size={20} className="flex-none text-accent" />
                      <div className="flex min-w-0 flex-col gap-[3px]">
                        <dt className="text-[13px] leading-snug text-subtle">{f.k}</dt>
                        <dd className="m-0 text-base font-bold text-ink">{f.v}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-col gap-2.5">
                  <Link href="/qabul#ariza" className="btn btn-accent w-full gap-2.5 text-base">
                    {t('home.applyNow')}
                    <ArrowRight width={18} height={18} aria-hidden="true" />
                  </Link>
                  {pdf && (
                    <a
                      href={pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-md btn-line w-full gap-2.5"
                    >
                      <DocIcon size={18} />
                      {t('program.downloadPlan')}
                    </a>
                  )}
                </div>
                {site.phone && (
                  <a
                    href={telHref(site.phone)}
                    className="flex items-center justify-center gap-2 border-t border-line pt-4 text-sm text-subtle"
                  >
                    <PhoneIcon size={16} />
                    {t('program.questions')}:{' '}
                    <b className="font-bold whitespace-nowrap text-ink">{site.phone}</b>
                  </a>
                )}
              </div>
            </aside>
          </div>
        </div>

        {others.length > 0 && (
          <section id="d-other" className="wrap section scroll-mt-6">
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
