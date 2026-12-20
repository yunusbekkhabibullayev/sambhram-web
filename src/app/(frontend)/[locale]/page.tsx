import Image from 'next/image'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NewsRow } from '@/components/cards'
import { type CarouselImage } from '@/components/client/ImageCarousel'
import { type LinkItem, LinksCarousel } from '@/components/client/LinksCarousel'
import { FaqAccordion, FaqAccordionDesktop } from '@/components/client/FaqAccordion'
import { ProgramsTabs } from '@/components/client/ProgramsTabs'
import { PartnersMarquee } from '@/components/client/PartnersMarquee'
import { Typewriter } from '@/components/client/Typewriter'
import { HeroSlider } from '@/components/HeroSlider'
import { MobileHome } from '@/components/MobileHome'
import { ApplySection } from '@/components/ApplySection'
import { ArrowRight, PhoneIcon } from '@/components/icons'
import { NEWS_CATEGORIES } from '@/collections/content'
import { CmsImage } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaAlt, mediaUrl } from '@/lib/cms'
import { displayTitle, localizePrice, telHref } from '@/lib/format'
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
  const aboutFacts = [1, 2, 3].map((n) => ({
    value: t(`home.aboutFact${n}Value`),
    label: t(`home.aboutFact${n}Label`),
  }))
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

  return (
    <>
      {/* Bosh sahifaning yagona h1 i (ko'rinmaydi): slayd sarlavhalari h2 */}
      <h1 className="sr-only">{t('header.brandName')}</h1>
      {/* Telefon (≤720px): karsu.uz uslubidagi alohida bosh sahifa */}
      <MobileHome
        t={t}
        news={newsItems}
        stats={stats}
        programs={programs.docs.map((p) => ({
          slug: p.slug ?? String(p.id),
          title: p.title,
          degree: p.degree,
          level: p.level,
          years: p.years,
          price: p.price ? localizePrice(p.price, t('common.pricePerYear')) : null,
          summary: p.summary,
        }))}
        rector={rector ? { name: rector.name, photo: rector.photo } : null}
        quote={quote}
        partners={partners.docs.map((p) => ({
          id: p.id,
          name: p.name,
          country: p.country,
          kind: p.kind,
          url: p.url || null,
          logo: mediaUrl(p.logo),
        }))}
        faq={faq.docs.map((f) => ({ id: f.id, question: f.question, answer: f.answer ?? '' }))}
        phone={site.phone}
        links={usefulLinks}
        about={{
          paragraphs: aboutParagraphs,
          images: aboutImages,
        }}
      />
      {/* Planshet va kompyuter: bo'limlar tartibi misol saytdagidek: hero → qabul → biz haqimizda →
          raqamlar → rektor → yo'nalishlar → yangiliklar → hamkorlar → savollar → ariza → foydali havolalar */}
      <div className="flex flex-col max-tab:hidden">
        <section className="wrap pt-4 max-tab:order-1 max-tab:px-0 max-tab:pt-0">
          <HeroSlider slides={slides} />
        </section>

        {/* Qabul banneri (telefonda ko'rsatilmaydi) */}
        {admission.isOpen && (
          <section className="wrap section max-tab:hidden">
            <div className="box flex flex-wrap items-center justify-between gap-7 rounded-[28px] bg-accent text-white">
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

        {/* Biz haqimizda: chapda belgi, sarlavha, bitta abzats, uchta fakt va tugmalar; o'ngda bitta statik rasm.
            Karusel yo'q — sahifada faqat hero harakatlanadi. Ikkinchi abzatsdagi raqamlar "Universitet raqamlarda"da bor. */}
        {aboutParagraphs.length > 0 && (
          <section className="wrap section grid lap:grid-cols-[440px_minmax(0,1fr)] items-stretch gap-14 max-tab:hidden nav:grid-cols-[520px_minmax(0,1fr)] nav:gap-20">
            {/* Kompyuter: rasm chapda (rektor bo'limida o'ngda — navbatma-navbat), o'ngda belgi,
              universitet nomi, bitta gaplik lead, uch qatorli faktlar va to'liq qizil tugma */}
            <figure className="relative m-0 min-h-[520px] overflow-hidden bg-soft nav:min-h-[560px]">
              {aboutImage && (
                <Image
                  src={aboutImage.src}
                  alt={aboutImage.alt}
                  fill
                  sizes="520px"
                  className="object-cover object-[62%_50%] contrast-[1.06] saturate-[1.08]"
                />
              )}
              <span className="absolute bottom-0 left-0 flex items-center gap-2.5 bg-white px-[18px] py-3.5">
                <b className="text-[28px] leading-none font-extrabold tracking-[-0.02em] text-accent tabular-nums">
                  2021
                </b>
                <span className="max-w-[90px] text-[13px] leading-[1.3] font-semibold text-[#374151]">
                  {t('home.aboutSince')}
                </span>
              </span>
            </figure>
            <div className="flex flex-col justify-center gap-7">
              <div className="flex flex-col gap-3.5">
                <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                  {t('home.aboutTitle')}
                </span>
                <h2 className="m-0 text-[40px] leading-[1.1] font-extrabold tracking-[-0.025em] text-ink nav:text-[44px]">
                  {t('home.aboutName')}
                </h2>
              </div>
              <p className="m-0 max-w-[40ch] text-[20px] leading-[1.55] font-semibold text-pretty text-[#1F2937]">
                {t('home.aboutLead')}
              </p>
              <dl className="m-0 border-b border-line">
                {aboutRows.map((r) => (
                  <div
                    key={r.label}
                    className="grid grid-cols-[150px_minmax(0,1fr)] gap-6 border-t border-line py-4"
                  >
                    <dt className="pt-[3px] text-xs font-extrabold tracking-[.08em] text-[#6B7280] uppercase">
                      {r.label}
                    </dt>
                    <dd className="m-0 flex flex-col gap-[3px]">
                      <b className="text-[17px] font-bold text-ink">{r.value}</b>
                      <span className="text-sm text-[#6B7280]">{r.note}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap items-center gap-6">
                <Link
                  href="/universitet"
                  className="press flex h-[52px] items-center gap-2.5 rounded-xl bg-accent px-6 text-[15px] font-bold text-white shadow-[0_6px_14px_-6px_rgba(179,19,43,.5)] transition-colors duration-150 ease-out hover:bg-[#8F0F22]"
                >
                  {t('home.aboutMore')}
                  <ArrowRight size={18} />
                </Link>
                <Link
                  href="/universitet#rahbariyat"
                  className="flex min-h-11 items-center text-[15px] font-bold text-accent transition-colors duration-150 ease-out hover:text-[#8F0F22]"
                >
                  {t('home.aboutLeadership')} ›
                </Link>
              </div>
            </div>
          </section>
        )}
        {aboutParagraphs.length > 0 && (
          <section className="wrap section grid gap-10 max-tab:hidden tab:hidden lap:grid-cols-[minmax(0,1fr)_480px] lap:gap-12 nav:grid-cols-[minmax(0,1fr)_560px] nav:gap-[72px]">
            <div className="flex flex-col gap-6 lap:py-2">
              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                  {t('home.aboutEyebrow')}
                </span>
                <h2 className="h2">{t('home.aboutTitle')}</h2>
              </div>
              <p className="m-0 max-w-[62ch] text-lg leading-[1.65] text-pretty text-[#374151] lap:text-[19px]">
                {aboutParagraphs[0]}
              </p>
              <dl className="m-0 mt-2 grid grid-cols-3 gap-7">
                {aboutFacts.map((f, i) => (
                  <div
                    key={i}
                    className={`flex flex-col gap-2 border-t-2 pt-5 ${i === 0 ? 'border-accent' : 'border-line'}`}
                  >
                    <dt
                      className={`text-2xl leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums ${i === 0 ? 'text-accent' : 'text-ink'}`}
                    >
                      {f.value}
                    </dt>
                    <dd className="m-0 text-[15px] leading-[1.45] text-body">{f.label}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto flex flex-wrap items-center gap-6 pt-3">
                <Link
                  href="/universitet"
                  className="press flex h-[52px] items-center gap-2.5 rounded-xl border-[1.5px] border-accent pr-[22px] pl-[26px] text-base font-extrabold text-accent transition-colors duration-150 ease-out hover:bg-[#FDF0F2]"
                >
                  {t('home.aboutMore')}
                  <ArrowRight size={18} />
                </Link>
                <Link
                  href="/universitet#rahbariyat"
                  className="flex min-h-11 items-center text-[15px] font-bold text-[#374151] transition-colors duration-150 ease-out hover:text-accent"
                >
                  {t('home.aboutLeadership')} ›
                </Link>
              </div>
            </div>
            {aboutImage && (
              <figure className="relative m-0 overflow-hidden bg-soft max-lap:aspect-video lap:min-h-[480px]">
                <Image
                  src={aboutImage.src}
                  alt={aboutImage.alt}
                  fill
                  sizes="(max-width: 1100px) 100vw, 560px"
                  className="object-cover"
                />
              </figure>
            )}
          </section>
        )}

        {/* Raqamlar: katta karta + ikkinchi karta, ostida uchta karta.
          Hamma kartada raqam, chiziqcha va izoh tepadan bir xil joyda turadi */}
        {/* Kompyuter: chapda qizil karta (talabalar, o'qituvchilar), o'ngda ikki oq karta
          (fakultetlar ro'yxati, darajasi bo'yicha dasturlar). Raqam va birlik bir qatorda */}
        {statMain && (
          <section className="wrap section flex flex-col gap-10 max-tab:hidden">
            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                {t('home.statsEyebrow')}
              </span>
              <h2 className="h2">{t('home.stats')}</h2>
              <p className="m-0 max-w-[60ch] text-[17px] leading-relaxed text-pretty text-[#4B5563]">
                {t('home.statsLead')}
              </p>
            </div>
            <div className="grid grid-cols-[7fr_5fr] gap-5">
              <div
                data-reveal
                className="flex flex-col gap-9 rounded-2xl bg-accent p-8 text-white lap:p-11 lap:pb-10"
              >
                <div className="flex flex-col gap-3">
                  {(() => {
                    const l = statList(statMain.label)
                    return (
                      <>
                        <p className="m-0 flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                          <span
                            data-countup
                            className="inline-block text-[96px] leading-[.9] font-extrabold tracking-[-0.04em] tabular-nums"
                          >
                            {statMain.value}
                          </span>
                          {l && <span className="text-[22px] font-bold">{l.unit}</span>}
                        </p>
                        <p className="m-0 max-w-[44ch] text-[19px] leading-[1.55] text-white/90">
                          {l ? l.items.join(', ') : cap(statMain.label)}
                        </p>
                      </>
                    )
                  })()}
                </div>
                {statPeople.length > 0 && (
                  <div className="mt-auto grid grid-cols-2 gap-7 border-t border-white/25 pt-7">
                    {statPeople.map((s, i) => (
                      <div key={s.id} className="flex flex-col gap-2">
                        <span
                          data-countup
                          className="inline-block text-5xl leading-none font-extrabold tracking-[-0.03em] tabular-nums"
                        >
                          {s.value}
                        </span>
                        <span className="text-[16px] leading-normal text-white/85">
                          {cap(s.label)}
                        </span>
                        {i === 1 && statShare > 0 && (
                          <span className="mt-1 flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25"
                            >
                              <span
                                className="block h-full rounded-full bg-white"
                                style={{ width: `${statShare}%` }}
                              />
                            </span>
                            <span className="flex-none text-[13px] font-bold text-white/90 tabular-nums">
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
                <div className="flex flex-col gap-5 [&>*:last-child]:flex-1">
                  {statLists.map((s) => {
                    const grouped = s.items.every((x) => programLevel.has(x))
                    return (
                      <div
                        key={s.id}
                        data-reveal
                        className="flex flex-col gap-3 rounded-2xl border border-line bg-white px-8 pt-7 pb-5"
                      >
                        <p className="m-0 flex items-baseline gap-3">
                          <span
                            data-countup
                            className="inline-block text-5xl leading-none font-extrabold tracking-[-0.03em] text-accent tabular-nums"
                          >
                            {s.value}
                          </span>
                          <span className="text-lg font-bold text-ink">{s.unit}</span>
                        </p>
                        {grouped ? (
                          <div className="flex flex-col gap-2.5">
                            {(['bachelor', 'master'] as const).map((lv) => {
                              const list = s.items.filter((x) => programLevel.get(x) === lv)
                              return list.length > 0 ? (
                                <div key={lv} className="flex flex-wrap items-center gap-2">
                                  <span className="w-[108px] text-xs font-bold tracking-[.06em] text-muted uppercase">
                                    {t(lv === 'master' ? 'common.master' : 'common.bachelor')}
                                  </span>
                                  {list.map((x) => (
                                    <span
                                      key={x}
                                      className="inline-flex h-[34px] items-center rounded-lg border border-line bg-soft px-3 text-sm font-bold text-ink"
                                    >
                                      {x}
                                    </span>
                                  ))}
                                </div>
                              ) : null
                            })}
                          </div>
                        ) : (
                          <ol className="m-0 list-none border-b border-line p-0">
                            {s.items.map((x, i) => (
                              <li
                                key={x}
                                className="flex items-center gap-2.5 border-t border-line py-2 text-[15px] font-semibold text-[#374151]"
                              >
                                <span className="w-[22px] font-bold text-accent tabular-nums">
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

        {stats.length > 0 && (
          <section className="wrap section max-tab:order-4 max-tab:pt-8 tab:hidden">
            <h2 className={`h2 mb-6 max-tab:mb-3.5 ${h2m}`}>{t('home.stats')}</h2>
            {/* Telefonda har bir raqam alohida karta (hammasi bir xil balandlikda): chapda raqam, o'ngda izoh */}
            <div className="grid grid-cols-2 gap-3 tab:gap-5 lap:grid-cols-6 max-tab:auto-rows-fr max-tab:grid-cols-1 max-tab:gap-2.5">
              {stats.map((s, i) => {
                const big = i === 0
                const top = i < 2
                // Planshetda: katta karta to'liq qator, qolganlari ikki ustunda (toq oxirgisi to'liq qator).
                // Kompyuterda: 6 ustunli to'r, katta karta 4 ustun, qolganlari 2 ustundan
                const last = i === stats.length - 1 && (stats.length - 1) % 2 === 1
                const span = big
                  ? 'col-span-2 lap:col-span-4'
                  : last
                    ? 'col-span-2 lap:col-span-2'
                    : 'col-span-2 tab:col-span-1 lap:col-span-2'
                return (
                  <div
                    key={s.id}
                    data-reveal
                    className={`flex flex-col gap-3 rounded-3xl p-6 tab:gap-4 tab:p-8 max-tab:col-span-1 max-tab:flex-row max-tab:items-center max-tab:gap-4 max-tab:rounded-[20px] max-tab:bg-white max-tab:bg-none max-tab:px-[18px] max-tab:py-4 ${span} ${
                      big
                        ? 'bg-[linear-gradient(120deg,#f3f4f7_0%,#eef0f4_55%,color-mix(in_srgb,var(--accent)_9%,#f3f4f7)_100%)] tab:min-h-[250px] tab:pt-12'
                        : top
                          ? 'bg-soft tab:min-h-[200px] tab:pt-10 lap:min-h-[250px] lap:pt-12'
                          : 'bg-soft tab:min-h-[200px] tab:pt-10'
                    }`}
                  >
                    <div
                      data-countup
                      className={`leading-none font-extrabold tracking-tight text-accent max-tab:min-w-[104px] max-tab:flex-none max-tab:text-[30px] max-tab:whitespace-nowrap ${big ? 'text-[48px] tab:text-[72px]' : top ? 'text-[40px] tab:text-[52px] lap:text-[72px]' : 'text-[38px] tab:text-[52px]'}`}
                    >
                      {s.value}
                    </div>
                    <span
                      aria-hidden="true"
                      className="block h-[3px] w-14 rounded-full bg-accent max-tab:hidden tab:w-[70px]"
                    />
                    <div
                      className={`text-[17px] leading-normal text-body max-tab:text-sm max-tab:leading-[1.4] max-tab:font-medium max-tab:text-muted tab:text-lg lap:text-xl ${big ? 'max-w-[460px]' : ''}`}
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
                    className="size-16 flex-none rounded-full [&_img]:object-top"
                    sizes="64px"
                  />
                  <span className="flex flex-col gap-0.5">
                    <span className="text-lg leading-tight font-extrabold">{rector.name}</span>
                    <span className="text-[15px] font-medium text-subtle">
                      {t('home.rectorRole')}
                    </span>
                  </span>
                </figcaption>
              )}
            </figure>
            {/* Kompyuter: "Rektor murojaati" belgisi, kichik qizil qo'shtirnoq, iqtibos ekranga kirganda
              harfma-harf yoziladi (qizil gradient, miltillovchi kursor — planshetdagidek); matn bloki rasm balandligiga cho'ziladi va pastda chiziq ustida
              imzo hamda "Rahbariyat" havolasi turadi. Portret 16px burchak, rektor ramka markazida */}
            <div className="grid lap:grid-cols-[minmax(0,1fr)_400px] items-stretch gap-14 max-tab:hidden nav:grid-cols-[minmax(0,1fr)_460px] nav:gap-20">
              <div data-reveal className="flex flex-col justify-between gap-10 py-2">
                <div className="flex flex-col gap-7">
                  <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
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
                    <blockquote className="m-0 text-4xl leading-[1.22] font-bold tracking-[-0.02em] text-balance text-ink nav:text-[40px] nav:leading-[1.2]">
                      <Typewriter
                        text={quoteHead}
                        className="bg-[linear-gradient(90deg,#e11d3d_0.07%,#7e1022_78.51%)] bg-clip-text text-transparent"
                      />
                    </blockquote>
                  )}
                  {quoteRest && (
                    <p className="m-0 max-w-[58ch] text-lg leading-[1.65] text-[#4B5563] nav:text-xl">
                      {quoteRest}
                    </p>
                  )}
                </div>
                {rector && (
                  <div className="flex items-center justify-between gap-6 border-t border-line pt-6">
                    <span className="flex flex-col gap-1">
                      <span className="text-lg leading-tight font-bold text-ink">
                        {rector.name}
                      </span>
                      <span className="text-[15px] text-[#6B7280]">{t('home.rectorRole')}</span>
                    </span>
                    <Link
                      href="/universitet#rahbariyat"
                      className="flex min-h-11 flex-none items-center text-[15px] font-bold text-accent transition-colors duration-150 ease-out hover:text-[#8F0F22]"
                    >
                      {t('home.aboutLeadership')} ›
                    </Link>
                  </div>
                )}
              </div>
              <div data-reveal>
                <CmsImage
                  media={rector?.photo}
                  dark
                  label={rector?.name ?? ''}
                  className="h-full min-h-[460px] rounded-2xl bg-[#2a211c] nav:min-h-[500px] [&_img]:object-[42%_30%]"
                  sizes="460px"
                />
              </div>
            </div>
            <div className="grid items-stretch gap-8 max-tab:hidden tab:hidden tab:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lap:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lap:gap-12">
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
                      className="bg-[linear-gradient(90deg,#e11d3d_0.07%,#7e1022_78.51%)] bg-clip-text text-transparent"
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
              <div data-reveal className="mx-auto w-full max-w-[400px] tab:max-w-none">
                <CmsImage
                  media={rector?.photo}
                  dark
                  label={rector?.name ?? ''}
                  className="aspect-[4/5] rounded-[28px] bg-[#2a211c] tab:aspect-auto tab:h-full tab:min-h-[420px] lap:min-h-[480px]"
                  sizes="(max-width: 1100px) 400px, 560px"
                />
              </div>
            </div>
          </section>
        )}

        {/* Ta'lim yo'nalishlari (misoldagi "Ta'lim dasturi" kabi): chapda sarlavha, o'ngda izoh;
          kulrang kartalar, ustiga kelganda yo'nalish rasmi ochiladi va matn oqaradi */}
        <section id="dasturlar" className="wrap section max-tab:order-5 max-tab:pt-8">
          {/* Kompyuter: belgi, sarlavha va bir gaplik izoh, o'ngda "Barcha dasturlar"; ostida dasturlar
            ro'yxati — kod, nom va tavsif, muddat, o'q. Hover: qator och pushti, o'q qizil */}
          <div className="flex flex-col gap-10 max-tab:hidden">
            <div className="flex items-end justify-between gap-10">
              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                  {t('home.programsEyebrow')}
                </span>
                <h2 className="h2">{t('home.programsHeading')}</h2>
                <p className="m-0 max-w-[62ch] text-[17px] leading-relaxed text-pretty text-[#4B5563]">
                  {t('home.programsIntro', {
                    bachelor: programs.docs.filter((p) => p.level !== 'master').length,
                    master: programs.docs.filter((p) => p.level === 'master').length,
                  })}
                </p>
              </div>
              <Link
                href="/talim"
                className="flex min-h-11 flex-none items-center gap-2 text-[15px] font-bold text-accent transition-colors duration-150 ease-out hover:text-[#8F0F22]"
              >
                {t('home.programsAll')}
                <ArrowRight size={18} />
              </Link>
            </div>
            <ul className="m-0 list-none border-b border-line p-0">
              {programs.docs.map((p) => (
                <li key={p.id} className="border-t border-line">
                  <Link
                    href={`/talim/${p.slug}`}
                    className="group grid grid-cols-[96px_minmax(0,1fr)_44px] items-center gap-6 px-5 py-6 lap:grid-cols-[150px_minmax(0,1fr)_200px_44px] lap:gap-8 transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#FBF1F3] focus-visible:bg-[#FBF1F3]"
                  >
                    <span className="text-[22px] font-extrabold tracking-[-0.01em] text-accent">
                      {p.degree}
                    </span>
                    <span className="flex flex-col gap-1.5">
                      <span className="text-xl leading-snug font-bold text-ink">{p.title}</span>
                      {p.summary && (
                        <span className="text-[15px] leading-normal text-[#4B5563]">
                          {p.summary}
                        </span>
                      )}
                    </span>
                    <span className="flex flex-col gap-0.5 max-lap:hidden">
                      <span className="text-base font-bold text-ink tabular-nums">
                        {p.years} {t('common.years')}
                      </span>
                      <span className="text-sm text-[#6B7280]">
                        {p.level === 'master' ? t('common.master') : t('common.bachelor')} ·{' '}
                        {t('home.programsForm')}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex size-11 items-center justify-center rounded-xl bg-soft text-ink transition-colors duration-150 group-hover:bg-accent group-hover:text-white group-focus-visible:bg-accent group-focus-visible:text-white"
                    >
                      <ArrowRight size={18} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="mb-8 grid items-start gap-4 max-tab:mb-3.5 max-tab:flex max-tab:items-center max-tab:justify-between tab:hidden">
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
                price: p.price ? localizePrice(p.price, t('common.pricePerYear')) : null,
              }))}
              labels={{
                bachelor: t('common.bachelor'),
                master: t('common.master'),
                years: t('common.years'),
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3 max-tab:hidden tab:gap-4 tab:hidden">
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
                      className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 after:absolute after:inset-0 after:bg-[linear-gradient(rgba(10,10,11,.25),rgba(10,10,11,.45)_45%,rgba(10,10,11,.72))]"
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
                      className="absolute inset-0 -z-10 bg-accent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    />
                  )}
                  <span className="absolute top-4 left-4 rounded-full border border-line bg-white/70 px-3 py-1 text-xs font-bold tracking-[.04em] text-accent transition-colors group-hover:border-white group-hover:bg-white/15 group-hover:text-white tab:top-5 tab:left-5 lap:top-6 lap:left-6">
                    {p.degree}
                  </span>
                  <h3 className="m-0 text-base leading-[1.3] font-bold transition-transform tab:text-lg duration-200 lap:text-[22px] [@media(hover:hover)]:group-hover:-translate-y-1">
                    {p.title}
                  </h3>
                  <div className="mt-4 flex flex-col text-base leading-[1.3] font-bold text-subtle tab:mt-6 tab:text-[22px] transition-[transform,color] duration-200 group-hover:text-white [@media(hover:hover)]:group-hover:-translate-y-1.5">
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
            {/* Kompyuter: belgi, sarlavha, izoh va "Barcha yangiliklar →"; chapda asosiy yangilik
              (rasm 16:10, turkum · sana, sarlavha, qisqa mazmun), o'ngda 4 ta qator ustun balandligiga teng taqsimlanadi */}
            <div className="flex flex-col gap-10 max-tab:hidden">
              <div className="flex items-end justify-between gap-10">
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                    {t('home.newsEyebrow')}
                  </span>
                  <h2 className="h2">{t('home.newsHeading')}</h2>
                  <p className="m-0 max-w-[62ch] text-[17px] leading-relaxed text-pretty text-[#4B5563]">
                    {t('home.newsLead')}
                  </p>
                </div>
                <Link
                  href="/yangiliklar"
                  className="flex min-h-11 flex-none items-center gap-2 text-[15px] font-bold text-accent transition-colors duration-150 ease-out hover:text-[#8F0F22]"
                >
                  {t('news.allNews')}
                  <ArrowRight size={18} />
                </Link>
              </div>
              <div className="grid lap:grid-cols-[minmax(0,1fr)_440px] items-stretch gap-12 nav:grid-cols-[minmax(0,1fr)_520px] nav:gap-14">
                <Link href={`/yangiliklar/${mainNews.slug}`} className="group flex flex-col gap-5">
                  <span className="block aspect-[16/10] overflow-hidden rounded-2xl">
                    <CmsImage
                      media={mainNews.cover}
                      size="hero"
                      label={t('common.photo')}
                      className="h-full transition-transform duration-300 ease-out [@media(hover:hover)]:group-hover:scale-[1.04]"
                      sizes="60vw"
                    />
                  </span>
                  <span className="flex flex-col gap-3">
                    <span className="flex items-center gap-2.5 text-sm font-bold">
                      <span className="text-[13px] tracking-[.06em] text-accent uppercase">
                        {mainNews.categoryLabel}
                      </span>
                      <span aria-hidden="true" className="size-[3px] rounded-full bg-[#9CA3AF]" />
                      <span className="font-semibold text-[#6B7280]">{mainNews.date}</span>
                    </span>
                    <span className="text-[30px] leading-[1.22] font-extrabold tracking-[-0.015em] text-balance text-ink transition-colors duration-150 group-hover:text-accent group-focus-visible:text-accent">
                      {newsTitle(mainNews.title)}
                    </span>
                    {mainNews.excerpt && (
                      <span className="line-clamp-2 text-[17px] leading-relaxed text-[#4B5563]">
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
                          className="group grid w-full grid-cols-[148px_minmax(0,1fr)] items-center gap-5 py-5 nav:grid-cols-[168px_minmax(0,1fr)]"
                        >
                          <span className="block aspect-[3/2] overflow-hidden rounded-xl">
                            <CmsImage
                              media={n.cover}
                              label={t('common.photo')}
                              className="h-full transition-transform duration-300 ease-out [@media(hover:hover)]:group-hover:scale-[1.04] [&_img]:object-[50%_30%]"
                              sizes="170px"
                            />
                          </span>
                          <span className="flex flex-col gap-2">
                            <span className="flex items-center gap-2.5 text-[13px] font-bold">
                              <span className="text-xs tracking-[.06em] text-accent uppercase">
                                {n.categoryLabel}
                              </span>
                              <span
                                aria-hidden="true"
                                className="size-[3px] rounded-full bg-[#9CA3AF]"
                              />
                              <span className="font-semibold text-[#6B7280]">{n.date}</span>
                            </span>
                            <span className="line-clamp-3 text-lg leading-[1.35] font-bold text-ink transition-colors duration-150 group-hover:text-accent group-focus-visible:text-accent">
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
            <div className="mb-8 flex flex-wrap items-end justify-between gap-5 max-tab:mb-3 max-tab:flex-nowrap max-tab:items-center tab:hidden">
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
              data-reveal
              aria-label={t('news.filterLabel')}
              className="-mx-4 mb-3.5 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none] tab:hidden"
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
            <div className="flex flex-wrap gap-6 max-tab:gap-3 tab:hidden">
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
                  {otherNews.slice(0, 3).map((n) => (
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

        {/* Hamkorlar: telefon va planshetda ikki qatorli cheksiz lenta, kompyuterda to'r */}
        {partners.docs.length > 0 && (
          <section className="wrap section max-tab:order-10 max-tab:pt-8">
            <>
              {/* Kompyuter: bitta qatorli lenta, chetlari so'nadi; bir xil kartalar (logotip, mamlakat,
                to'liq nom), bosilganda memorandum PDF; kursor yoki fokusda to'xtaydi */}
              <div className="flex flex-col gap-10 max-tab:hidden">
                <div className="flex items-end justify-between gap-10">
                  <div className="flex flex-col gap-3">
                    <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                      {t('home.partnersEyebrow')}
                    </span>
                    <h2 className="h2">{t('home.partnersTitle')}</h2>
                    <p className="m-0 max-w-[62ch] text-[17px] leading-relaxed text-pretty text-[#4B5563]">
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
                  <Link
                    href="/xalqaro"
                    className="flex min-h-11 flex-none items-center gap-2 text-[15px] font-bold text-accent transition-colors duration-150 ease-out hover:text-[#8F0F22]"
                  >
                    {t('home.partnersAll')}
                    <ArrowRight size={18} />
                  </Link>
                </div>
                <PartnersMarquee
                  single
                  label={t('home.partnersTitle')}
                  items={partners.docs.map((p) => ({
                    id: p.id,
                    name: p.name,
                    logo: mediaUrl(p.logo),
                    url: p.url || null,
                    country: p.country,
                  }))}
                />
              </div>
              <span className="mb-3 block text-xs font-bold tracking-[.12em] text-accent uppercase max-tab:hidden tab:hidden">
                {t('home.partnersEyebrow')}
              </span>
              <h2 className={`h2 mb-8 max-tab:mb-3.5 tab:hidden ${h2m}`}>
                {t('home.partnersTitle')}
              </h2>
              <div data-reveal className="tab:hidden">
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
            {/* Kompyuter: chapda (440px) sarlavha qismi va pastda tekis qizil karta, o'ngda savollar
              (birinchisi ochiq) va "Qabul bo'limi →"; ikkala ustun bir xil balandlikda tugaydi */}
            <div className="grid lap:grid-cols-[400px_minmax(0,1fr)] items-stretch gap-16 max-tab:hidden nav:grid-cols-[440px_minmax(0,1fr)] nav:gap-20">
              <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                    {t('home.faqTag')}
                  </span>
                  <h2 className="h2">{t('home.faqHeading')}</h2>
                  <p className="m-0 text-[17px] leading-relaxed text-pretty text-[#4B5563]">
                    {t('home.faqLead')}
                  </p>
                </div>
                <div className="mt-auto flex flex-col gap-5 rounded-2xl bg-accent p-8 text-white">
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
                      className="flex h-[52px] items-center justify-center gap-2.5 rounded-xl bg-white text-[15px] font-bold text-accent transition-colors duration-150 ease-out hover:bg-[#FBF1F3]"
                    >
                      {t('home.applyNow')}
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
                  className="mt-6 inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-bold text-accent transition-colors duration-150 ease-out hover:text-[#8F0F22]"
                >
                  {t('home.faqMore')}
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
            <div className="grid items-start gap-10 max-tab:gap-3.5 tab:hidden">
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
    </>
  )
}
