import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NewsRow } from '@/components/cards'
import { type CarouselImage, ImageCarousel } from '@/components/client/ImageCarousel'
import { type LinkItem, LinksCarousel } from '@/components/client/LinksCarousel'
import { Typewriter } from '@/components/client/Typewriter'
import { HeroSlider } from '@/components/HeroSlider'
import { ApplySection } from '@/components/ApplySection'
import { ArrowRight, ChevronRight } from '@/components/icons'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaAlt, mediaUrl } from '@/lib/cms'
import { toNewsItem } from '@/lib/mappers'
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
  const usefulLinks: LinkItem[] = (site.usefulLinks ?? [])
    .filter((l) => l.url)
    .map((l) => ({ label: l.label, url: l.url!, logo: mediaUrl(l.logo) || undefined }))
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
  // Iqtibosning birinchi gapi sarlavha (harfma-harf yoziladi), qolgani ostidagi izoh
  const quote = (site.rectorQuote ?? '').trim()
  const cut = quote.search(/[.!?](\s|$)/)
  const quoteHead = cut > 0 ? quote.slice(0, cut + 1) : quote
  const quoteRest = cut > 0 ? quote.slice(cut + 1).trim() : ''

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

      {/* Ta'lim yo'nalishlari (misoldagi "Ta'lim dasturi" kabi): chapda sarlavha, o'ngda izoh;
          kulrang kartalar, ustiga kelganda yo'nalish rasmi ochiladi va matn oqaradi */}
      <section id="dasturlar" className="wrap section">
        <div className="mb-8 grid items-start gap-4 lap:mb-12 lap:grid-cols-2 lap:gap-12">
          <h2 className="h2">{t('home.programsTitle')}</h2>
          <p className="m-0 text-base leading-[1.45] font-medium text-ink tab:text-lg">
            <b className="font-bold">{t('home.programsLeadStrong')}</b> {t('home.programsLead')}
          </p>
        </div>
        <div className="grid gap-4 tab:grid-cols-2 lap:grid-cols-5 lap:gap-5">
          {programs.docs.map((p) => (
            <div key={p.id} data-reveal className="h-full">
              <Link
                href={`/talim/${p.slug}`}
                className="group relative isolate flex h-full min-h-[200px] flex-col justify-between overflow-hidden rounded-3xl bg-soft px-5 pt-[62px] pb-6 text-ink transition-[transform,box-shadow,color] duration-300 lap:min-h-[308px] lap:px-6 [@media(hover:hover)]:hover:-translate-y-1.5 [@media(hover:hover)]:hover:shadow-[0_24px_48px_-24px_rgb(10_10_11/0.45)] focus-visible:text-white hover:text-white motion-reduce:transform-none"
              >
                {mediaUrl(p.cover) && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-400 group-hover:opacity-100 group-focus-visible:opacity-100 after:absolute after:inset-0 after:bg-[linear-gradient(rgba(10,10,11,.25),rgba(10,10,11,.45)_45%,rgba(10,10,11,.72))]"
                  >
                    <CmsImage
                      media={p.cover}
                      className="absolute inset-0 transition-transform duration-[1400ms] ease-[cubic-bezier(.22,.61,.36,1)] [@media(hover:hover)]:group-hover:scale-110"
                      sizes="(max-width: 1100px) 50vw, 260px"
                    />
                  </span>
                )}
                {!mediaUrl(p.cover) && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-accent opacity-0 transition-opacity duration-400 group-hover:opacity-100"
                  />
                )}
                <span className="absolute top-5 left-5 rounded-full border border-line bg-white/70 px-3 py-1 text-xs font-bold tracking-[.04em] text-accent transition-colors group-hover:border-white group-hover:bg-white/15 group-hover:text-white lap:top-6 lap:left-6">
                  {p.degree}
                </span>
                <h3 className="m-0 text-lg leading-[1.3] font-bold transition-transform duration-500 lap:text-[22px] [@media(hover:hover)]:group-hover:-translate-y-1">
                  {p.title}
                </h3>
                <div className="mt-6 flex flex-col text-[22px] leading-[1.3] font-bold text-subtle transition-[transform,color] duration-500 group-hover:text-white [@media(hover:hover)]:group-hover:-translate-y-1.5">
                  <b className="mb-3 bg-[linear-gradient(281deg,#8d0b20_11.88%,#e11d3d_84.86%)] bg-clip-text text-[54px] leading-none font-black text-transparent group-hover:bg-none group-hover:text-white lap:mb-4 lap:text-[70px]">
                    {p.years}
                  </b>
                  <span>
                    {t('common.years')} ·{' '}
                    {p.level === 'master' ? t('common.master') : t('common.bachelor')}
                  </span>
                </div>
              </Link>
            </div>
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
        {usefulLinks.length > 0 && (
          <LinksCarousel title={t('home.usefulLinks')} items={usefulLinks} className="mt-14" />
        )}
      </section>
      {/* Rektor murojaati (misoldagi "asoschi so'zi" kabi): qora qo'shtirnoq, qizil gradientli
          iqtibos harfma-harf yoziladi, ostida davomi, muallif va o'ngda katta portret */}
      {(site.rectorQuote || rector) && (
        <section className="wrap section">
          <div className="grid items-stretch gap-8 lap:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lap:gap-12">
            <div data-reveal className="flex flex-col justify-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 77 60"
                className="mb-6 h-[30px] w-[38px] text-ink tab:h-[60px] tab:w-[77px]"
                fill="currentColor"
              >
                <path d="M0 60V36.5C0 17.6 9.4 5.4 28.2 0l3.6 7.2C21.4 11.2 16.3 18 15.6 27.6H32V60H0Zm45 0V36.5C45 17.6 54.4 5.4 73.2 0l3.6 7.2C66.4 11.2 61.3 18 60.6 27.6H77V60H45Z" />
              </svg>
              {quoteHead && (
                <blockquote className="m-0 mb-5 text-[22px] leading-[1.28] font-semibold tracking-[-0.01em] tab:text-[26px] lap:text-[32px]">
                  <Typewriter
                    text={quoteHead}
                    typedClassName="bg-[linear-gradient(90deg,#e11d3d_0.07%,#7e1022_78.51%)] bg-clip-text text-transparent"
                  />
                </blockquote>
              )}
              {quoteRest && (
                <p className="m-0 mb-8 text-base leading-[1.5] font-medium text-body tab:text-lg">
                  {quoteRest}
                </p>
              )}
              {rector && (
                <div className="border-l-[3px] border-accent pl-4">
                  <div className="text-xl leading-[1.2] font-bold text-ink">{rector.name}</div>
                  <div className="mt-1 text-base font-medium text-ink">{t('home.rectorRole')}</div>
                </div>
              )}
            </div>
            <div data-reveal className="mx-auto w-full max-w-[400px] lap:max-w-none">
              <CmsImage
                media={rector?.photo}
                dark
                label={rector?.name ?? ''}
                className="aspect-[4/5] rounded-[28px] bg-[#2a211c] lap:aspect-auto lap:h-full lap:min-h-[480px]"
                sizes="(max-width: 1100px) 400px, 560px"
              />
            </div>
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
