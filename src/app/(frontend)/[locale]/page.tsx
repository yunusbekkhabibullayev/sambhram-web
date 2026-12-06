import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NewsRow, ProgramCard } from '@/components/cards'
import { type CarouselImage, ImageCarousel } from '@/components/client/ImageCarousel'
import { HeroSlider } from '@/components/HeroSlider'
import { ApplySection } from '@/components/ApplySection'
import { ArrowRight, ArrowUpRight, ChevronRight } from '@/components/icons'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaAlt, mediaUrl } from '@/lib/cms'
import { toNewsItem, toProgramItem } from '@/lib/mappers'
import { alternates } from '@/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>
}): Promise<Metadata> {
  const { locale } = await params
  return { alternates: alternates(locale, '/') }
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale })

  const [site, about, admission, news, programs, partners, rectors, faq] = await Promise.all([
    getGlobal('site', locale),
    getGlobal('about', locale),
    getGlobal('admission', locale),
    list('news', locale, {
      where: { isNotice: { not_equals: true }, _status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 4,
    }),
    list('programs', locale, { sort: 'order' }),
    list('partners', locale, { where: { showOnHome: { equals: true } }, sort: 'order', limit: 10 }),
    list('leaders', locale, { where: { isRector: { equals: true } }, limit: 1 }),
    list('faq', locale, { sort: 'order', limit: 6 }),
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
  const aboutParagraphs = (about.intro ?? '')
    .split(/\n\s*\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  // "Biz haqimizda" karuseli: universitet rasmlari va hero slayd rasmlari
  const aboutImages: CarouselImage[] = [
    about.image,
    about.missionImage,
    ...(site.heroSlides ?? []).map((x) => x.image),
  ]
    .map((m) => ({ src: mediaUrl(m, 'hero'), alt: mediaAlt(m) }))
    .filter((x): x is CarouselImage => !!x.src)
    .filter((x, i, all) => all.findIndex((y) => y.src === x.src) === i)
  const highlights = [
    { value: t('home.aboutYear'), label: t('home.aboutYearLabel') },
    { value: t('home.aboutPrograms'), label: t('home.aboutProgramsLabel') },
  ]
  const rector = rectors.docs[0]

  const explore = [
    { title: t('home.exploreScience'), text: t('home.exploreScienceText'), href: '/ilm-fan' },
    { title: t('home.exploreIntl'), text: t('home.exploreIntlText'), href: '/xalqaro' },
    { title: t('home.exploreLife'), text: t('home.exploreLifeText'), href: '/talabalar-hayoti' },
  ]

  return (
    <>
      {/* Bo'limlar tartibi misol saytdagidek: hero → qabul → raqamlar → yangiliklar → nega biz →
          hamkorlar → fikrlar (rektor) → savollar → ariza */}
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

      {/* Biz haqimizda: chapda matn, ikki raqam va "Batafsil", o'ngda rasmlar karuseli */}
      {aboutParagraphs.length > 0 && (
        <section className="wrap section grid items-center gap-8 lap:grid-cols-2 lap:gap-12">
          <div className="flex flex-col gap-6">
            <h2 className="h2">{t('home.aboutTitle')}</h2>
            <div className="flex flex-col gap-4">
              {aboutParagraphs.map((x, i) => (
                <p key={i} className="m-0 text-base leading-[1.7] text-body tab:text-lg">
                  {x}
                </p>
              ))}
            </div>
            <div className="flex flex-wrap">
              {highlights.map((h, i) => (
                <div
                  key={i}
                  className={`flex min-w-[200px] flex-col gap-2 py-2 ${i > 0 ? 'border-l border-line pl-8 tab:pl-12' : 'pr-8 tab:pr-12'}`}
                >
                  <span aria-hidden="true" className="h-[3px] w-8 rounded-full bg-accent" />
                  <span className="text-[44px] leading-none font-extrabold tracking-tight text-accent tab:text-[60px]">
                    {h.value}
                  </span>
                  <span className="max-w-[200px] text-[15px] leading-snug text-body tab:text-base">
                    {h.label}
                  </span>
                </div>
              ))}
            </div>
            <Link href="/universitet" className="btn btn-outline self-start">
              {t('common.more')}
            </Link>
          </div>
          <ImageCarousel images={aboutImages} className="aspect-[4/3] lap:aspect-[13/10]" />
        </section>
      )}

      {/* Raqamlar: katta karta + ikkinchi karta, ostida uchta karta.
          Hamma kartada raqam, chiziqcha va izoh tepadan bir xil joyda turadi */}
      {stats.length > 0 && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('home.stats')}</h2>
          <div className="grid grid-cols-2 gap-3 tab:gap-5 lap:grid-cols-6">
            {stats.map((s, i) => {
              const big = i === 0
              const top = i < 2
              // Telefonda to'liq kenglik; planshetda ikki ustun, toq oxirgisi to'liq qator
              const last = i === stats.length - 1 && stats.length % 2 === 1
              const span = big
                ? 'col-span-2 lap:col-span-4'
                : top || last
                  ? 'col-span-2 lap:col-span-2'
                  : 'col-span-2 tab:col-span-1 lap:col-span-2'
              return (
                <div
                  key={s.id}
                  data-reveal
                  className={`flex flex-col gap-3 rounded-3xl p-6 tab:gap-4 tab:p-8 ${span} ${
                    big
                      ? 'bg-[linear-gradient(120deg,#f3f4f7_0%,#eef0f4_55%,color-mix(in_srgb,var(--accent)_9%,#f3f4f7)_100%)] tab:min-h-[250px] tab:pt-12'
                      : top
                        ? 'bg-soft tab:min-h-[250px] tab:pt-12'
                        : 'bg-soft tab:min-h-[200px] tab:pt-10'
                  }`}
                >
                  <div
                    data-countup
                    className={`leading-none font-extrabold tracking-tight text-accent ${big ? 'text-[48px] tab:text-[72px]' : top ? 'text-[40px] tab:text-[72px]' : 'text-[38px] tab:text-[52px]'}`}
                  >
                    {s.value}
                  </div>
                  <span
                    aria-hidden="true"
                    className="block h-[3px] w-14 rounded-full bg-accent tab:w-[70px]"
                  />
                  <div
                    className={`text-[15px] leading-normal text-muted tab:text-base ${big ? 'max-w-[460px]' : ''}`}
                  >
                    {s.label}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Yangiliklar: sarlavha, qisqa izoh va "Barcha yangiliklar" tugmasi;
          chapda asosiy yangilik, o'ngda keyingi uchtasi */}
      {mainNews && (
        <section className="wrap section">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div className="flex max-w-[680px] flex-col gap-3">
              <h2 className="h2">{t('home.newsTitle')}</h2>
              <p className="m-0 text-base leading-[1.6] text-muted tab:text-lg">
                {t('home.newsLead')}
              </p>
            </div>
            <Link href="/yangiliklar" className="btn btn-outline btn-sm gap-2">
              {t('news.allNews')} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="flex flex-wrap gap-6">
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
            {otherNews.length > 0 && (
              <div className="flex flex-[1_1_260px] flex-col gap-4">
                {otherNews.map((n) => (
                  <NewsRow key={n.slug} n={n} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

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

      {/* Ko'p beriladigan savollar */}
      {faq.docs.length > 0 && (
        <section id="faq" className="wrap section scroll-mt-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="h2">{t('admission.faq')}</h2>
            <Link href="/qabul#faq" className="btn btn-outline btn-sm">
              {t('common.all')}
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {faq.docs.map((f) => (
              <details key={f.id} className="group rounded-[20px] card">
                <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-base font-bold tab:text-lg [&::-webkit-details-marker]:hidden">
                  {f.question}
                  <ChevronRight className="flex-none rotate-90 text-accent transition-transform group-open:-rotate-90" />
                </summary>
                <p className="m-0 px-6 pb-5 text-base leading-[1.6] whitespace-pre-line text-body">
                  {f.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      <ApplySection locale={locale} />
    </>
  )
}
