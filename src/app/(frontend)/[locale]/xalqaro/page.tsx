import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ApplySection } from '@/components/ApplySection'
import { NewsCard } from '@/components/cards'
import { MobileInternational } from '@/components/MobileInternational'
import { NumbersBlock, RED_GRADIENT } from '@/components/NumbersBlock'
import { ArrowRight, ArrowUpRight, DocIcon, MailIcon, PhoneIcon, PinIcon } from '@/components/icons'
import { CmsImage, PageHero, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list, mediaUrl } from '@/lib/cms'
import { filled, mailHref, telHref } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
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

/** "Qozon (Volgabo'yi) federal universiteti" → "QF": logotip bo'lmasa monogramma */
const monogram = (name: string) =>
  name
    .replace(/[^\p{L}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || name.slice(0, 2).toUpperCase()

/**
 * Xalqaro aloqalar: sarlavha → qizil "raqamlarda" bloki → hamkor universitetlar →
 * dasturlar → xalqaro yangiliklar → xorijiy fuqarolar va bo'lim kontaktlari → ariza.
 */
export default async function InternationalPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, g, site, partners, news] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('international', locale),
    getGlobal('site', locale),
    list('partners', locale, { sort: 'order' }),
    list('news', locale, {
      where: { and: [{ _status: { equals: 'published' } }, { category: { equals: 'xalqaro' } }] },
      sort: '-publishedAt',
      limit: 3,
    }),
  ])
  const english = cmsHref(g.englishUrl, locale)
  const office = g.office
  const stats = g.stats ?? []
  const programs = g.programs ?? []

  return (
    <>
      {/* Telefon (≤720px): alohida ko'rinish; namunaviy "[...]" ma'lumotlar ko'rsatilmaydi */}
      <MobileInternational
        t={t}
        intro={g.intro}
        phone={site.phone}
        stats={stats}
        partners={partners.docs.map((p) => ({
          id: p.id,
          name: p.name,
          mono: monogram(p.name),
          country: p.country,
          kind: p.kind,
          url: p.url,
          isPdf: !!p.url && /\.pdf($|\?)/i.test(p.url),
          logo: p.logo,
        }))}
        programs={programs.map((p) => ({ id: p.id, title: p.title, text: p.text, image: p.image }))}
        news={news.docs.map((n) => toNewsItem(n, locale, t))}
        foreignNote={g.foreignNote}
        english={english}
        office={{
          head: filled(office?.head),
          phone: filled(office?.phone),
          email: filled(office?.email),
          room: filled(office?.room),
        }}
      />
      <div className="max-tab:hidden">
        <PageHero
          crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.international') }]}
          parts={t.raw('titles.international')}
          lead={g.intro}
        />

        <NumbersBlock
          title={t('international.inNumbers')}
          stats={stats}
          eyebrow={t('home.statsEyebrow')}
          lead={t('international.numbersLead')}
        />

        {partners.docs.length > 0 && (
          <section className="wrap section">
            <h2 className="h2 mb-6">{t('international.partners')}</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-4">
              {partners.docs.map((p) => {
                const isPdf = !!p.url && /\.pdf($|\?)/i.test(p.url)
                const inner = (
                  <>
                    {mediaUrl(p.logo) ? (
                      <CmsImage
                        media={p.logo}
                        size="thumb"
                        className="row-span-4 h-14 w-14 self-start tab:row-auto tab:w-28 [&_img]:object-contain"
                        sizes="120px"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="row-span-4 flex size-14 items-center justify-center self-start rounded-2xl bg-accent/10 text-lg font-extrabold text-accent transition-colors group-hover:bg-accent group-hover:text-white"
                      >
                        {monogram(p.name)}
                      </span>
                    )}
                    <h3 className="col-start-2 m-0 text-lg leading-snug font-bold tab:mt-2 lap:text-xl">
                      {p.name}
                    </h3>
                    {p.country && (
                      <span className="col-start-2 flex items-center gap-1.5 text-base font-medium text-muted">
                        <PinIcon size={16} className="flex-none text-accent" />
                        {p.country}
                      </span>
                    )}
                    {p.kind && <span className="col-start-2 text-base text-body">{p.kind}</span>}
                    {p.url && (
                      <span className="col-start-2 mt-auto flex items-center gap-1.5 pt-1.5 text-[15px] font-bold text-accent tab:pt-3">
                        {isPdf ? <DocIcon size={16} /> : null}
                        {isPdf ? t('international.mou') : t('international.website')}
                        <ArrowUpRight
                          size={15}
                          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    )}
                  </>
                )
                const cls =
                  'group grid grid-cols-[56px_minmax(0,1fr)] content-start gap-x-4 gap-y-1 rounded-3xl border border-line bg-white p-5 tab:flex tab:flex-col tab:gap-1.5 tab:p-6 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[0_18px_40px_-24px_rgba(179,19,43,.45)] motion-reduce:transition-none'
                return p.url ? (
                  <SmartLink key={p.id} href={p.url} data-reveal className={cls}>
                    {inner}
                  </SmartLink>
                ) : (
                  <div key={p.id} data-reveal className={cls}>
                    {inner}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {programs.length > 0 && (
          <section className="wrap section">
            <h2 className="h2 mb-6">{t('international.programs')}</h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-5">
              {programs.map((p, i) => (
                <div
                  key={p.id ?? i}
                  data-reveal
                  className="group flex flex-col gap-3 rounded-3xl bg-soft p-6 tab:p-7"
                >
                  {mediaUrl(p.image) ? (
                    <CmsImage
                      media={p.image}
                      label={p.title}
                      className="mb-2 aspect-[16/10] rounded-[20px]"
                      sizes="(max-width: 720px) 100vw, 33vw"
                      zoom
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="text-[40px] leading-none font-extrabold text-accent/20 tab:text-[48px]"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  )}
                  <h3 className="m-0 text-xl font-bold">{p.title}</h3>
                  {p.text && (
                    <p className="m-0 flex-1 text-lg leading-[1.6] text-body lap:text-xl">
                      {p.text}
                    </p>
                  )}
                  <a
                    href="#bolim"
                    className="inline-flex min-h-11 items-center self-start text-base font-bold text-accent"
                  >
                    {t('international.contactOffice')}
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {news.docs.length > 0 && (
          <section className="wrap section">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="flex max-w-[720px] flex-col gap-2.5">
                <h2 className="h2">{t('international.newsTitle')}</h2>
                <p className="m-0 text-lg leading-[1.6] text-muted lap:text-xl">
                  {t('international.newsLead')}
                </p>
              </div>
              <Link href="/yangiliklar?turkum=xalqaro" className="btn btn-line">
                {t('international.allNews')} <ArrowRight size={18} />
              </Link>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-x-6 gap-y-3 tab:gap-y-10">
              {news.docs.map((n) => (
                <NewsCard key={n.id} n={toNewsItem(n, locale, t)} />
              ))}
            </div>
          </section>
        )}

        <section className="wrap section grid gap-6 lap:grid-cols-[3fr_2fr]">
          <div
            data-reveal
            className={`flex flex-col gap-4 rounded-3xl p-7 text-white tab:p-10 ${RED_GRADIENT}`}
          >
            <span className="text-[13px] font-bold tracking-[.08em] text-white/80">
              {t('international.foreign')}
            </span>
            <h2 className="m-0 text-[28px] font-extrabold tab:text-[32px]">
              {t('international.studyAt')}
            </h2>
            {g.foreignNote && (
              <p className="m-0 text-lg leading-[1.65] text-white/90 lap:text-xl">
                {g.foreignNote}
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-3">
              <Link href="/qabul" className="btn btn-white">
                {t('international.admissionRules')}
              </Link>
              {english && (
                <SmartLink href={english} className="btn btn-glass">
                  {t('international.english')}
                </SmartLink>
              )}
            </div>
          </div>
          <div
            id="bolim"
            data-reveal
            className="flex scroll-mt-6 flex-col gap-4 rounded-3xl bg-soft p-7 tab:p-10"
          >
            <h2 className="m-0 text-2xl font-extrabold">{t('international.office')}</h2>
            {office?.head && (
              <p className="m-0 text-lg lap:text-xl">
                <span className="font-bold">{t('international.head')}</span> {office.head}
              </p>
            )}
            {office?.phone && (
              <a
                href={telHref(office.phone)}
                className="flex items-center gap-3 self-start text-lg font-semibold transition-colors hover:text-accent lap:text-xl"
              >
                <span className="flex size-10 flex-none items-center justify-center rounded-full bg-accent text-white">
                  <PhoneIcon size={18} />
                </span>
                {office.phone}
              </a>
            )}
            {office?.email && (
              <a
                href={mailHref(office.email)}
                className="flex items-center gap-3 self-start text-lg font-semibold break-all transition-colors hover:text-accent lap:text-xl"
              >
                <span className="flex size-10 flex-none items-center justify-center rounded-full bg-accent text-white">
                  <MailIcon size={18} />
                </span>
                {office.email}
              </a>
            )}
            {office?.room && <p className="m-0 text-lg text-muted">{office.room}</p>}
          </div>
        </section>

        <ApplySection locale={locale} />
      </div>
    </>
  )
}
