import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NewsRow, ProgramCard } from '@/components/cards'
import { HeroSlider } from '@/components/HeroSlider'
import { ArrowRight, ArrowUpRight, GridPlusIcon } from '@/components/icons'
import { CmsImage, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list, mediaAlt, mediaUrl } from '@/lib/cms'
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

      {/* Interaktiv xizmatlar */}
      {!!site.services?.length && (
        <section className="wrap section">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 className="h2s">{t('home.services')}</h2>
            <p className="m-0 max-w-[520px] text-[15px] text-muted">{t('home.servicesLead')}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 tab:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] tab:gap-4">
            {site.services.map((s) => {
              const href = cmsHref(s.url, locale)
              const body = (
                <>
                  <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-white text-accent">
                    <GridPlusIcon size={20} />
                  </span>
                  <span>
                    <span className="block text-[15px] font-bold">{s.title}</span>
                    {s.description && (
                      <span className="mt-0.5 block text-xs text-subtle">{s.description}</span>
                    )}
                  </span>
                </>
              )
              const cls =
                'flex min-h-[76px] flex-col items-start gap-3.5 rounded-[20px] bg-soft p-[18px] tab:flex-row tab:items-center tab:p-[22px]'
              return href ? (
                <SmartLink key={s.id} href={href} className={cls}>
                  {body}
                </SmartLink>
              ) : (
                <div key={s.id} className={cls}>
                  {body}
                </div>
              )
            })}
          </div>
        </section>
      )}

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

      {/* Raqamlar */}
      {stats.length > 0 && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('home.stats')}</h2>
          <div className="grid grid-cols-2 gap-3 tab:grid-cols-[repeat(auto-fit,minmax(260px,1fr))] tab:gap-4">
            {stats.map((s, i) =>
              i === 0 ? (
                <div
                  key={s.id}
                  className="col-span-2 flex flex-col justify-between gap-4 rounded-3xl bg-soft p-[18px] tab:min-h-[220px] tab:p-8"
                >
                  <div className="text-[44px] leading-none font-extrabold text-accent tab:text-[64px]">
                    {s.value}
                  </div>
                  <div className="max-w-[360px] text-base text-muted">{s.label}</div>
                </div>
              ) : i === 1 ? (
                <div
                  key={s.id}
                  className="phd flex flex-col justify-end rounded-3xl p-[18px] text-white tab:min-h-[220px] tab:p-8"
                >
                  <div className="text-[30px] font-extrabold tab:text-[44px]">{s.value}</div>
                  <div className="text-[15px]">{s.label}</div>
                </div>
              ) : (
                <div
                  key={s.id}
                  className="flex flex-col justify-end rounded-3xl bg-soft p-[18px] tab:min-h-[160px] tab:p-8"
                >
                  <div className="text-[30px] font-extrabold text-accent tab:text-[44px]">
                    {s.value}
                  </div>
                  <div className="text-[15px] text-muted">{s.label}</div>
                </div>
              ),
            )}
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
              className="flex flex-[2_1_400px] flex-col gap-4"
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
              <div className="text-[22px] leading-[1.3] font-bold tab:text-2xl">
                {mainNews.title}
              </div>
            </Link>
          )}
          <div className="flex flex-[1_1_260px] flex-col gap-4">
            {otherNews.map((n) => (
              <NewsRow key={n.slug} n={n} />
            ))}
            {notices.docs.length > 0 && (
              <div className="flex flex-col gap-3 rounded-[20px] bg-soft p-5">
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
              className="phd flex min-h-[220px] flex-col justify-end gap-2 rounded-3xl p-7 text-white tab:min-h-[300px]"
            >
              <span className="text-2xl font-bold">{e.title}</span>
              <span className="text-[15px] leading-normal text-white/85">{e.text}</span>
              <span className="mt-2 flex items-center gap-1.5 text-sm font-bold">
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
