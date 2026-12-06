import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Image from 'next/image'

import { NewsRow, ProgramCard } from '@/components/cards'
import { HeroSlider } from '@/components/HeroSlider'
import { ArrowRight, ArrowUpRight, GradCapIcon } from '@/components/icons'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaAlt, mediaUrl } from '@/lib/cms'
import { toNewsItem, toProgramItem } from '@/lib/mappers'
import { alternates } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  return { alternates: alternates(locale, '/') }
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale })

  const [site, admission, news, notices, programs, partners, rectors] = await Promise.all([
    getGlobal('site', locale),
    getGlobal('admission', locale),
    list('news', locale, {
      where: { isNotice: { not_equals: true }, _status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 4,
    }),
    list('news', locale, {
      where: { isNotice: { equals: true }, _status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 2,
    }),
    list('programs', locale, { sort: 'order' }),
    list('partners', locale, { where: { showOnHome: { equals: true } }, sort: 'order', limit: 10 }),
    list('leaders', locale, { where: { isRector: { equals: true } }, limit: 1 }),
  ])

  const slides = (site.heroSlides ?? []).map((s) => ({
    tag: s.tag,
    a: s.titleA,
    b: s.titleB,
    c: s.titleC,
    text: s.text,
    image: mediaUrl(s.image, 'hero'),
    alt: mediaAlt(s.image),
  }))
  const [mainNews, ...otherNews] = news.docs.map((n) => toNewsItem(n, locale, t))
  const stats = site.stats ?? []
  const rector = rectors.docs[0]
  // Raqamlar bo'limidagi rasmli karta uchun: slayderning oxirgi rasmi (talabalar)
  const statsPhoto = slides.at(-1)?.image ?? null

  const explore = [
    { title: t('home.exploreScience'), text: t('home.exploreScienceText'), href: '/ilm-fan' },
    { title: t('home.exploreIntl'), text: t('home.exploreIntlText'), href: '/xalqaro' },
    { title: t('home.exploreLife'), text: t('home.exploreLifeText'), href: '/talabalar-hayoti' },
  ]

  return (
    <>
      <section className="wrap pt-6">
        <HeroSlider slides={slides} />
      </section>

      {/* Qabul banneri */}
      {admission.isOpen && (
        <section className="wrap section">
          <div className="box flex flex-wrap items-center justify-between gap-7 rounded-[28px] bg-accent text-white">
            <div className="flex flex-[1_1_340px] flex-col gap-3.5">
              <span className="self-start rounded-full bg-sun px-3 py-1.5 text-xs font-bold text-sun-ink">
                {t('home.admissionOpen')}
              </span>
              <h2 className="h2 font-extrabold">{admission.title}</h2>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
                <span>{t('home.admissionPoint1')}</span>
                <span>{t('home.admissionPoint2')}</span>
                <span>{t('home.admissionPoint3')}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/qabul#ariza" className="btn btn-white">
                {t('home.applyNow')}
              </Link>
              {site.applicationStatusUrl && (
                <a
                  href={site.applicationStatusUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-glass"
                >
                  {t('home.checkStatus')}
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Raqamlar: katta karta + rasmli karta, ostida uchta karta */}
      {stats.length > 0 && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('home.stats')}</h2>
          <div className="grid grid-cols-2 gap-3 tab:gap-5 lap:grid-cols-6">
            {stats.map((s, i) => {
              const bar = <span aria-hidden="true" className={`block h-[3px] w-14 rounded-full tab:w-[70px] ${i === 1 ? 'bg-white' : 'bg-accent'}`} />
              if (i === 0)
                return (
                  <div
                    key={s.id}
                    data-reveal
                    className="relative col-span-2 flex min-h-[240px] flex-col justify-end gap-4 overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#f3f4f7_0%,#eef0f4_55%,color-mix(in_srgb,var(--accent)_9%,#f3f4f7)_100%)] p-6 tab:min-h-[320px] tab:gap-5 tab:p-10 lap:col-span-4"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-6 right-6 flex size-16 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_25%,color-mix(in_srgb,var(--accent)_80%,#ff5a72),var(--accent)_70%)] text-white shadow-[0_18px_36px_-14px_var(--accent)] tab:top-10 tab:right-10 tab:size-[120px]"
                    >
                      <GradCapIcon size={44} strokeWidth={1.8} className="size-8 tab:size-11" />
                    </span>
                    <div data-countup className="text-[56px] leading-none font-extrabold tracking-tight text-accent tab:text-[96px]">
                      {s.value}
                    </div>
                    {bar}
                    <div className="max-w-[420px] text-base leading-normal text-muted tab:text-lg">{s.label}</div>
                  </div>
                )
              if (i === 1)
                return (
                  <div
                    key={s.id}
                    data-reveal
                    className="phd group relative col-span-2 flex min-h-[240px] flex-col justify-end gap-4 overflow-hidden rounded-3xl p-6 text-white tab:min-h-[320px] tab:gap-5 tab:p-10"
                  >
                    {statsPhoto && (
                      <Image
                        src={statsPhoto}
                        alt=""
                        fill
                        sizes="(max-width: 1100px) 100vw, 420px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.05)_0%,color-mix(in_srgb,var(--accent)_55%,transparent)_55%,color-mix(in_srgb,var(--accent)_92%,#000)_100%)]"
                    />
                    <div data-countup className="relative text-[56px] leading-none font-extrabold tracking-tight tab:text-[72px]">
                      {s.value}
                    </div>
                    <span className="relative">{bar}</span>
                    <div className="relative text-base font-medium tab:text-lg">{s.label}</div>
                  </div>
                )
              const last = i === stats.length - 1 && stats.length % 2 === 1
              return (
                <div
                  key={s.id}
                  data-reveal
                  className={`flex min-h-[170px] flex-col justify-end gap-3.5 rounded-3xl bg-soft p-5 tab:min-h-[230px] tab:gap-5 tab:p-10 lap:col-span-2 ${last ? 'col-span-2' : ''}`}
                >
                  <div data-countup className="text-[40px] leading-none font-extrabold tracking-tight text-accent tab:text-[64px]">
                    {s.value}
                  </div>
                  {bar}
                  <div className="text-[15px] leading-normal text-muted tab:text-lg">{s.label}</div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Yangiliklar va e'lonlar */}
      <section className="wrap section">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="h2">{t('home.newsTitle')}</h2>
          <Link href="/yangiliklar" className="btn btn-outline btn-sm">
            {t('common.all')}
          </Link>
        </div>
        <div className="flex flex-wrap gap-6">
          {mainNews && (
            <Link
              href={`/yangiliklar/${mainNews.slug}`}
              data-reveal
              className="group flex flex-[2_1_400px] flex-col gap-4"
            >
              <CmsImage
                media={mainNews.cover}
                size="hero"
                label={t('common.photo')}
                className="aspect-video rounded-3xl"
                sizes="(max-width: 1100px) 100vw, 60vw"
              />
              <div className="text-[13px] font-bold text-accent">
                {mainNews.date} · {mainNews.categoryLabel}
              </div>
              <div className="text-[22px] leading-[1.3] font-bold transition-colors group-hover:text-accent tab:text-2xl">
                {mainNews.title}
              </div>
            </Link>
          )}
          <div className="flex flex-[1_1_260px] flex-col gap-4">
            {otherNews.map((n) => (
              <NewsRow key={n.slug} n={n} />
            ))}
            {notices.docs.length > 0 && (
              <div className="flex flex-col gap-3 rounded-[20px] card p-5">
                <div className="text-base font-extrabold">{t('home.notices')}</div>
                {notices.docs.map((n) => (
                  <Link
                    key={n.id}
                    href={`/yangiliklar/${n.slug}`}
                    className="flex min-h-11 items-center border-t border-line pt-3 text-sm leading-[1.4] font-semibold"
                  >
                    {n.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Ta'lim yo'nalishlari */}
      <section id="dasturlar" className="wrap section">
        <h2 className="h2 mb-2.5">{t('home.programsTitle')}</h2>
        <p className="mt-0 mb-6 max-w-[720px] text-base text-muted">{t('home.programsLead')}</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
          {programs.docs.map((p) => (
            <ProgramCard
              key={p.id}
              p={toProgramItem(p, t)}
              yearsLabel={t('common.years')}
              moreLabel={t('common.more')}
            />
          ))}
        </div>
      </section>

      {/* Universitetda hayot */}
      <section className="wrap section">
        <h2 className="h2 mb-6">{t('home.lifeTitle')}</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4">
          {explore.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              data-reveal
              className="phd group flex min-h-[220px] flex-col justify-end gap-2 rounded-3xl p-7 text-white transition-transform duration-300 hover:-translate-y-1 motion-reduce:transform-none tab:min-h-[300px]"
            >
              <span className="text-2xl font-bold">{e.title}</span>
              <span className="text-[15px] leading-normal text-white/85">{e.text}</span>
              <span className="mt-2 flex items-center gap-1.5 text-sm font-bold [&>svg]:transition-transform group-hover:[&>svg]:translate-x-1">
                {t('common.more')} <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Rektor murojaati */}
      {(site.rectorQuote || rector) && (
        <section className="wrap section">
          <div className="flex flex-wrap items-center gap-10">
            <div className="flex flex-[1_1_340px] flex-col gap-5">
              <div
                className="text-[96px] leading-[.6] font-extrabold text-accent"
                aria-hidden="true"
              >
                “
              </div>
              {site.rectorQuote && (
                <p className="m-0 text-xl leading-[1.55] font-medium tab:text-[22px]">
                  {site.rectorQuote}
                </p>
              )}
              <div className="border-l-[3px] border-accent pl-3.5">
                <div className="text-[17px] font-bold">{rector?.name}</div>
                <div className="text-sm text-muted">{t('home.rectorRole')}</div>
              </div>
              <Link href="/universitet#rahbariyat" className="btn btn-outline btn-sm self-start">
                {t('home.meetLeadership')}
              </Link>
            </div>
            <CmsImage
              media={rector?.photo}
              dark
              label={rector?.name ?? ''}
              className="min-h-[300px] flex-[1_1_280px] rounded-[28px] tab:min-h-[400px]"
            />
          </div>
        </section>
      )}

      {/* Hamkorlar va foydali havolalar */}
      <section className="wrap section">
        {partners.docs.length > 0 && (
          <>
            <h2 className="h2 mb-6">{t('home.partners')}</h2>
            <div className="grid grid-cols-2 gap-3 tab:grid-cols-[repeat(auto-fit,minmax(180px,1fr))] tab:gap-4">
              {partners.docs.map((p) => (
                <div
                  key={p.id}
                  data-reveal
                  className="relative flex h-[110px] items-center justify-center overflow-hidden rounded-[20px] ph px-3 text-center text-[13px] font-semibold text-subtle"
                >
                  {mediaUrl(p.logo) ? (
                    <CmsImage media={p.logo} className="absolute inset-4" sizes="200px" />
                  ) : (
                    p.name
                  )}
                </div>
              ))}
            </div>
          </>
        )}
        {!!site.usefulLinks?.length && (
          <>
            <h3 className="mt-12 mb-4 text-[22px] font-bold">{t('home.usefulLinks')}</h3>
            <div className="flex flex-wrap gap-2.5">
              {site.usefulLinks.map((l) =>
                l.url ? (
                  <a
                    key={l.id}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center gap-2 rounded-full border border-line px-[18px] text-sm font-semibold"
                  >
                    {l.label} <ArrowUpRight size={14} />
                  </a>
                ) : null,
              )}
            </div>
          </>
        )}
      </section>
    </>
  )
}
