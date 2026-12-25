import Image from 'next/image'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { type CarouselImage } from '@/components/client/ImageCarousel'
import { type LinkItem, LinksCarousel } from '@/components/client/LinksCarousel'
import { FaqAccordionDesktop } from '@/components/client/FaqAccordion'
import { PartnersMarquee } from '@/components/client/PartnersMarquee'
import { Typewriter } from '@/components/client/Typewriter'
import { VideoReels } from '@/components/client/VideoReels'
import { HeroSlider } from '@/components/HeroSlider'

import { ApplySection } from '@/components/ApplySection'
import { JsonLd } from '@/components/JsonLd'
import { ArrowRight, PhoneIcon } from '@/components/icons'
import { CmsImage } from '@/components/ui'
import { testimonials } from '@/data/testimonials'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaAlt, mediaUrl } from '@/lib/cms'
import { displayTitle, telHref } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
import { partnerMark } from '@/lib/partners'
import { alternates, serverURL } from '@/lib/seo'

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
      // 4 tasi hero slayderida; keyingilari yangiliklar bo'limida (asosiy + telefon/planshetda 3 ta,
      // kompyuterda 4 ta — o'ng ustun chap ustun balandligini ortiqcha bo'shliqsiz to'ldiradi)
      limit: 9,
    }),
    list('programs', locale, { sort: 'order' }),
    list('partners', locale, { where: { showOnHome: { equals: true } }, sort: 'order', limit: 10 }),
    list('leaders', locale, { where: { isRector: { equals: true } }, limit: 1 }),
    list('faq', locale, { sort: 'order', limit: 6 }),
  ])

  const newsItems = news.docs.map((n) => toNewsItem(n, locale, t))
  // Hero slayderi telefondagi bilan bir xil: oxirgi 4 ta yangilik (rasmi, turkumi va sanasi, sarlavhasi)
  const slides = newsItems.slice(0, 4).map((n) => ({
    tag: `${n.categoryLabel} · ${n.date}`,
    a: displayTitle(n.title, locale),
    image: mediaUrl(n.cover, 'hero'),
    thumb: mediaUrl(n.cover, 'thumb'),
    alt: mediaAlt(n.cover),
    href: `/yangiliklar/${n.slug}`,
    cta: t('home.heroRead'),
  }))
  // Slayderdagi 4 ta yangilik bu bo'limda takrorlanmaydi (kam bo'lsa — birinchilari)
  // Yangilik sarlavhasi: oxiridagi "..." va boshidagi emoji ko'rsatilmaydi (CMS matni o'zgarmaydi)
  const newsTitle = (x: string) =>
    displayTitle(x, locale).replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '')
  const [mainNews, ...otherNews] =
    newsItems.length > 4 ? newsItems.slice(4, 9) : newsItems.slice(0, 5)
  const stats = site.stats ?? []
  // Kompyuterda raqamlar ikki guruhda: izohida ":" bo'lganlari (fakultet, dastur) o'ngda ro'yxat bilan,
  // qolganlari (talaba, o'qituvchilar) chapdagi qizil kartada. Ro'yxat ":" dan keyingi qismdan olinadi
  const statList = (label?: string | null) => {
    if (!label) return null
    const i = label.indexOf(':')
    if (i < 0) return null
    const items = label
      .slice(i + 1)
      .split(/\s*,\s*(?:and\s+)?|\s+(?:va|and|и)\s+/)
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => x[0].toUpperCase() + x.slice(1))
    return { unit: label.slice(0, i).trim(), items }
  }
  const statNum = (v: string) => Number(v.replace(/\D/g, '')) || 0
  // CMS izohlari birlik so'zidan kichik harf bilan boshlanadi ("talaba …") — bosh harf qilinadi
  const cap = (x?: string | null) => (x ? x[0].toUpperCase() + x.slice(1) : '')
  const [statMain, ...statRest] = stats
  const statPeople = statRest.filter((s) => !statList(s.label))
  const statLists = statRest.flatMap((s) => {
    const l = statList(s.label)
    return l ? [{ ...s, ...l }] : []
  })
  // Ikkinchi odamlar raqami birinchisining bir qismi bo'lsa (14 / 53), ulushi chiziq bilan ko'rsatiladi
  const statShare =
    statPeople.length === 2 && statNum(statPeople[1].value) < statNum(statPeople[0].value)
      ? Math.round((statNum(statPeople[1].value) / statNum(statPeople[0].value)) * 100)
      : 0
  // Dasturlar ro'yxati dasturlar kolleksiyasiga to'liq mos kelsa — daraja bo'yicha guruhlanadi
  const programLevel = new Map(programs.docs.map((p) => [p.degree, p.level]))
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
  // Desktop "Biz haqimizda": bitta statik rasm (universitet surati) va raqamlar bo'limida yo'q uchta fakt
  const aboutImage = aboutImages[0]

  // Kompyuterdagi yangi "Biz haqimizda": uch qatorli faktlar (yorliq, qiymat, izoh)
  const aboutRows = [1, 2, 3].map((n) => ({
    label: t(`home.aboutRow${n}Label`),
    value: t(`home.aboutRow${n}Value`),
    note: t(`home.aboutRow${n}Note`),
  }))
  const rector = rectors.docs[0]
  // Iqtibosning birinchi gapi sarlavha (harfma-harf yoziladi), qolgani ostidagi izoh
  const quote = (site.rectorQuote ?? '').trim()
  const cut = quote.search(/[.!?](\s|$)/)
  const quoteHead = cut > 0 ? quote.slice(0, cut + 1) : quote
  const quoteRest = cut > 0 ? quote.slice(cut + 1).trim() : ''

  // Qidiruv tizimlari uchun: universitet haqida asosiy ma'lumot (sayt sozlamalaridagi aloqa va tarmoqlar)
  const orgLd = {
    '@context': 'https://schema.org',
    '@type': 'CollegeOrUniversity',
    name: t('meta.siteName'),
    description: t('meta.description'),
    url: `${serverURL}/${locale}`,
    logo: `${serverURL}/icon.png`,
    image: `${serverURL}/og.png`,
    telephone: site.phone || undefined,
    email: site.email || undefined,
    address: site.address
      ? { '@type': 'PostalAddress', streetAddress: site.address, addressCountry: 'UZ' }
      : undefined,
    sameAs: Object.values(site.socials ?? {}).filter(
      (v): v is string => typeof v === 'string' && /^https?:\/\//.test(v),
    ),
  }

  return (
    <>
      <JsonLd data={orgLd} />
      {/* Bosh sahifaning yagona h1 i (ko'rinmaydi): slayd sarlavhalari h2 */}
      <h1 className="home-page sr-only">{t('header.brandName')}</h1>
      {/* Planshet va kompyuter: bo'limlar tartibi misol saytdagidek: hero → qabul → biz haqimizda →
          raqamlar → rektor → yo'nalishlar → yangiliklar → hamkorlar → savollar → ariza → foydali havolalar */}
      <div className="flex flex-col">
        <section className="wrap pt-4 max-tab:px-0 max-tab:pt-0">
          <HeroSlider slides={slides} />
        </section>

        {/* Qabul banneri (telefonda ko'rsatilmaydi) */}
        {admission.isOpen && (
          <section className="wrap section">
            <div className="box flex flex-wrap items-center justify-between gap-7 rounded-[10px] bg-grad text-white">
              <div className="flex flex-[1_1_340px] flex-col gap-3.5">
                <span className="self-start rounded-full bg-sun px-3 py-1.5 text-[13px] font-bold text-sun-ink">
                  {t('home.admissionOpen')}
                </span>
                <h2 className="h2 font-bold">{admission.title}</h2>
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

        {/* Biz haqimizda: chapda belgi, sarlavha, bitta abzats, uchta fakt va tugmalar; o'ngda bitta statik rasm.
            Karusel yo'q — sahifada faqat hero harakatlanadi. Ikkinchi abzatsdagi raqamlar "Universitet raqamlarda"da bor. */}
        {aboutParagraphs.length > 0 && (
          <section className="wrap section grid tab:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] tab:gap-8 lap:grid-cols-[440px_minmax(0,1fr)] lap:gap-14 items-stretch gap-14 max-tab:gap-6 nav:grid-cols-[520px_minmax(0,1fr)] nav:gap-20">
            {/* Kompyuter: rasm chapda (rektor bo'limida o'ngda — navbatma-navbat), o'ngda belgi,
              universitet nomi, bitta gaplik lead, uch qatorli faktlar va to'liq qizil tugma */}
            <figure className="relative m-0 min-h-[520px] overflow-hidden bg-soft max-tab:aspect-[4/3] max-tab:min-h-0 nav:min-h-[560px]">
              {aboutImage && (
                <Image
                  src={aboutImage.src}
                  alt={aboutImage.alt}
                  fill
                  sizes="520px"
                  className="object-cover object-[62%_50%] contrast-[1.06] saturate-[1.08]"
                />
              )}
              <span className="absolute bottom-0 left-0 flex items-center gap-2.5 bg-paper px-[18px] py-3.5">
                <b className="text-[28px] leading-none font-extrabold tracking-[-0.02em] text-grad tabular-nums max-tab:text-[32px]">
                  2021
                </b>
                <span className="max-w-[90px] text-[13px] leading-[1.3] font-semibold text-body">
                  {t('home.aboutSince')}
                </span>
              </span>
            </figure>
            <div className="flex flex-col justify-center gap-7 max-tab:gap-5">
              <div className="flex flex-col gap-3.5">
                <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  {t('home.aboutTitle')}
                </span>
                <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.1] font-bold tracking-[-0.025em] text-ink">
                  {t('home.aboutName')}
                </h2>
              </div>
              <p className="m-0 max-w-[40ch] text-[20px] leading-[1.55] font-semibold text-pretty text-ink max-tab:text-base max-tab:font-normal tab:max-lap:text-[17px]">
                {t('home.aboutLead')}
              </p>
              <dl className="m-0 border-b border-line">
                {aboutRows.map((r) => (
                  <div
                    key={r.label}
                    className="grid grid-cols-[150px_minmax(0,1fr)] gap-6 border-t border-line py-4 max-tab:grid-cols-[108px_minmax(0,1fr)] max-tab:gap-3 max-tab:py-3.5 tab:max-lap:grid-cols-[112px_minmax(0,1fr)] tab:max-lap:gap-4 tab:max-lap:py-3.5"
                  >
                    <dt className="pt-[3px] text-[13px] font-semibold tracking-[.08em] text-subtle uppercase">
                      {r.label}
                    </dt>
                    <dd className="m-0 flex flex-col gap-[3px]">
                      <b className="text-[17px] font-bold text-ink max-tab:text-base">{r.value}</b>
                      <span className="text-sm text-subtle max-tab:text-[13px]">{r.note}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap items-center gap-6 max-tab:gap-2">
                <Link
                  href="/universitet"
                  className="sweep press flex h-[52px] items-center gap-2.5 max-tab:w-full max-tab:justify-center rounded-xl bg-grad px-6 text-[15px] font-bold text-white shadow-[0_6px_14px_-6px_rgba(179,19,43,.5)] transition-colors duration-150 ease-out hover:bg-grad-dark"
                >
                  {t('home.aboutMore')}
                  <ArrowRight size={18} />
                </Link>
                <Link href="/universitet#rahbariyat" className="link-more min-h-11 max-tab:hidden">
                  {t('home.aboutLeadership')}
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Raqamlar: katta karta + ikkinchi karta, ostida uchta karta.
          Hamma kartada raqam, chiziqcha va izoh tepadan bir xil joyda turadi */}
        {/* Kompyuter: chapda qizil karta (talabalar, o'qituvchilar), o'ngda ikki oq karta
          (fakultetlar ro'yxati, darajasi bo'yicha dasturlar). Raqam va birlik bir qatorda */}
        {statMain && (
          <section className="wrap section flex flex-col gap-10 max-tab:mt-14 max-tab:gap-6 max-tab:bg-grad max-tab:pt-10 max-tab:pb-8 max-tab:text-white">
            <div className="flex flex-col gap-3">
              <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase max-tab:bg-none! max-tab:text-white! max-tab:before:bg-white">
                {t('home.statsEyebrow')}
              </span>
              <h2 className="h2">{t('home.stats')}</h2>
              <p className="m-0 max-w-[60ch] text-[17px] leading-relaxed text-pretty text-muted max-tab:text-base max-tab:text-white/85">
                {t('home.statsLead')}
              </p>
            </div>
            <div className="grid gap-5 tab:grid-cols-[7fr_5fr]">
              <div
                data-reveal
                className="flex flex-col gap-9 rounded-[10px] bg-grad p-8 text-white max-tab:gap-6 max-tab:border max-tab:border-white/20 max-tab:bg-white/10 max-tab:bg-none! max-tab:p-5 lap:p-11 lap:pb-10"
              >
                <div className="flex flex-col gap-3">
                  {(() => {
                    const l = statList(statMain.label)
                    return (
                      <>
                        <p className="m-0 flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                          <span
                            data-countup
                            className="inline-block text-[48px] leading-[.9] whitespace-nowrap tab:text-[96px] font-extrabold tracking-[-0.04em] tabular-nums"
                          >
                            {statMain.value}
                          </span>
                          {l && <span className="text-[22px] font-bold">{l.unit}</span>}
                        </p>
                        <p className="m-0 max-w-[44ch] text-[19px] leading-[1.55] text-white/90 max-tab:text-base">
                          {l ? l.items.join(', ') : cap(statMain.label)}
                        </p>
                      </>
                    )
                  })()}
                </div>
                {statPeople.length > 0 && (
                  <div className="mt-auto grid grid-cols-2 gap-7 border-t border-white/25 pt-7 max-tab:gap-4 max-tab:pt-5">
                    {statPeople.map((s, i) => (
                      <div key={s.id} className="flex flex-col gap-2">
                        <span
                          data-countup
                          className="inline-block text-5xl leading-none font-extrabold tracking-[-0.03em] tabular-nums max-tab:text-[32px]"
                        >
                          {s.value}
                        </span>
                        <span className="text-[16px] leading-normal text-white/85 max-tab:text-[15px]">
                          {cap(s.label)}
                        </span>
                        {i === 1 && statShare > 0 && (
                          <span className="mt-1 flex flex-wrap items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="h-1.5 min-w-[80px] flex-1 overflow-hidden rounded-full bg-white/25"
                            >
                              <span
                                className="block h-full rounded-full bg-white"
                                style={{ width: `${statShare}%` }}
                              />
                            </span>
                            <span className="text-[13px] font-bold text-white/90 tabular-nums tab:flex-none">
                              {t('home.statsShare', {
                                share: statShare,
                                total: statPeople[0].value,
                              })}
                            </span>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {statLists.length > 0 && (
                <div className="flex flex-col gap-5 max-tab:gap-2 [&>*:last-child]:flex-1">
                  {statLists.map((s) => {
                    const grouped = s.items.every((x) => programLevel.has(x))
                    return (
                      <div
                        key={s.id}
                        data-reveal
                        className="keep-bg flex flex-col gap-3 rounded-[10px] border border-line bg-paper px-8 pt-7 pb-5 max-tab:border-white/20 max-tab:bg-white/10 max-tab:text-white max-tab:px-5 max-tab:pt-5 max-tab:pb-4"
                      >
                        <p className="m-0 flex items-baseline gap-3 max-tab:gap-2">
                          <span
                            data-countup
                            className="inline-block text-5xl leading-none font-extrabold tracking-[-0.03em] text-grad tabular-nums max-tab:bg-none! max-tab:text-[40px] max-tab:text-white!"
                          >
                            {s.value}
                          </span>
                          <span className="text-lg font-bold text-ink max-tab:text-[15px] max-tab:text-white">
                            {s.unit}
                          </span>
                        </p>
                        {grouped ? (
                          <div className="flex flex-col gap-2.5">
                            {(['bachelor', 'master'] as const).map((lv) => {
                              const list = s.items.filter((x) => programLevel.get(x) === lv)
                              return list.length > 0 ? (
                                <div key={lv} className="flex flex-wrap items-center gap-2">
                                  <span className="w-[136px] flex-none text-[13px] font-semibold tracking-[.06em] text-muted uppercase max-tab:w-full max-tab:text-white/75">
                                    {t(lv === 'master' ? 'common.master' : 'common.bachelor')}
                                  </span>
                                  {list.map((x) => (
                                    <span
                                      key={x}
                                      className="inline-flex h-[34px] items-center rounded-lg bg-tint px-3 text-sm font-bold text-accent max-tab:h-8 max-tab:text-[13px] max-tab:bg-white/15 max-tab:px-2.5"
                                    >
                                      <span className="text-grad max-tab:bg-none! max-tab:text-white!">
                                        {x}
                                      </span>
                                    </span>
                                  ))}
                                </div>
                              ) : null
                            })}
                          </div>
                        ) : (
                          <ol className="m-0 list-none border-b border-line p-0 max-tab:border-white/20">
                            {s.items.map((x, i) => (
                              <li
                                key={x}
                                className="flex items-center gap-2.5 border-t border-line py-2 text-[15px] font-semibold text-body max-tab:border-white/20 max-tab:py-2.5 max-tab:text-white"
                              >
                                <span className="w-[22px] flex-none font-bold text-grad tabular-nums max-tab:bg-none! max-tab:text-white/70!">
                                  {String(i + 1).padStart(2, '0')}
                                </span>
                                {x}
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Rektor murojaati (misoldagi "asoschi so'zi" kabi): qora qo'shtirnoq, qizil gradientli
          iqtibos harfma-harf yoziladi, ostida davomi, muallif va o'ngda katta portret */}
        {(site.rectorQuote || rector) && (
          <section className="wrap section max-tab:pt-8">
            {/* Kompyuter: "Rektor murojaati" belgisi, kichik qizil qo'shtirnoq, iqtibos ekranga kirganda
              harfma-harf yoziladi (qizil gradient, miltillovchi kursor — planshetdagidek); matn bloki rasm balandligiga cho'ziladi va pastda chiziq ustida
              imzo hamda "Rahbariyat" havolasi turadi. Portret 16px burchak, rektor ramka markazida */}
            {/* Telefon: tepada katta surat (ism va lavozim surat ustida), ostida qizil chiziqli iqtibos */}
            <div className="flex flex-col gap-5 tab:hidden">
              <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                {t('home.rectorEyebrow')}
              </span>
              {rector && (
                <div className="relative aspect-[4/5] overflow-hidden bg-[#2a211c]">
                  <CmsImage
                    media={rector.photo}
                    size="hero"
                    dark
                    label={rector.name ?? ''}
                    className="absolute inset-0 [&_img]:object-[42%_25%]"
                    sizes="100vw"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,6,8,.85)_0%,rgba(10,6,8,.35)_32%,rgba(10,6,8,0)_55%)]"
                  />
                  <span className="absolute inset-x-5 bottom-5 flex flex-col gap-1 text-white">
                    <span className="text-xl leading-tight font-extrabold">{rector.name}</span>
                    <span className="text-[13px] text-white/85">{t('home.rectorRole')}</span>
                  </span>
                </div>
              )}
              {quoteHead && (
                <div className="flex flex-col gap-3.5">
                  {/* Telefon: chap chiziq o'rniga qizil qo'shtirnoq (kompyuterdagidek) */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 77 60"
                    width="36"
                    height="28"
                    className="fill-accent"
                  >
                    <path d="M0 60V36.5C0 17.6 9.4 5.4 28.2 0l3.6 7.2C21.4 11.2 16.3 18 15.6 27.6H32V60H0Zm45 0V36.5C45 17.6 54.4 5.4 73.2 0l3.6 7.2C66.4 11.2 61.3 18 60.6 27.6H77V60H45Z" />
                  </svg>
                  <blockquote className="m-0 text-xl leading-[1.3] font-extrabold tracking-[-0.015em] text-pretty text-ink">
                    {quoteHead}
                  </blockquote>
                  {quoteRest && (
                    <p className="m-0 text-[15px] leading-[1.65] text-muted">{quoteRest}</p>
                  )}
                </div>
              )}
              <Link href="/universitet#rahbariyat" className="link-more min-h-11 self-start">
                {t('home.aboutLeadership')}
                <ArrowRight size={18} />
              </Link>
            </div>
            <div className="grid tab:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] tab:gap-8 lap:grid-cols-[minmax(0,1fr)_400px] lap:gap-14 items-stretch gap-14 max-tab:hidden nav:grid-cols-[minmax(0,1fr)_460px] nav:gap-20">
              <div data-reveal className="flex flex-col justify-between gap-10 py-2">
                <div className="flex flex-col gap-7">
                  <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                    {t('home.rectorEyebrow')}
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 77 60"
                    className="h-[34px] w-11 text-accent"
                    fill="currentColor"
                  >
                    <path d="M0 60V36.5C0 17.6 9.4 5.4 28.2 0l3.6 7.2C21.4 11.2 16.3 18 15.6 27.6H32V60H0Zm45 0V36.5C45 17.6 54.4 5.4 73.2 0l3.6 7.2C66.4 11.2 61.3 18 60.6 27.6H77V60H45Z" />
                  </svg>
                  {quoteHead && (
                    <blockquote className="m-0 text-4xl leading-[1.22] font-bold tracking-[-0.02em] text-balance text-ink max-tab:text-[26px] tab:max-lap:text-[28px] nav:text-[40px] nav:leading-[1.2]">
                      <Typewriter
                        text={quoteHead}
                        className="bg-[linear-gradient(90deg,#e11d3d_0.07%,#7e1022_78.51%)] bg-clip-text text-transparent"
                      />
                    </blockquote>
                  )}
                  {quoteRest && (
                    <p className="m-0 max-w-[58ch] text-lg leading-[1.65] text-muted max-tab:text-base tab:max-lap:text-base nav:text-xl">
                      {quoteRest}
                    </p>
                  )}
                </div>
                {rector && (
                  <div className="flex items-center justify-between gap-6 border-t border-line pt-6 max-tab:flex-wrap max-tab:gap-3">
                    <span className="flex flex-col gap-1 max-tab:flex-1">
                      <span className="text-lg leading-tight font-bold text-ink">
                        {rector.name}
                      </span>
                      <span className="text-[15px] text-subtle">{t('home.rectorRole')}</span>
                    </span>
                    <Link href="/universitet#rahbariyat" className="link-more min-h-11">
                      {t('home.aboutLeadership')}
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                )}
              </div>
              <div data-reveal className="max-tab:hidden">
                <CmsImage
                  media={rector?.photo}
                  dark
                  label={rector?.name ?? ''}
                  className="h-full min-h-[460px] bg-[#2a211c] nav:min-h-[500px] [&_img]:object-[42%_30%]"
                  sizes="460px"
                />
              </div>
            </div>
          </section>
        )}

        {/* Ta'lim yo'nalishlari (misoldagi "Ta'lim dasturi" kabi): chapda sarlavha, o'ngda izoh;
          kulrang kartalar, ustiga kelganda yo'nalish rasmi ochiladi va matn oqaradi */}
        <section id="dasturlar" className="wrap section max-tab:pt-8">
          {/* Kompyuter: belgi, sarlavha va bir gaplik izoh, o'ngda "Barcha dasturlar"; ostida dasturlar
            ro'yxati — kod, nom va tavsif, muddat, o'q. Hover: qator och pushti, o'q qizil */}
          <div className="flex flex-col gap-10 max-tab:gap-6">
            <div className="flex items-end justify-between gap-10">
              <div className="flex flex-col gap-3">
                <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  {t('home.programsEyebrow')}
                </span>
                <h2 className="h2">{t('home.programsHeading')}</h2>
                <p className="m-0 max-w-[62ch] text-[17px] leading-relaxed text-pretty text-muted max-tab:text-base">
                  {t('home.programsIntro', {
                    bachelor: programs.docs.filter((p) => p.level !== 'master').length,
                    master: programs.docs.filter((p) => p.level === 'master').length,
                  })}
                </p>
              </div>
              <Link href="/talim" className="link-more min-h-11 max-tab:hidden">
                {t('home.programsAll')}
                <ArrowRight size={18} />
              </Link>
            </div>
            {/* Telefon: daraja bo'yicha guruhlangan ro'yxat — har qatorda kod, nom va strelka */}
            <div className="flex flex-col gap-4 tab:hidden">
              {(['bachelor', 'master'] as const).map((lv) => {
                const group = programs.docs.filter((p) =>
                  lv === 'master' ? p.level === 'master' : p.level !== 'master',
                )
                if (!group.length) return null
                return (
                  <div key={lv} className="flex flex-col gap-2.5">
                    <span className="text-[13px] font-bold tracking-[.08em] text-muted uppercase">
                      {t(lv === 'master' ? 'common.master' : 'common.bachelor')} · {group[0].years}{' '}
                      {t('common.years')}
                    </span>
                    <ul className="keep-bg m-0 list-none overflow-hidden rounded-[10px] border border-line bg-paper p-0">
                      {group.map((p) => (
                        <li key={p.id} className="border-t border-line2 first:border-t-0">
                          <Link
                            href={`/talim/${p.slug}`}
                            className="press flex min-h-[72px] items-center gap-3.5 p-4"
                          >
                            <span className="flex flex-1 flex-col gap-1">
                              <span className="text-[13px] font-bold text-accent">{p.degree}</span>
                              <span className="text-base leading-snug font-bold text-ink">
                                {p.title}
                              </span>
                            </span>
                            <span
                              aria-hidden="true"
                              className="flex size-10 flex-none items-center justify-center rounded-[10px] bg-tint text-accent"
                            >
                              <ArrowRight size={18} />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
              <Link href="/talim" className="link-more min-h-11 self-start">
                {t('home.programsAll')}
                <ArrowRight size={18} />
              </Link>
            </div>
            <ul className="m-0 list-none border-b border-line p-0 max-tab:hidden">
              {programs.docs.map((p) => (
                <li key={p.id} className="border-t border-line">
                  <Link
                    href={`/talim/${p.slug}`}
                    className="group grid grid-cols-[minmax(0,1fr)_44px] items-center gap-x-4 gap-y-2 px-4 py-5 tab:grid-cols-[96px_minmax(0,1fr)_44px] tab:gap-6 tab:px-5 tab:py-6 lap:grid-cols-[150px_minmax(0,1fr)_200px_44px] lap:gap-8 transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-tint focus-visible:bg-tint"
                  >
                    <span className="justify-self-start rounded-md bg-tint px-3 py-1.5 text-[15px] font-bold max-tab:col-span-2">
                      <span className="text-grad">{p.degree}</span>
                    </span>
                    <span className="flex flex-col gap-1.5">
                      <span className="text-xl leading-snug font-bold text-ink">{p.title}</span>
                      {p.summary && (
                        <span className="text-[15px] leading-normal text-muted">{p.summary}</span>
                      )}
                    </span>
                    <span className="flex flex-col gap-0.5 max-lap:hidden">
                      <span className="text-base font-bold text-ink tabular-nums">
                        {p.years} {t('common.years')}
                      </span>
                      <span className="text-sm text-subtle">
                        {p.level === 'master' ? t('common.master') : t('common.bachelor')} ·{' '}
                        {t('home.programsForm')}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex size-11 items-center justify-center rounded-xl bg-soft text-ink transition-colors duration-150 group-hover:bg-grad group-hover:text-white group-focus-visible:bg-grad group-focus-visible:text-white"
                    >
                      <ArrowRight size={18} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Video fikrlar (Thompson saytidagi kabi): belgi va sarlavha, reyting kartasi o'rnida Telegram
          kanal raqamlari, ostida o'zi aylanadigan video lentasi; bosilganda video oynasi */}
        <section className="section max-tab:pt-8">
          <VideoReels
            items={testimonials(locale)}
            labels={{
              prev: t('home.reelsPrev'),
              next: t('home.reelsNext'),
              close: t('home.reelsClose'),
              watch: t('home.reelsWatch'),
              play: t('home.reelsPlay'),
              pause: t('home.reelsPause'),
              mute: t('home.reelsMute'),
              unmute: t('home.reelsUnmute'),
              loading: t('home.reelsLoading'),
            }}
            header={
              <div className="flex flex-col gap-3">
                <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  {t('home.reelsEyebrow')}
                </span>
                <h2 className="h2">{t('home.reelsTitle')}</h2>
              </div>
            }
            aside={
              site.socials?.telegram ? (
                <a
                  href={site.socials.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-3 self-start tab:flex-row tab:items-center tab:gap-6"
                >
                  <span className="flex items-center gap-3">
                    <span className="text-[32px] leading-none font-extrabold tracking-[-0.02em] text-grad tabular-nums">
                      475
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="text-[15px] font-bold text-ink">
                        {t('home.reelsVideos')}
                      </span>
                      <span className="text-[13px] text-subtle">{t('home.reelsSource')}</span>
                    </span>
                  </span>
                  <span aria-hidden="true" className="h-px bg-line tab:h-10 tab:w-px" />
                  <span className="flex flex-col gap-1">
                    <span className="text-sm text-muted max-tab:text-[13px]">
                      {t('home.reelsSubs')}: <strong className="text-ink">1 160+</strong>
                      <span aria-hidden="true"> · </span>
                      {t('home.reelsPhotos')}: <strong className="text-ink">5 660+</strong>
                      <span aria-hidden="true"> · </span>
                      {t('home.reelsVideosLabel')}: <strong className="text-ink">475</strong>
                    </span>
                    <span className="flex items-center gap-1.5 text-sm font-bold text-grad max-tab:text-[15px]">
                      {t('home.reelsOpen')}
                      <ArrowRight
                        size={14}
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </span>
                  </span>
                </a>
              ) : null
            }
          />
        </section>

        {/* Yangiliklar: sarlavha, qisqa izoh va "Barcha yangiliklar" tugmasi;
          chapda asosiy yangilik, o'ngda keyingi uchtasi */}
        {mainNews && (
          <section className="wrap section max-tab:pt-8">
            {/* Kompyuter: belgi, sarlavha, izoh va "Barcha yangiliklar →"; chapda asosiy yangilik
              (rasm 16:10, turkum · sana, sarlavha, qisqa mazmun), o'ngda 4 ta qator ustun balandligiga teng taqsimlanadi */}
            <div className="flex flex-col gap-10">
              <div className="flex items-end justify-between gap-10">
                <div className="flex flex-col gap-3">
                  <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                    {t('home.newsEyebrow')}
                  </span>
                  <h2 className="h2">{t('home.newsHeading')}</h2>
                  <p className="m-0 max-w-[62ch] text-[17px] leading-relaxed text-pretty text-muted max-tab:text-base">
                    {t('home.newsLead')}
                  </p>
                </div>
                <Link href="/yangiliklar" className="link-more min-h-11">
                  {t('news.allNews')}
                  <ArrowRight size={18} />
                </Link>
              </div>
              <div className="grid tab:grid-cols-2 tab:gap-8 lap:grid-cols-[minmax(0,1fr)_440px] lap:gap-12 items-stretch gap-12 max-tab:gap-4 nav:grid-cols-[minmax(0,1fr)_520px] nav:gap-14">
                <Link href={`/yangiliklar/${mainNews.slug}`} className="group flex flex-col gap-5">
                  <span className="block aspect-[16/10] overflow-hidden">
                    <CmsImage
                      media={mainNews.cover}
                      size="hero"
                      label={t('common.photo')}
                      className="h-full transition-transform duration-300 ease-out [@media(hover:hover)]:group-hover:scale-[1.04]"
                      sizes="60vw"
                    />
                  </span>
                  <span className="flex flex-col gap-3">
                    <span className="flex items-center gap-2.5 text-sm font-bold max-tab:text-[13px]">
                      <span className="text-[13px] tracking-[.06em] text-grad uppercase">
                        {mainNews.categoryLabel}
                      </span>
                      <span aria-hidden="true" className="size-[3px] rounded-full bg-subtle" />
                      <span className="font-semibold text-subtle">{mainNews.date}</span>
                    </span>
                    <span className="text-[30px] leading-[1.22] font-bold tracking-[-0.015em] text-balance text-ink max-tab:text-xl tab:max-lap:text-2xl transition-colors duration-150 group-hover:text-grad group-focus-visible:text-grad">
                      {newsTitle(mainNews.title)}
                    </span>
                    {mainNews.excerpt && (
                      <span className="line-clamp-2 text-[17px] leading-relaxed text-muted max-tab:text-[15px]">
                        {newsTitle(mainNews.excerpt)}
                      </span>
                    )}
                  </span>
                </Link>
                <div className="flex flex-col">
                  <ul className="m-0 flex flex-1 list-none flex-col border-b border-line p-0">
                    {otherNews.map((n) => (
                      <li key={n.slug} className="flex flex-1 items-center border-t border-line">
                        <Link
                          href={`/yangiliklar/${n.slug}`}
                          className="group grid w-full grid-cols-[148px_minmax(0,1fr)] items-center gap-5 py-5 max-tab:grid-cols-[112px_minmax(0,1fr)] max-tab:gap-3.5 max-tab:py-4 tab:max-lap:grid-cols-[104px_minmax(0,1fr)] tab:max-lap:gap-3.5 tab:max-lap:py-4 nav:grid-cols-[168px_minmax(0,1fr)]"
                        >
                          <span className="block aspect-[3/2] overflow-hidden">
                            <CmsImage
                              media={n.cover}
                              label={t('common.photo')}
                              className="h-full transition-transform duration-300 ease-out [@media(hover:hover)]:group-hover:scale-[1.04] [&_img]:object-[50%_30%]"
                              sizes="170px"
                            />
                          </span>
                          <span className="flex flex-col gap-2">
                            <span className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[13px] font-bold">
                              <span className="text-[13px] tracking-[.06em] text-grad uppercase">
                                {n.categoryLabel}
                              </span>
                              <span
                                aria-hidden="true"
                                className="size-[3px] rounded-full bg-subtle"
                              />
                              <span className="font-semibold text-subtle">{n.date}</span>
                            </span>
                            <span className="line-clamp-3 text-lg leading-[1.35] font-bold text-ink max-tab:text-base tab:max-lap:text-base transition-colors duration-150 group-hover:text-grad group-focus-visible:text-grad">
                              {newsTitle(n.title)}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Hamkorlar: telefon va planshetda ikki qatorli cheksiz lenta, kompyuterda to'r */}
        {partners.docs.length > 0 && (
          <section className="wrap section max-tab:pt-8">
            <>
              {/* Kompyuter: bitta qatorli lenta, chetlari so'nadi; bir xil kartalar (logotip, mamlakat,
                to'liq nom), bosilganda memorandum PDF; kursor yoki fokusda to'xtaydi */}
              <div className="flex flex-col gap-10 max-tab:gap-6">
                <div className="flex items-end justify-between gap-10">
                  <div className="flex flex-col gap-3">
                    <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                      {t('home.partnersEyebrow')}
                    </span>
                    <h2 className="h2">{t('home.partnersTitle')}</h2>
                    <p className="m-0 max-w-[62ch] text-[17px] leading-relaxed text-pretty text-muted max-tab:text-base">
                      {t('home.partnersLead', {
                        countries: new Set(
                          partners.docs
                            .map((p) => (p.country ?? '').split(',')[0].trim())
                            .filter(Boolean),
                        ).size,
                        count: partners.docs.length,
                      })}
                    </p>
                  </div>
                  <Link href="/xalqaro" className="link-more min-h-11 max-tab:hidden">
                    {t('home.partnersAll')}
                    <ArrowRight size={18} />
                  </Link>
                </div>
                {/* Telefon: ro'yxat — logotip, nom, mamlakat; memorandum bo'lsa strelka bilan PDF ochiladi */}
                <ul className="m-0 list-none border-b border-line2 p-0 tab:hidden">
                  {partners.docs.map((p) => {
                    const logo = mediaUrl(p.logo)
                    const body = (
                      <>
                        <span className="flex size-[52px] flex-none items-center justify-center rounded-xl border border-line bg-paper">
                          {logo ? (
                            <Image
                              src={logo}
                              alt=""
                              width={36}
                              height={36}
                              unoptimized
                              className="size-9 object-contain"
                            />
                          ) : (
                            <span className="text-base font-bold text-accent">
                              {partnerMark(p.name)}
                            </span>
                          )}
                        </span>
                        <span className="flex flex-1 flex-col gap-0.5">
                          <span className="text-[15px] leading-snug font-semibold text-ink">
                            {p.name}
                          </span>
                          {p.country && <span className="text-[13px] text-muted">{p.country}</span>}
                        </span>
                        {p.url && (
                          <span aria-hidden="true" className="flex-none text-accent">
                            <ArrowRight size={18} />
                          </span>
                        )}
                      </>
                    )
                    return (
                      <li key={p.id} className="border-t border-line2">
                        {p.url ? (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="press flex items-center gap-3.5 py-3.5"
                          >
                            {body}
                          </a>
                        ) : (
                          <div className="flex items-center gap-3.5 py-3.5">{body}</div>
                        )}
                      </li>
                    )
                  })}
                </ul>
                <Link href="/xalqaro" className="link-more -mt-4 min-h-11 self-start tab:hidden">
                  {t('home.partnersAll')}
                  <ArrowRight size={18} />
                </Link>
                <div className="max-tab:hidden">
                  <PartnersMarquee
                    logos
                    label={t('home.partnersTitle')}
                    items={partners.docs.map((p) => ({
                      id: p.id,
                      name: p.name,
                      logo: mediaUrl(p.logo),
                      url: p.url || null,
                      country: p.country,
                      wide:
                        typeof p.logo === 'object' &&
                        !!p.logo?.width &&
                        !!p.logo?.height &&
                        p.logo.width / p.logo.height >= 2.5,
                    }))}
                  />
                </div>
              </div>
            </>
          </section>
        )}

        {/* Ko'p beriladigan savollar (misoldagidek): chapda sarlavha va qizil "savol qoldiring" bloki,
          o'ngda raqamlangan savol-javoblar */}
        {faq.docs.length > 0 && (
          <section id="faq" className="wrap section scroll-mt-6 max-tab:scroll-mt-24 max-tab:pt-8">
            {/* Kompyuter: chapda (440px) sarlavha qismi va pastda tekis qizil karta, o'ngda savollar
              (birinchisi ochiq) va "Qabul bo'limi →"; ikkala ustun bir xil balandlikda tugaydi */}
            <div className="grid lap:grid-cols-[400px_minmax(0,1fr)] items-stretch gap-16 max-lap:gap-6 nav:grid-cols-[440px_minmax(0,1fr)] nav:gap-20">
              <div className="flex flex-col gap-8 max-lap:contents">
                <div className="flex flex-col gap-3">
                  <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                    {t('home.faqTag')}
                  </span>
                  <h2 className="h2">{t('home.faqHeading')}</h2>
                  <p className="m-0 text-[17px] leading-relaxed text-pretty text-muted max-tab:text-base">
                    {t('home.faqLead')}
                  </p>
                </div>
                {/* Telefon: qizil karta o'rniga telefon raqamli kichik karta va butun kenglikdagi ariza tugmasi */}
                <div className="flex flex-col gap-3 tab:hidden max-lap:order-last">
                  {site.phone && (
                    <a
                      href={telHref(site.phone)}
                      className="press flex items-center gap-3.5 rounded-[10px] border border-line p-4"
                    >
                      <span
                        aria-hidden="true"
                        className="flex size-11 flex-none items-center justify-center rounded-xl bg-grad text-white"
                      >
                        <PhoneIcon size={18} />
                      </span>
                      <span className="flex flex-col gap-0.5">
                        <span className="text-[15px] font-bold text-ink">
                          {t('home.faqAskTitle')}
                        </span>
                        <span className="text-[15px] font-bold text-accent">{site.phone}</span>
                      </span>
                    </a>
                  )}
                  <a
                    href="#ariza"
                    className="press flex h-[52px] items-center justify-center gap-2.5 rounded-xl bg-grad text-[15px] font-bold text-white"
                  >
                    {t('home.applyNow')}
                    <ArrowRight size={18} />
                  </a>
                </div>
                <div className="mt-auto flex flex-col gap-5 rounded-[10px] bg-grad p-8 text-white max-lap:order-last max-tab:hidden">
                  <div className="flex flex-col gap-2.5">
                    <h3 className="m-0 text-2xl leading-[1.25] font-bold">
                      {t('home.faqAskTitle')}
                    </h3>
                    <p className="m-0 text-base leading-relaxed text-white/90">
                      {t('home.faqAskText')}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <a
                      href="#ariza"
                      className="flex h-[52px] items-center justify-center gap-2.5 rounded-xl bg-white text-[15px] font-bold text-[#b3132b] transition-colors duration-150 ease-out hover:bg-tint"
                    >
                      <span className="text-grad">{t('home.applyNow')}</span>
                      <ArrowRight size={18} />
                    </a>
                    {site.phone && (
                      <a
                        href={telHref(site.phone)}
                        className="flex h-[52px] items-center justify-center gap-2.5 rounded-xl border border-white/40 text-[15px] font-bold text-white transition-colors duration-150 ease-out hover:border-white hover:bg-white/10"
                      >
                        <PhoneIcon size={18} />
                        {site.phone}
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-col">
                <FaqAccordionDesktop
                  items={faq.docs.map((f) => ({
                    id: f.id,
                    question: f.question,
                    answer: f.answer ?? '',
                  }))}
                />
                <Link
                  href="/qabul"
                  className="mt-6 inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-bold text-grad transition-colors duration-150 ease-out hover:text-accent-ink max-tab:hidden"
                >
                  {t('home.faqMore')}
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </section>
        )}

        <div>
          <ApplySection locale={locale} />
        </div>

        {/* Foydali havolalar (karsu.uz kabi): ariza bo'limidan keyin */}
        {usefulLinks.length > 0 && (
          <section className="wrap section max-tab:pt-8">
            <LinksCarousel
              eyebrow={t('home.linksEyebrow')}
              title={t('home.usefulLinks')}
              items={usefulLinks}
            />
          </section>
        )}
      </div>
    </>
  )
}
