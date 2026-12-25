import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ApplySection } from '@/components/ApplySection'

import { ArrowRight, ArrowUpRight } from '@/components/icons'
import { CmsImage, Crumbs, AccentTitle, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list, mediaUrl } from '@/lib/cms'
import { dayMonth, filled, mailHref, telHref, yearWeekday } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
import { alternates, metaDesc } from '@/lib/seo'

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
    description: metaDesc(g.intro || undefined),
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
  const [t, g, partners, news, events] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('international', locale),
    list('partners', locale, { sort: 'order' }),
    list('news', locale, {
      where: { and: [{ _status: { equals: 'published' } }, { category: { equals: 'xalqaro' } }] },
      sort: '-publishedAt',
      limit: 3,
    }),
    list('events', locale, { where: { section: { equals: 'science' } }, sort: '-date' }),
  ])
  // Xalqaro anjumanlar: ilm-fan bo'limidagi tadbirlardan faqat "xalqaro" turdagilari
  const conferences = events.docs.filter((e) =>
    /xalqaro|international|междунар/i.test(`${e.kind ?? ''} ${e.title ?? ''}`),
  )
  const directions = t.raw('international.directions') as [string, string][]
  const facultyStats = t.raw('international.facultyStats') as [string, string][]
  const english = cmsHref(g.englishUrl, locale)
  const office = g.office
  const stats = g.stats ?? []
  const programs = g.programs ?? []
  const newsItems = news.docs.map((n) => toNewsItem(n, locale, t))
  // Hamkorlar davlatlari: "Xitoy, Wuxi" → "Xitoy", takrorlarsiz
  const countries = [
    ...new Set(partners.docs.map((p) => (p.country ?? '').split(',')[0].trim()).filter(Boolean)),
  ]
  const isPdfUrl = (url?: string | null) => !!url && /\.pdf($|\?)/i.test(url)

  // Kompyuter bo'limlari sarlavhasi: qizil yorliq, 40px sarlavha, 20px izoh
  const secHead = (eyebrow: string, title: string, lead?: string | null) => (
    <div className="flex flex-col gap-2.5">
      <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
        {eyebrow}
      </span>
      <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.12] font-extrabold tracking-[-.02em] max-tab:font-bold">
        {title}
      </h2>
      {lead && (
        <p className="m-0 text-xl leading-[1.6] font-medium text-subtle max-tab:text-base max-tab:font-normal">
          {lead}
        </p>
      )}
    </div>
  )
  const officeRows = [
    filled(office?.head) && { k: t('international.officeHead'), v: office!.head! },
    filled(office?.phone) && {
      k: t('international.mPhone'),
      v: office!.phone!,
      href: telHref(office!.phone!),
    },
    filled(office?.email) && {
      k: t('international.mEmail'),
      v: office!.email!,
      href: mailHref(office!.email!),
    },
    filled(office?.room) && { k: t('international.officeRoom'), v: office!.room! },
  ].filter((x): x is { k: string; v: string; href?: string } => !!x)

  return (
    <>
      {/* international-page: telefonda oq fon va yengil qalinlik (globals.css) */}
      <div className="international-page">
        {/* Kompyuter (≥1101px): chapda sarlavha, o'ngda asosiy raqamlar (2×2). Hamkorlar logotiplari
            faqat pastdagi "Hamkor universitetlar" bo'limida — takrorlanmaydi */}
        <section
          className={`wrap grid items-center gap-8 pt-6 tab:gap-14 ${stats.length ? 'tab:grid-cols-2' : ''}`}
          data-no-reveal
        >
          <div className="flex flex-col gap-[18px]">
            <Crumbs
              items={[{ label: t('common.home'), href: '/' }, { label: t('nav.international') }]}
            />
            <AccentTitle parts={t.raw('titles.international')} />
            {g.intro && (
              <p className="lead mask-lead m-0 max-w-[760px] max-tab:text-base">{g.intro}</p>
            )}
          </div>
          {stats.length > 0 && (
            <dl
              aria-label={t('international.inNumbers')}
              className="m-0 grid grid-cols-2 border-t border-l border-line"
            >
              {stats.slice(0, 4).map((x, i) => (
                <div
                  key={x.id ?? i}
                  // Telefonda faqat dastlabki ikkitasi: o'qituvchilar soni pastdagi bo'limda bor
                  className={`flex min-h-[150px] flex-col-reverse justify-end gap-2.5 border-r border-b border-line p-6 lap:p-7 max-tab:min-h-0 max-tab:p-5 ${i > 1 ? 'max-tab:hidden' : ''}`}
                >
                  {x.label && (
                    <dt className="text-base leading-[1.45] text-muted max-tab:text-[15px]">
                      {x.label}
                    </dt>
                  )}
                  <dd
                    data-countup
                    className="m-0 text-[44px] leading-none font-extrabold tracking-[-.02em] text-grad tabular-nums lap:text-[56px] max-tab:text-[32px]"
                  >
                    {x.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {/* Bo'lim haqida: chapda sarlavha va missiya/vizyon, o'ngda 01–09 faoliyat yo'nalishlari */}
        <section
          id="bolim-haqida"
          className="wrap section grid scroll-mt-6 items-start gap-16 mid:grid-cols-[5fr_7fr] mid:gap-10 lap:grid-cols-[5fr_7fr] lap:gap-16"
        >
          <div className="flex flex-col gap-8">
            {secHead(
              t('international.aboutEyebrow'),
              t('international.aboutTitle'),
              t('international.aboutLead'),
            )}
            <dl className="m-0 border-b border-line">
              {[
                [t('international.missionTitle'), t('international.missionText')],
                [t('international.visionTitle'), t('international.visionText')],
              ].map(([k, v]) => (
                <div key={k} data-reveal className="flex flex-col gap-2 border-t border-line py-5">
                  <dt className="text-[13px] font-semibold tracking-[.06em] text-grad uppercase">
                    {k}
                  </dt>
                  <dd className="m-0 text-lg leading-[1.6] text-ink max-tab:text-base">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-[13px] font-semibold tracking-[.06em] text-subtle uppercase">
              {t('international.directionsTitle')}
            </span>
            <ol className="m-0 grid list-none border-b border-line p-0 tab:grid-cols-2 tab:gap-x-8">
              {directions.map(([title, text], i) => (
                <li
                  key={title}
                  data-reveal
                  className="grid grid-cols-[40px_minmax(0,1fr)] items-start gap-3 border-t border-line py-5"
                >
                  <span
                    aria-hidden="true"
                    className="text-xl font-bold text-subtle tabular-nums max-tab:text-base"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="text-lg leading-[1.35] font-bold max-tab:text-base">
                      {title}
                    </span>
                    <span className="text-base leading-[1.55] text-muted max-tab:text-[15px]">
                      {text}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Hamkorlar: yuqorida sarlavha va davlatlar, pastda logotipli kartalar to'ri (4 ustun) */}
        {partners.docs.length > 0 && (
          <section className="wrap section flex flex-col gap-10">
            <div className="grid items-end gap-6 mid:grid-cols-[5fr_7fr] mid:gap-10 lap:grid-cols-[5fr_7fr] lap:gap-16">
              {secHead(
                t('nav.international'),
                t('international.partners'),
                t('international.partnersLead'),
              )}
              {countries.length > 0 && (
                <div className="flex flex-col gap-3 lap:items-end">
                  <span className="text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                    {t('international.countries', { count: countries.length })}
                  </span>
                  <ul className="m-0 flex list-none flex-wrap gap-2 p-0 lap:justify-end">
                    {countries.map((c) => (
                      <li
                        key={c}
                        className="inline-flex h-8 items-center rounded-lg bg-tint px-3 text-sm font-semibold max-tab:text-[13px]"
                      >
                        <span className="text-grad">{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <ul className="m-0 grid list-none gap-4 p-0 tab:grid-cols-2 mid:grid-cols-3 lap:grid-cols-4 lap:gap-5 max-tab:gap-0 max-tab:border-b max-tab:border-line">
              {partners.docs.map((p) => {
                const meta = [filled(p.country), filled(p.kind)].filter(Boolean).join(' · ')
                const inner = (
                  <>
                    {mediaUrl(p.logo) ? (
                      <CmsImage
                        media={p.logo}
                        size="thumb"
                        className="size-16 rounded-[10px] border border-line bg-white [&_img]:object-contain [&_img]:p-2 max-tab:row-span-2 max-tab:size-12 max-tab:[&_img]:p-1.5"
                        sizes="64px"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-16 items-center justify-center rounded-[10px] border border-line bg-paper text-base font-bold max-tab:row-span-2 max-tab:size-12"
                      >
                        <span className="text-grad">{monogram(p.name)}</span>
                      </span>
                    )}
                    <span className="flex flex-col gap-1.5 max-tab:min-w-0 max-tab:gap-0.5">
                      <span
                        className={`text-lg leading-[1.3] font-bold max-tab:text-base ${p.url ? 'transition-colors duration-150 ease-out group-hover:text-grad' : ''}`}
                      >
                        {p.name}
                      </span>
                      {meta && (
                        <span className="text-sm leading-[1.5] font-medium text-subtle max-tab:text-[13px]">
                          {meta}
                        </span>
                      )}
                    </span>
                    {p.url && (
                      <span className="mt-auto flex items-center gap-1.5 border-t border-line pt-4 text-sm font-bold text-grad max-tab:col-start-2 max-tab:mt-0 max-tab:border-t-0 max-tab:pt-0 max-tab:text-[13px]">
                        {isPdfUrl(p.url) ? t('international.mou') : t('international.website')}
                        <ArrowUpRight
                          size={14}
                          className="transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    )}
                  </>
                )
                const cls =
                  // Telefon: kartasiz ro'yxat qatori — logotip chapda, nom/mamlakat va havola o'ngda
                  'group flex h-full flex-col gap-5 rounded-[10px] border border-line bg-paper p-6 transition-[border-color,box-shadow] duration-200 ease-out hover:border-accent/30 hover:shadow-[0_14px_32px_-22px_rgba(10,10,11,.35)] max-tab:grid max-tab:grid-cols-[48px_minmax(0,1fr)] max-tab:items-center max-tab:gap-x-4 max-tab:gap-y-1.5 max-tab:rounded-none max-tab:border-x-0! max-tab:border-b-0! max-tab:px-0 max-tab:py-4 max-tab:shadow-none'
                return (
                  <li key={p.id} data-reveal>
                    {p.url ? (
                      <SmartLink href={p.url} className={cls}>
                        {inner}
                      </SmartLink>
                    ) : (
                      <div className={cls}>{inner}</div>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {/* Kompyuter: dasturlar — kulrang 01–03 raqamli ro'yxat, rasm bo'lsa o'ngda;
            "Bo'limga murojaat" bitta, chapda */}
        {programs.length > 0 && (
          <section className="wrap section grid mid:grid-cols-[5fr_7fr] mid:gap-10 lap:grid-cols-[5fr_7fr] lap:gap-16 items-start gap-16">
            <div className="flex flex-col gap-6">
              {secHead(
                t('nav.international'),
                t('international.programs'),
                t('international.programsLead'),
              )}
              <a href="#xalqaro-bolim" className="link-more min-h-11 self-start">
                {t('international.contactOffice')} <ArrowRight size={18} />
              </a>
            </div>
            <ol className="m-0 list-none border-b border-line p-0">
              {programs.map((p, i) => (
                <li
                  key={p.id ?? i}
                  data-reveal
                  className={`grid items-start gap-4 border-t border-line py-[22px] max-tab:gap-x-3 max-tab:gap-y-2 max-tab:py-5 ${mediaUrl(p.image) ? 'grid-cols-[40px_minmax(0,1fr)] tab:grid-cols-[56px_minmax(0,1fr)_200px] mid:max-lap:grid-cols-[40px_minmax(0,1fr)_150px]' : 'grid-cols-[40px_minmax(0,1fr)] tab:grid-cols-[56px_minmax(0,1fr)]'}`}
                >
                  <span
                    aria-hidden="true"
                    className="text-2xl font-extrabold text-subtle tabular-nums max-tab:text-base max-tab:font-bold"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {/* Telefon: izoh raqam ostidan boshlanib to'liq kenglikda */}
                  <div className="flex flex-col gap-1.5 max-tab:contents">
                    <h3 className="m-0 text-xl font-bold max-tab:text-base max-tab:font-semibold!">
                      {p.title}
                    </h3>
                    {p.text && (
                      <p className="m-0 text-base leading-[1.6] text-muted max-tab:col-span-2 max-tab:text-[15px]">
                        {p.text}
                      </p>
                    )}
                  </div>
                  {mediaUrl(p.image) && (
                    <CmsImage
                      media={p.image}
                      label={p.title}
                      className="aspect-[4/3] max-tab:col-span-2"
                      sizes="(max-width: 720px) 100vw, 200px"
                      zoom
                    />
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Xalqaro ilmiy konferensiyalar: chapda sarlavha, o'ngda sana qatorlari */}
        {conferences.length > 0 && (
          <section
            id="konferensiyalar"
            className="wrap section grid scroll-mt-6 items-start gap-16 mid:grid-cols-[5fr_7fr] mid:gap-10 lap:grid-cols-[5fr_7fr] lap:gap-16"
          >
            <div className="flex flex-col gap-6">
              {secHead(t('nav.science'), t('international.confTitle'), t('international.confLead'))}
            </div>
            <div className="border-b border-line">
              {conferences.map((e) => {
                const dm = dayMonth(e.date, locale)
                const yw = yearWeekday(e.date, locale)
                return (
                  <div
                    key={e.id}
                    data-reveal
                    className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-6 border-t border-line py-[22px] max-tab:grid-cols-[56px_minmax(0,1fr)] max-tab:items-start max-tab:gap-4 max-tab:py-5"
                  >
                    <span className="flex flex-col items-center gap-1">
                      <span className="text-[28px] leading-none font-extrabold tracking-[-.02em] text-grad tab:text-[40px] max-tab:text-[32px]">
                        {dm?.day ?? '—'}
                      </span>
                      <span className="text-[13px] font-semibold tracking-[.06em] whitespace-nowrap text-subtle uppercase max-tab:text-center max-tab:whitespace-normal">
                        {dm?.month} {yw?.year}
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-col gap-1.5">
                      {e.kind && (
                        <span className="text-[13px] font-semibold tracking-[.06em] text-grad uppercase">
                          {e.kind}
                        </span>
                      )}
                      <span className="text-xl leading-[1.35] font-bold max-tab:text-base max-tab:font-semibold!">
                        {e.title}
                      </span>
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Kompyuter: yangiliklar — eng so'nggisi katta, qolganlari rasmli qatorlar; belgisiz */}
        {newsItems.length > 0 &&
          (() => {
            const [lead, ...rest] = newsItems
            return (
              <section className="wrap section">
                <div className="mb-10 flex items-end justify-between gap-10 max-tab:mb-6 max-tab:flex-col max-tab:items-start max-tab:gap-2">
                  {secHead(
                    t('nav.international'),
                    t('international.newsTitle'),
                    t('international.newsLead'),
                  )}
                  <Link href="/yangiliklar?turkum=xalqaro" className="link-more min-h-11">
                    {t('international.allNews')} <ArrowRight size={18} />
                  </Link>
                </div>
                <div
                  className={`grid items-start gap-10 ${rest.length ? 'lap:grid-cols-[7fr_5fr]' : ''}`}
                >
                  <Link
                    href={`/yangiliklar/${lead.slug}`}
                    data-reveal
                    className="group flex flex-col gap-[18px] tab:max-lap:grid tab:max-lap:grid-cols-2 tab:max-lap:items-center tab:max-lap:gap-7"
                  >
                    <CmsImage
                      media={lead.cover}
                      size="hero"
                      zoom
                      className="aspect-video"
                      sizes="(max-width: 1280px) 58vw, 720px"
                    />
                    <div className="flex flex-col gap-2.5">
                      <span className="text-sm font-semibold text-subtle max-tab:text-[13px]">
                        {lead.date}
                      </span>
                      <h3 className="m-0 line-clamp-3 text-[28px] leading-[1.25] font-extrabold tracking-[-.01em] max-tab:text-xl max-tab:font-bold tab:max-lap:text-2xl transition-colors duration-150 ease-out group-hover:text-grad">
                        {lead.title}
                      </h3>
                      {lead.excerpt && (
                        <p className="m-0 line-clamp-2 text-[17px] leading-[1.6] text-muted max-tab:text-[15px]">
                          {lead.excerpt}
                        </p>
                      )}
                    </div>
                  </Link>
                  {rest.length > 0 && (
                    <div className="border-b border-line">
                      {rest.map((n) => (
                        <Link
                          key={n.slug}
                          href={`/yangiliklar/${n.slug}`}
                          data-reveal
                          className="group grid grid-cols-[160px_minmax(0,1fr)] items-start gap-5 border-t border-line py-[22px] max-tab:grid-cols-[112px_minmax(0,1fr)] max-tab:gap-4 max-tab:py-4 min-[1280px]:grid-cols-[200px_minmax(0,1fr)]"
                        >
                          <CmsImage media={n.cover} zoom className="aspect-[4/3]" sizes="200px" />
                          <div className="flex flex-col gap-2">
                            <span className="text-sm font-semibold text-subtle max-tab:text-[13px]">
                              {n.date}
                            </span>
                            <h3 className="m-0 line-clamp-3 text-[17px] leading-[1.4] font-bold max-tab:text-base [overflow-wrap:anywhere] transition-colors duration-150 ease-out group-hover:text-grad">
                              {n.title}
                            </h3>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )
          })()}

        {/* Xorijiy professor-o'qituvchilar: chapda matn va havola, o'ngda uchta raqam */}
        <section
          id="xorijiy-oqituvchilar"
          className="wrap section grid scroll-mt-6 items-center gap-16 mid:grid-cols-[5fr_7fr] mid:gap-10 lap:grid-cols-[5fr_7fr] lap:gap-16"
        >
          <div className="flex flex-col gap-6">
            {secHead(
              t('international.facultyEyebrow'),
              t('international.facultyTitle'),
              t('international.facultyText'),
            )}
            <Link href="/universitet/xodimlar" className="link-more min-h-11 self-start">
              {t('international.facultyLink')} <ArrowRight size={18} />
            </Link>
          </div>
          <div className="grid grid-cols-3">
            {facultyStats.map(([v, l], i) => (
              <div
                key={l}
                data-reveal
                className={`flex min-w-0 flex-col gap-2.5 ${i ? 'border-l border-line pl-4 tab:pl-7' : ''} ${i < facultyStats.length - 1 ? 'pr-4 tab:pr-7' : ''}`}
              >
                <span
                  data-countup
                  className="text-[44px] leading-none font-extrabold tracking-[-.02em] text-grad tabular-nums tab:text-[64px] max-tab:text-[32px]"
                >
                  {v}
                </span>
                <span className="text-[15px] leading-[1.5] break-words hyphens-auto text-muted tab:text-[17px] max-tab:text-[13px]">
                  {l}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Kompyuter: bo'lim bilan bog'lanish — chapda nom, matn va tugmalar, o'ngda aloqa qatorlari
            (gradient karta o'rniga) */}
        <section
          id="xalqaro-bolim"
          className="wrap section grid scroll-mt-6 mid:grid-cols-[5fr_7fr] mid:gap-10 lap:grid-cols-[5fr_7fr] lap:gap-16 items-start gap-16"
        >
          <div className="flex flex-col gap-6">
            {secHead(t('international.contactEyebrow'), t('international.office'), g.foreignNote)}
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <Link href="/qabul" className="link-more min-h-11">
                {t('international.admissionRules')} <ArrowRight size={18} />
              </Link>
              {english && (
                <SmartLink href={english} className="link-more min-h-11">
                  {t('international.english')}
                  <ArrowUpRight size={18} />
                </SmartLink>
              )}
            </div>
          </div>
          {officeRows.length > 0 && (
            <dl className="m-0 border-b border-line">
              {officeRows.map((r) => (
                <div
                  key={r.k}
                  data-reveal
                  className="grid grid-cols-[180px_minmax(0,1fr)] mid:max-lap:grid-cols-[112px_minmax(0,1fr)] items-baseline gap-6 border-t border-line py-5 max-tab:grid-cols-1 max-tab:gap-1 max-tab:py-4"
                >
                  <dt className="text-[13px] font-semibold tracking-[.06em] text-subtle uppercase">
                    {r.k}
                  </dt>
                  {/* Telefon: yorliq tepada, qiymat to'liq kenglikda */}
                  <dd className="m-0 text-xl font-bold [overflow-wrap:anywhere] max-tab:text-base max-tab:font-semibold!">
                    {r.href ? (
                      <a
                        href={r.href}
                        className="transition-colors duration-150 ease-out hover:text-grad max-tab:inline-flex max-tab:min-h-11 max-tab:items-center"
                      >
                        {r.v}
                      </a>
                    ) : (
                      r.v
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <ApplySection locale={locale} />
      </div>
    </>
  )
}
