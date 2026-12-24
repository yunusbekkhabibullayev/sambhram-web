import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { DocRow } from '@/components/cards'
import { NewsCategorySelect } from '@/components/client/NewsCategorySelect'

import { PageHero, SmartLink } from '@/components/ui'
import { DOCUMENT_CATEGORIES } from '@/collections/content'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list, mediaUrl } from '@/lib/cms'
import { formatDate } from '@/lib/format'
import { alternates, metaDesc } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<{ bolim?: string }> }
type Cat = (typeof DOCUMENT_CATEGORIES)[number]['value']
const CATS = DOCUMENT_CATEGORIES.map((c) => c.value) as Cat[]

// Bo'lim URL parametriga (?bolim) bog'liq — har so'rovda yaratiladi (aks holda 500 xato)
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, g] = await Promise.all([getTranslations({ locale }), getGlobal('open-data', locale)])
  return {
    alternates: alternates(locale, '/ochiq-malumotlar'),
    title: t.raw('titles.openData').join(''),
    description: metaDesc(g.intro || undefined),
  }
}

export default async function OpenDataPage({ params, searchParams }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const { bolim } = await searchParams
  const cat: Cat = CATS.includes(bolim as Cat) ? (bolim as Cat) : CATS[0]
  const [t, g, docs] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('open-data', locale),
    list('documents', locale, { sort: 'order', limit: 500 }),
  ])
  const counts = Object.fromEntries(
    CATS.map((c) => [c, docs.docs.filter((d) => d.category === c).length]),
  )
  const current = docs.docs.filter((d) => d.category === cat)
  const survey = cmsHref(g.surveyUrl, locale)

  // Telefon uchun: "[Yil] ..." kabi namunalar ko'rsatilmaydi, sonlar ham faqat haqiqiylaridan

  return (
    <>
      {/* opendata-page: telefonda oq fon va yengil qalinlik (globals.css) */}
      <div className="opendata-page">
        <PageHero
          crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.openData') }]}
          parts={t.raw('titles.openData')}
          lead={g.intro}
          flat
        />

        <section className="wrap section flex flex-wrap items-start gap-8 max-tab:gap-6 max-tab:pt-8">
          {/* Telefon: bo'lim bitta tanlash maydonida — hujjatlar birinchi ekranda ko'rinadi */}
          <div className="w-full tab:hidden">
            <NewsCategorySelect
              label={t('openData.sections')}
              value={
                CATS.indexOf(cat) === 0 ? '/ochiq-malumotlar' : `/ochiq-malumotlar?bolim=${cat}`
              }
              options={CATS.map((c, i) => ({
                value: i === 0 ? '/ochiq-malumotlar' : `/ochiq-malumotlar?bolim=${c}`,
                label: `${t(`openData.categories.${c}`)} (${counts[c]})`,
              }))}
            />
          </div>
          <nav
            data-reveal
            aria-label={t('openData.sections')}
            className="flex flex-[1_1_260px] flex-col gap-1 max-tab:hidden tab:max-mid:grid tab:max-mid:basis-full tab:max-mid:grid-cols-3 tab:max-mid:gap-2 lap:sticky lap:top-6 lap:max-w-[300px]"
          >
            <h2 className="m-0 mb-3 text-sm font-bold tracking-[.06em] text-muted uppercase tab:max-mid:col-span-3 tab:max-mid:mb-1">
              {t('openData.sections')}
            </h2>
            {CATS.map((c) => (
              <Link
                key={c}
                href={c === CATS[0] ? '/ochiq-malumotlar' : `/ochiq-malumotlar?bolim=${c}`}
                scroll={false}
                aria-current={c === cat ? 'page' : undefined}
                className={`flex min-h-11 items-center justify-between gap-3 rounded-[10px] px-4 py-3 text-[15px] font-semibold ${c === cat ? 'bg-grad text-white' : 'hover:bg-soft tab:max-mid:bg-soft'}`}
              >
                {t(`openData.categories.${c}`)}
                <span className={`text-[13px] ${c === cat ? 'text-white/80' : 'text-subtle'}`}>
                  {counts[c]}
                </span>
              </Link>
            ))}
          </nav>
          <div className="min-w-0 flex-[3_1_480px]">
            <h2 className="h2s mb-2 max-tab:text-[28px]">{t(`openData.categories.${cat}`)}</h2>
            {current.length === 0 ? (
              <p className="m-0 rounded-[10px] bg-soft p-8 text-lg text-muted lap:text-xl">
                {t('openData.empty')}
              </p>
            ) : (
              current.map((d) => (
                <DocRow
                  key={d.id}
                  title={d.title}
                  meta={
                    d.publishedAt
                      ? // "PDF" faqat yuklangan faylda; tashqi havola (lex.uz va h.k.) uchun yozilmaydi
                        t(mediaUrl(d.file) ? 'openData.uploaded' : 'openData.published', {
                          date: formatDate(d.publishedAt, locale),
                        })
                      : undefined
                  }
                  href={mediaUrl(d.file) || d.url}
                  action={mediaUrl(d.file) ? t('openData.download') : t('openData.view')}
                  pending={t('about.dDocPending')}
                />
              ))
            )}
          </div>
        </section>

        {survey && (
          <section className="wrap pb-16 tab:pb-24">
            <div className="box flex flex-wrap items-center justify-between gap-6 rounded-[10px] bg-soft">
              <div className="flex-[1_1_320px]">
                <h2 className="m-0 text-2xl font-extrabold">{t('openData.rateTitle')}</h2>
                <p className="m-0 mt-2 text-lg text-muted lap:text-xl">{t('openData.rateText')}</p>
              </div>
              <SmartLink href={survey} className="btn btn-accent">
                {t('openData.survey')}
              </SmartLink>
            </div>
          </section>
        )}
      </div>
    </>
  )
}
