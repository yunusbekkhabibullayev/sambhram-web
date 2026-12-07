import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NewsRow } from '@/components/cards'
import { type CarouselImage, ImageCarousel } from '@/components/client/ImageCarousel'
import { type LinkItem, LinksCarousel } from '@/components/client/LinksCarousel'
import { FaqAccordion } from '@/components/client/FaqAccordion'
import { ProgramsTabs } from '@/components/client/ProgramsTabs'
import { PartnersMarquee } from '@/components/client/PartnersMarquee'
import { Typewriter } from '@/components/client/Typewriter'
import { HeroSlider } from '@/components/HeroSlider'
import { ApplySection } from '@/components/ApplySection'
import {
  ArrowRight,
  CalendarIcon,
  CapIcon,
  PhoneIcon,
  UserIcon,
  WalletIcon,
} from '@/components/icons'
import { NEWS_CATEGORIES } from '@/collections/content'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaAlt, mediaUrl } from '@/lib/cms'
import { telHref } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
import { alternates } from '@/lib/seo'

/** Telefonda bo'lim sarlavhalari ixchamroq (ilovadagidek) */
const h2m = 'max-tab:text-[22px] max-tab:font-extrabold max-tab:tracking-[-0.02em]'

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
  // Telefondagi tezkor havolalar: faqat manzili bor bandlar ko'rsatiladi
  const quickLinks = [
    { label: t('nav.admissionShort'), href: '/qabul', Icon: CapIcon, external: false },
    { label: t('footer.tuition'), href: '/talim#narxlar', Icon: WalletIcon, external: false },
    { label: t('footer.schedule'), href: site.scheduleUrl, Icon: CalendarIcon, external: true },
    { label: 'HEMIS', href: site.hemisUrl, Icon: UserIcon, external: true },
  ].filter((q): q is typeof q & { href: string } => !!q.href)

  return (
    // Bo'limlar tartibi misol saytdagidek: hero → qabul → biz haqimizda → raqamlar → rektor → yo'nalishlar →
    // yangiliklar → hamkorlar → savollar → ariza → foydali havolalar.
    // Telefonda (≤720px) ilovadek ko'rinish: kulrang fon, oq kartalar, tezkor havolalar; tartib order bilan:
    // hero → tezkor havolalar → qabul → raqamlar → yo'nalishlar → yangiliklar → rektor → savollar → aloqa →
    // hamkorlar → ariza → foydali havolalar ("Biz haqimizda" telefonda ko'rsatilmaydi)
    <div className="flex flex-col max-tab:bg-[#f4f4f6] max-tab:pb-10">
      <section className="wrap pt-6 max-tab:order-1 max-tab:pt-3">
        <HeroSlider slides={slides} />
      </section>

      {quickLinks.length > 0 && (
        <nav
          aria-label={t('home.quickLinks')}
          className="wrap grid gap-2.5 pt-2 tab:hidden max-tab:order-2"
          style={{ gridTemplateColumns: `repeat(${quickLinks.length}, minmax(0, 1fr))` }}
        >
          {quickLinks.map(({ label, href, Icon, external }) => {
            const cls =
              'press flex flex-col items-center gap-2 rounded-[20px] bg-white px-1 pt-3.5 pb-3 text-center text-xs leading-[1.2] font-bold text-ink'
            const inner = (
              <>
                <span className="flex size-11 items-center justify-center rounded-[14px] bg-accent/10 text-accent">
                  <Icon size={22} />
                </span>
                {label}
              </>
            )
            return external ? (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={cls}>
                {inner}
              </a>
            ) : (
              <Link key={label} href={href} className={cls}>
                {inner}
              </Link>
            )
          })}
        </nav>
      )}

      {/* Qabul banneri */}
      {admission.isOpen && (
        <section className="wrap section max-tab:order-3 max-tab:pt-8">
          <div className="box flex flex-wrap items-center justify-between gap-7 rounded-[28px] bg-accent text-white max-tab:gap-5 max-tab:rounded-3xl max-tab:bg-[linear-gradient(135deg,#8f0f22_0%,var(--accent)_60%,#d23a52_100%)] max-tab:p-5">
            <div className="flex flex-[1_1_340px] flex-col gap-3.5">
              <span className="self-start rounded-full bg-sun px-3 py-1.5 text-xs font-bold text-sun-ink">
                {t('home.admissionOpen')}
              </span>
              <h2 className="h2 font-extrabold">{admission.title}</h2>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[17px] font-semibold tab:text-lg lap:text-xl">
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
        <section className="wrap section grid items-center gap-8 max-tab:hidden lap:grid-cols-2 lap:gap-12">
          <div className="flex flex-col gap-6">
            <h2 className="h2">{t('home.aboutTitle')}</h2>
            <div className="flex flex-col gap-4">
              {aboutParagraphs.map((x, i) => (
                <p key={i} className="m-0 text-lg leading-[1.65] text-body lap:text-xl">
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
                  <span className="max-w-[240px] text-[17px] leading-snug text-body tab:text-lg lap:text-xl">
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
        <section className="wrap section max-tab:order-4 max-tab:pt-8">
          <h2 className={`h2 mb-6 max-tab:mb-3.5 ${h2m}`}>{t('home.stats')}</h2>
          {/* Telefonda raqamlar gorizontal suriladigan kartalar */}
          <div className="grid grid-cols-2 gap-3 tab:gap-5 lap:grid-cols-6 max-tab:-mx-4 max-tab:flex max-tab:snap-x max-tab:snap-mandatory max-tab:scroll-px-4 max-tab:overflow-x-auto max-tab:px-4 max-tab:[scrollbar-width:none]">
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
                  className={`flex flex-col gap-3 rounded-3xl p-6 tab:gap-4 tab:p-8 max-tab:w-[148px] max-tab:flex-none max-tab:snap-start max-tab:gap-2 max-tab:rounded-[22px] max-tab:bg-white max-tab:bg-none max-tab:px-4 max-tab:py-[18px] ${span} ${
                    big
                      ? 'bg-[linear-gradient(120deg,#f3f4f7_0%,#eef0f4_55%,color-mix(in_srgb,var(--accent)_9%,#f3f4f7)_100%)] tab:min-h-[250px] tab:pt-12'
                      : top
                        ? 'bg-soft tab:min-h-[250px] tab:pt-12'
                        : 'bg-soft tab:min-h-[200px] tab:pt-10'
                  }`}
                >
                  <div
                    data-countup
                    className={`leading-none font-extrabold tracking-tight text-accent max-tab:text-[32px] ${big ? 'text-[48px] tab:text-[72px]' : top ? 'text-[40px] tab:text-[72px]' : 'text-[38px] tab:text-[52px]'}`}
                  >
                    {s.value}
                  </div>
                  <span
                    aria-hidden="true"
                    className="block h-[3px] w-14 rounded-full bg-accent max-tab:hidden tab:w-[70px]"
                  />
                  <div
                    className={`text-[17px] leading-normal text-body max-tab:text-[13px] max-tab:leading-[1.35] max-tab:font-medium max-tab:text-muted tab:text-lg lap:text-xl ${big ? 'max-w-[460px]' : ''}`}
                  >
                    {s.label}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Rektor murojaati (misoldagi "asoschi so'zi" kabi): qora qo'shtirnoq, qizil gradientli
          iqtibos harfma-harf yoziladi, ostida davomi, muallif va o'ngda katta portret */}
      {(site.rectorQuote || rector) && (
        <section className="wrap section max-tab:order-7 max-tab:pt-8">
          {/* Telefonda ixcham iqtibos kartasi: qo'shtirnoq, birinchi gap, kichik portret */}
          <figure className="m-0 flex flex-col gap-4 rounded-3xl bg-white p-5 tab:hidden">
            <svg
              aria-hidden="true"
              viewBox="0 0 77 60"
              className="h-[26px] w-[34px] text-accent"
              fill="currentColor"
            >
              <path d="M0 60V36.5C0 17.6 9.4 5.4 28.2 0l3.6 7.2C21.4 11.2 16.3 18 15.6 27.6H32V60H0Zm45 0V36.5C45 17.6 54.4 5.4 73.2 0l3.6 7.2C66.4 11.2 61.3 18 60.6 27.6H77V60H45Z" />
            </svg>
            {quoteHead && (
              <blockquote className="m-0 text-[17px] leading-normal font-semibold">
                {quoteHead}
              </blockquote>
            )}
            {rector && (
              <figcaption className="flex items-center gap-3">
                <CmsImage
                  media={rector.photo}
                  size="thumb"
                  dark
                  className="size-[52px] flex-none rounded-full [&_img]:object-top"
                  sizes="52px"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-extrabold">{rector.name}</span>
                  <span className="text-[13px] font-medium text-subtle">
                    {t('home.rectorRole')}
                  </span>
                </span>
              </figcaption>
            )}
          </figure>
          <div className="grid items-stretch gap-8 max-tab:hidden lap:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lap:gap-12">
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
                <p className="m-0 mb-8 text-lg leading-[1.65] font-medium text-body lap:text-xl">
                  {quoteRest}
                </p>
              )}
              {rector && (
                <div className="border-l-[3px] border-accent pl-4">
                  <div className="text-xl leading-[1.2] font-bold text-ink">{rector.name}</div>
                  <div className="mt-1 text-[17px] font-medium text-ink">
                    {t('home.rectorRole')}
                  </div>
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

      {/* Ta'lim yo'nalishlari (misoldagi "Ta'lim dasturi" kabi): chapda sarlavha, o'ngda izoh;
          kulrang kartalar, ustiga kelganda yo'nalish rasmi ochiladi va matn oqaradi */}
      <section id="dasturlar" className="wrap section max-tab:order-5 max-tab:pt-8">
        <div className="mb-8 grid items-start gap-4 max-tab:mb-3.5 max-tab:flex max-tab:items-center max-tab:justify-between lap:mb-12 lap:grid-cols-2 lap:gap-12">
          <h2 className={`h2 ${h2m}`}>{t('home.programsTitle')}</h2>
          <Link
            href="/talim"
            className="flex min-h-11 items-center text-sm font-bold text-accent tab:hidden"
          >
            {t('common.all')}
          </Link>
          <p className="m-0 text-lg leading-[1.65] font-medium text-ink max-tab:hidden lap:text-xl">
            <b className="font-bold">{t('home.programsLeadStrong')}</b> {t('home.programsLead')}
          </p>
        </div>
        <div className="tab:hidden">
          <ProgramsTabs
            items={programs.docs.map((p) => ({
              id: p.id,
              slug: p.slug ?? String(p.id),
              title: p.title,
              degree: p.degree,
              level: p.level,
              years: p.years,
              price: p.price,
            }))}
            labels={{
              bachelor: t('common.bachelor'),
              master: t('common.master'),
              years: t('common.years'),
            }}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 max-tab:hidden tab:gap-4 lap:grid-cols-5 lap:gap-5">
          {programs.docs.map((p) => (
            // Telefonda ham 2 ustun (ro'yxat cho'zilmaydi); toq sonli oxirgisi to'liq kenglikda
            <div
              key={p.id}
              data-reveal
              className="h-full last:odd:col-span-2 lap:last:odd:col-span-1"
            >
              <Link
                href={`/talim/${p.slug}`}
                className="group relative isolate flex h-full min-h-[180px] flex-col justify-between overflow-hidden rounded-3xl bg-soft px-4 pt-14 pb-5 tab:min-h-[200px] tab:px-5 tab:pt-[62px] tab:pb-6 text-ink transition-[transform,box-shadow,color] duration-300 lap:min-h-[308px] lap:px-6 [@media(hover:hover)]:hover:-translate-y-1.5 [@media(hover:hover)]:hover:shadow-[0_24px_48px_-24px_rgb(10_10_11/0.45)] focus-visible:text-white hover:text-white motion-reduce:transform-none"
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
                <span className="absolute top-4 left-4 rounded-full border border-line bg-white/70 px-3 py-1 text-xs font-bold tracking-[.04em] text-accent transition-colors group-hover:border-white group-hover:bg-white/15 group-hover:text-white tab:top-5 tab:left-5 lap:top-6 lap:left-6">
                  {p.degree}
                </span>
                <h3 className="m-0 text-base leading-[1.3] font-bold transition-transform tab:text-lg duration-500 lap:text-[22px] [@media(hover:hover)]:group-hover:-translate-y-1">
                  {p.title}
                </h3>
                <div className="mt-4 flex flex-col text-base leading-[1.3] font-bold text-subtle tab:mt-6 tab:text-[22px] transition-[transform,color] duration-500 group-hover:text-white [@media(hover:hover)]:group-hover:-translate-y-1.5">
                  <b className="mb-3 bg-[linear-gradient(281deg,#8d0b20_11.88%,#e11d3d_84.86%)] bg-clip-text text-[54px] leading-none font-black text-transparent group-hover:bg-none group-hover:text-white max-tab:text-[44px] lap:mb-4 lap:text-[70px]">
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

      {/* Yangiliklar: sarlavha, qisqa izoh va "Barcha yangiliklar" tugmasi;
          chapda asosiy yangilik, o'ngda keyingi uchtasi */}
      {mainNews && (
        <section className="wrap section max-tab:order-6 max-tab:pt-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 max-tab:mb-3 max-tab:flex-nowrap max-tab:items-center">
            <div className="flex max-w-[680px] flex-col gap-3">
              <h2 className={`h2 ${h2m}`}>{t('home.newsTitle')}</h2>
              <p className="m-0 text-lg leading-[1.65] text-muted max-tab:hidden lap:text-xl">
                {t('home.newsLead')}
              </p>
            </div>
            <Link href="/yangiliklar" className="btn btn-outline btn-sm gap-2 max-tab:hidden">
              {t('news.allNews')} <ArrowRight size={16} />
            </Link>
            <Link
              href="/yangiliklar"
              className="flex min-h-11 flex-none items-center text-sm font-bold text-accent tab:hidden"
            >
              {t('common.all')}
            </Link>
          </div>
          {/* Telefonda turkumlar: gorizontal suriladigan tugmalar, yangiliklar sahifasiga olib boradi */}
          <nav
            aria-label={t('news.filterLabel')}
            className="-mx-4 mb-3.5 flex snap-x gap-2 overflow-x-auto px-4 [scrollbar-width:none] tab:hidden"
          >
            {NEWS_CATEGORIES.map((c) => (
              <Link
                key={c.value}
                href={`/yangiliklar?turkum=${c.value}`}
                className="press flex h-10 flex-none snap-start items-center rounded-full bg-white px-4 text-[13px] font-bold whitespace-nowrap text-ink"
              >
                {t(`news.categories.${c.value}`)}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap gap-6 max-tab:gap-3">
            <Link
              href={`/yangiliklar/${mainNews.slug}`}
              data-reveal
              className="group press flex flex-[2_1_400px] flex-col gap-4 max-tab:gap-0 max-tab:overflow-hidden max-tab:rounded-3xl max-tab:bg-white"
            >
              <CmsImage
                media={mainNews.cover}
                size="hero"
                label={t('common.photo')}
                className="aspect-video rounded-3xl max-tab:rounded-none"
                sizes="(max-width: 1100px) 100vw, 60vw"
              />
              <div className="text-sm font-bold text-accent max-tab:px-4 max-tab:pt-4 max-tab:text-xs">
                {mainNews.date} · {mainNews.categoryLabel}
              </div>
              <div className="text-[22px] leading-[1.3] font-bold transition-colors group-hover:text-accent max-tab:mt-2 max-tab:px-4 max-tab:pb-4 max-tab:text-[17px] max-tab:leading-[1.35] tab:text-2xl">
                {mainNews.title}
              </div>
            </Link>
            {otherNews.length > 0 && (
              <div className="flex flex-[1_1_260px] flex-col gap-4 max-tab:gap-3">
                {otherNews.map((n) => (
                  <NewsRow
                    key={n.slug}
                    n={n}
                    className="press max-tab:rounded-[20px] max-tab:bg-white max-tab:p-3"
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Hamkorlar: ikki qatorli cheksiz lenta */}
      {partners.docs.length > 0 && (
        <section className="wrap section max-tab:order-10 max-tab:pt-8">
          <>
            <span className="mb-3 block text-xs font-bold tracking-[.12em] text-accent uppercase max-tab:hidden">
              {t('home.partnersEyebrow')}
            </span>
            <h2 className={`h2 mb-8 max-tab:mb-3.5 lap:mb-10 ${h2m}`}>{t('home.partnersTitle')}</h2>
            <div data-reveal>
              <PartnersMarquee
                label={t('home.partnersTitle')}
                items={partners.docs.map((p) => ({
                  id: p.id,
                  name: p.name,
                  logo: mediaUrl(p.logo),
                  url: p.url || null,
                }))}
              />
            </div>
          </>
        </section>
      )}

      {/* Ko'p beriladigan savollar (misoldagidek): chapda sarlavha va qizil "savol qoldiring" bloki,
          o'ngda raqamlangan savol-javoblar */}
      {faq.docs.length > 0 && (
        <section
          id="faq"
          className="wrap section scroll-mt-6 max-tab:order-8 max-tab:scroll-mt-24 max-tab:pt-8"
        >
          <div className="grid items-start gap-10 max-tab:gap-3.5 lap:grid-cols-[5fr_7fr] lap:gap-16">
            <div className="flex flex-col lap:sticky lap:top-6">
              <span className="mb-3 text-xs font-bold tracking-[.12em] text-accent uppercase max-tab:hidden">
                {t('home.faqEyebrow')}
              </span>
              <h2 className={`h2 mb-3 max-tab:mb-0 ${h2m}`}>{t('admission.faq')}</h2>
              <p className="m-0 text-lg leading-[1.65] font-medium text-muted max-tab:hidden lap:text-xl">
                {t('home.faqLead')}
              </p>
              <div className="relative isolate mt-7 overflow-hidden max-tab:hidden rounded-3xl bg-[radial-gradient(120%_90%_at_100%_0,rgba(255,255,255,.14)_0,transparent_55%),linear-gradient(160deg,#c8102e_0,#8d0b20_60%,#5c0b18_100%)] p-7 text-white">
                <h3 className="m-0 mb-2 text-[22px] leading-[1.3] font-bold">
                  {t('home.faqAskTitle')}
                </h3>
                <p className="m-0 mb-5 text-lg leading-[1.6] font-medium text-white/85">
                  {t('home.faqAskText')}
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a href="#ariza" className="btn btn-white btn-sm">
                    {t('home.applyNow')}
                  </a>
                  {site.phone && (
                    <a
                      href={telHref(site.phone)}
                      className="inline-flex min-h-11 items-center gap-2 font-extrabold text-white transition-colors hover:text-white/75"
                    >
                      <PhoneIcon size={18} />
                      {site.phone}
                    </a>
                  )}
                </div>
              </div>
            </div>
            <div className="max-tab:rounded-3xl max-tab:bg-white max-tab:px-4 max-tab:[&>div]:border-t-0">
              <FaqAccordion
                items={faq.docs.map((f) => ({
                  id: f.id,
                  question: f.question,
                  answer: f.answer ?? '',
                }))}
              />
            </div>
          </div>
        </section>
      )}

      {/* Telefonda savollardan keyin aloqa kartasi: qo'ng'iroq va ariza */}
      <section className="wrap pt-8 tab:hidden max-tab:order-9">
        <div className="flex flex-col gap-3.5 rounded-3xl bg-ink px-5 py-[22px] text-white">
          <h2 className="m-0 text-[22px] leading-[1.2] font-extrabold tracking-[-0.02em]">
            {t('home.faqAskTitle')}
          </h2>
          <p className="m-0 text-sm leading-normal text-white/75">{t('home.faqAskText')}</p>
          {site.phone && (
            <a
              href={telHref(site.phone)}
              className="press flex h-[52px] items-center justify-center gap-2.5 rounded-2xl bg-accent text-[15px] font-bold"
            >
              <PhoneIcon size={18} />
              {site.phone}
            </a>
          )}
          <a
            href="#ariza"
            className="press flex h-[52px] items-center justify-center rounded-2xl bg-white/10 text-[15px] font-bold"
          >
            {t('home.applyNow')}
          </a>
        </div>
      </section>

      <div className="max-tab:order-11">
        <ApplySection locale={locale} />
      </div>

      {/* Foydali havolalar (karsu.uz kabi): ariza bo'limidan keyin */}
      {usefulLinks.length > 0 && (
        <section className="wrap section max-tab:order-12 max-tab:pt-8">
          <LinksCarousel title={t('home.usefulLinks')} items={usefulLinks} />
        </section>
      )}
    </div>
  )
}
