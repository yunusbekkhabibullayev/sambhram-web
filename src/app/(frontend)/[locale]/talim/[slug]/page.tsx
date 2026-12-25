import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { Curriculum } from '@/components/client/Curriculum'
import { ArrowRight, CheckIcon, DocIcon } from '@/components/icons'

import { JsonLd } from '@/components/JsonLd'
import { RichText } from '@/components/RichText'
import { Crumbs } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { findBySlug, list, mediaUrl } from '@/lib/cms'
import { localizePrice } from '@/lib/format'
import { alternates, clip, metaDesc, serverURL } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const p = await findBySlug('programs', slug, locale)
  if (!p) return {}
  return {
    alternates: alternates(locale, `/talim/${slug}`),

    // Sayt nomi bilan 65 belgidan oshsa — sayt nomisiz, qisqartirilgan
    title: (() => {
      const tt = p.meta?.title || `${p.title} (${p.degree})`
      return tt.length > 42 ? { absolute: clip(tt, 65) ?? tt } : tt
    })(),
    description: metaDesc(p.meta?.description || p.summary || undefined),
  }
}

export default async function ProgramPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const [t, p, all] = await Promise.all([
    getTranslations({ locale }),
    findBySlug('programs', slug, locale),
    list('programs', locale, { sort: 'order', depth: 0 }),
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
  // Kompyuter: sarlavha ichidagi faktlar qatori; kontrakt tugma bilan alohida oq blokda
  const quota = p.quota?.trim()
  const bandFacts = [
    facts[0],
    facts[1],
    facts[2],
    {
      k: t('program.quota'),
      v: quota
        ? /^\d+$/.test(quota)
          ? t('program.seats', { n: Number(quota) })
          : quota
        : t('common.tbd'),
    },
  ]
  const priceNum = p.price
    ?.trim()
    .match(/^([\d\s  .,]+)\s*so[‘’'`ʻ]?m\s*\/\s*yil$/i)?.[1]
    .trim()
  const tabs = [
    { id: 'd-about', label: t('program.about') },
    ...(p.skills?.length ? [{ id: 'd-learn', label: t('program.learn') }] : []),
    ...(p.careers?.length ? [{ id: 'd-careers', label: t('program.careers') }] : []),
  ]

  // Qidiruv tizimlari uchun: ta'lim dasturi (nomi, kodi, qisqa tavsifi va universitet)
  const courseLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: `${p.title} (${p.degree})`,
    courseCode: p.degree || undefined,
    description: p.summary || p.meta?.description || `${p.title} (${p.degree})`,
    educationalCredentialAwarded: levelLabel,
    url: `${serverURL}/${locale}/talim/${slug}`,
    provider: {
      '@type': 'CollegeOrUniversity',
      name: t('meta.siteName'),
      url: `${serverURL}/${locale}`,
    },
  }

  return (
    <>
      <JsonLd data={courseLd} />
      {/* Kompyuter (≥1101px): kulrang sarlavha, o'ngda yopishib turuvchi ma'lumot kartasi (D variant) */}
      {/* program-page: telefonda oq fon va yengil qalinlik (globals.css) */}
      <div className="program-page">
        <div className="wrap pt-6" data-no-reveal>
          <section>
            <div className="flex flex-col gap-[18px]">
              <Crumbs
                items={[
                  { label: t('common.home'), href: '/' },
                  { label: t('nav.programs'), href: '/talim' },
                  { label: p.degree },
                ]}
              />
              <span className="flex items-center gap-2.5">
                <span className="rounded-md bg-tint px-3 py-1.5 text-[15px] font-bold">
                  <span className="text-grad">{p.degree}</span>
                </span>
                <span className="text-[15px] font-bold text-muted">
                  {levelLabel} · {t('program.yearsValue', { n: p.years })}
                </span>
              </span>
              <h1 className="h1 max-w-[880px] text-ink">
                <span className="sr-only">{p.degree} — </span>
                {p.title}
              </h1>
              {p.summary && <p className="lead m-0 max-w-[760px] max-tab:text-base">{p.summary}</p>}
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
              {/* Telefonda 2×2 to'r: "O'rinlar" yolg'iz qolmaydi */}
              <dl className="m-0 flex flex-wrap gap-x-10 gap-y-4 max-tab:grid max-tab:w-full max-tab:grid-cols-2 max-tab:gap-x-4">
                {bandFacts.map((f) => (
                  <div key={f.k} className="flex flex-col gap-1">
                    <dt className="text-[13px] text-subtle">{f.k}</dt>
                    <dd className="m-0 text-[17px] font-bold whitespace-nowrap text-ink max-tab:text-base">
                      {f.v}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap items-center gap-3 max-tab:w-full tab:flex-none">
                {pdf && (
                  <a href={pdf} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                    <DocIcon size={18} />
                    {t('program.downloadPlan')}
                  </a>
                )}
                <div className="flex items-end gap-4 max-tab:w-full max-tab:flex-wrap max-tab:justify-between tab:gap-7">
                  <div className="flex flex-col gap-1">
                    <span className="text-[13px] text-subtle">{t('program.tuition')}</span>
                    {priceNum ? (
                      <span className="flex items-baseline gap-1.5 whitespace-nowrap">
                        <span className="text-[22px] leading-none font-bold text-ink tabular-nums max-tab:text-[28px]">
                          {priceNum}
                        </span>
                        <span className="text-sm font-semibold text-muted max-tab:text-[13px]">
                          {t('common.pricePerYear')}
                        </span>
                      </span>
                    ) : (
                      <span className="text-lg font-bold text-ink">
                        {p.price || t('common.tbd')}
                      </span>
                    )}
                  </div>
                  {/* Narx raqami bilan bir chiziqda (pastki chetidan tekislanadi) */}
                  <Link
                    href="/qabul#ariza"
                    className="link-more h-[22px] leading-none max-tab:hidden"
                  >
                    {t('home.applyNow')}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                  {/* Telefon: asosiy harakat — to'liq kenglikdagi tugma */}
                  <Link href="/qabul#ariza" className="btn btn-accent w-full tab:hidden">
                    {t('home.applyNow')}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
            <nav
              aria-label={t('program.onPage')}
              // Telefonda yashirin: sahifa qisqa, uchinchi band sig'maydi
              className="mt-7 flex gap-6 overflow-x-auto border-t border-line [scrollbar-width:none] max-tab:hidden tab:gap-8"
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

          <div className="flex flex-col gap-12 pt-12">
            {/* Kompyuter: chapda dastur matni, o'ngda (bo'sh joyda) "Nimalarni o'rganasiz" kartasi */}
            <div className="grid items-start gap-12 lap:grid-cols-[minmax(0,1fr)_380px] lap:gap-16">
              <section id="d-about" className="flex max-w-[760px] scroll-mt-6 flex-col gap-4">
                <h2 className="m-0 text-[28px] font-bold tracking-[-.015em] text-ink">
                  {t('program.about')}
                </h2>
                <RichText
                  data={p.description}
                  className="prose-uz [&_p]:text-left! [&_p]:text-[17px] [&_p+p]:mt-4"
                />
              </section>
              {!!p.skills?.length && (
                <section
                  id="d-learn"
                  className="keep-bg flex scroll-mt-6 flex-col gap-3 rounded-[10px] border border-line bg-paper px-8 pt-7 pb-5 max-tab:px-5 max-tab:pt-5 max-tab:pb-4 lap:sticky lap:top-6"
                >
                  <h2 className="m-0 text-2xl font-bold tracking-[-.015em] text-ink">
                    {t('program.learn')}
                  </h2>
                  <ul className="m-0 list-none border-b border-line p-0">
                    {p.skills.map((s, i) => (
                      <li
                        key={s.id ?? i}
                        className="flex items-start gap-3 border-t border-line py-2.5 text-base leading-snug font-semibold text-ink"
                      >
                        <span className="check-dot mt-px">
                          <CheckIcon />
                        </span>
                        {s.text}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
            <div className="flex max-w-[880px] min-w-0 flex-col gap-12">
              {!!p.careers?.length && (
                <section id="d-careers" className="flex scroll-mt-6 flex-col gap-[18px]">
                  <h2 className="m-0 text-[28px] font-bold tracking-[-.015em] text-ink">
                    {t('program.careers')}
                  </h2>
                  <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
                    {p.careers.map((c, i) => (
                      <li
                        key={c.id ?? i}
                        className="rounded-[10px] bg-tint px-[17px] py-[11px] text-[15px] font-bold"
                      >
                        <span className="text-grad">{c.text}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {years.length > 0 && (
                <section className="flex flex-col gap-2">
                  <h2 className="m-0 text-[28px] font-bold tracking-[-.015em] text-ink">
                    {t('program.curriculum')}
                  </h2>
                  <p className="mt-0 mb-3 text-base text-subtle">{t('program.sampleNote')}</p>
                  <Curriculum years={years} />
                </section>
              )}
            </div>
          </div>
        </div>

        {others.length > 0 && (
          <section id="d-other" className="wrap section scroll-mt-6 max-tab:pt-12">
            <div className="flex flex-col gap-5 border-t border-line pt-12 max-tab:pt-8">
              <div className="flex items-end justify-between gap-6">
                <h2 className="m-0 text-[28px] font-bold tracking-[-.015em] text-ink">
                  {t('program.otherTitle')}
                </h2>
                <Link href="/talim" className="link-more min-h-11 flex-none">
                  {t('program.allPrograms')} <ArrowRight />
                </Link>
              </div>
              <ul
                className="m-0 grid list-none gap-4 p-0 tab:grid-cols-2 lap:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
                style={{ '--n': Math.min(others.length, 4) } as CSSProperties}
              >
                {others.map((x) => {
                  const master = x.level === 'master'
                  return (
                    <li key={x.id}>
                      <Link
                        href={`/talim/${x.slug}`}
                        className="group flex h-full flex-col gap-3.5 rounded-[10px] border border-line bg-paper p-[22px] max-tab:gap-2.5 max-tab:p-4 transition-[border-color,transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-accent/35 hover:shadow-[0_18px_36px_-24px_rgba(10,10,11,.4)] focus-visible:-translate-y-0.5 focus-visible:border-accent/35"
                      >
                        <span className="flex items-center justify-between gap-2.5">
                          <span className="text-[26px] leading-none font-extrabold tracking-[-.02em] text-ink max-tab:text-xl max-tab:font-bold">
                            {x.degree}
                          </span>
                          <span
                            className={`rounded-md px-2.5 py-[5px] text-[13px] font-bold ${master ? 'bg-accent/8' : 'bg-soft text-muted'}`}
                          >
                            <span className={master ? 'text-grad' : ''}>
                              {master ? t('common.master') : t('common.bachelor')}
                            </span>
                          </span>
                        </span>
                        <span className="min-h-[2.7em] text-base leading-[1.35] font-semibold text-muted max-tab:min-h-0 max-tab:text-[15px]">
                          {x.title}
                        </span>
                        <span className="mt-auto flex items-center justify-between gap-2.5 border-t border-line2 pt-3.5 max-tab:pt-2.5">
                          <span className="flex flex-col gap-0.5">
                            <span className="text-sm font-bold text-ink max-tab:text-[15px]">
                              {t('program.yearsValue', { n: x.years })}
                            </span>
                            {x.price && (
                              <span className="text-[13px] text-subtle">
                                {localizePrice(x.price, t('common.pricePerYear'))}
                              </span>
                            )}
                          </span>
                          <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-soft text-ink transition-colors duration-200 ease-out group-hover:bg-grad group-hover:text-white group-focus-visible:bg-grad group-focus-visible:text-white">
                            <ArrowRight width={18} height={18} aria-hidden="true" />
                          </span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>
        )}
      </div>
    </>
  )
}
