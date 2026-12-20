import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ApplySection } from '@/components/ApplySection'
import { NewsCard } from '@/components/cards'
import { MobileInternational } from '@/components/MobileInternational'
import { NumbersBlock, RED_GRADIENT } from '@/components/NumbersBlock'
import { ArrowRight, ArrowUpRight, DocIcon, MailIcon, PhoneIcon, PinIcon } from '@/components/icons'
import { CmsImage, Crumbs, AccentTitle, PageHero, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list, mediaUrl } from '@/lib/cms'
import { filled, mailHref, telHref } from '@/lib/format'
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
  const newsItems = news.docs.map((n) => toNewsItem(n, locale, t))
  // Hamkorlar davlatlari: "Xitoy, Wuxi" → "Xitoy", takrorlarsiz
  const countries = [
    ...new Set(partners.docs.map((p) => (p.country ?? '').split(',')[0].trim()).filter(Boolean)),
  ]
  const isPdfUrl = (url?: string | null) => !!url && /\.pdf($|\?)/i.test(url)

  // Kompyuter bo'limlari sarlavhasi: qizil yorliq, 40px sarlavha, 20px izoh
  const secHead = (eyebrow: string, title: string, lead?: string | null) => (
    <div className="flex flex-col gap-2.5">
      <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">{eyebrow}</span>
      <h2 className="m-0 text-[40px] leading-[1.12] font-extrabold tracking-[-.02em]">{title}</h2>
      {lead && <p className="m-0 text-xl leading-[1.6] font-medium text-subtle">{lead}</p>}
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
        news={newsItems}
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
        {/* Planshet (721–1100px): eski ko'rinish */}
        <div className="tab:hidden">
          <PageHero
            h1={false}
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
        </div>

        {/* Kompyuter (≥1101px): chapda sarlavha, o'ngda hamkor universitetlar logotiplari devori —
            Ilm-fan sarlavhasidan (yangilik rasmi) farqli; eng so'nggi yangilik pastdagi bo'limda */}
        <section
          className={`wrap grid items-center gap-14 pt-6 max-tab:hidden ${partners.docs.length ? 'grid-cols-2' : ''}`}
          data-no-reveal
        >
          <div className="flex flex-col gap-[18px]">
            <Crumbs
              items={[{ label: t('common.home'), href: '/' }, { label: t('nav.international') }]}
            />
            <AccentTitle parts={t.raw('titles.international')} />
            {g.intro && <p className="lead m-0 max-w-[760px]">{g.intro}</p>}
          </div>
          {partners.docs.length > 0 && (
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                  {t('international.partners')}
                </span>
                {countries.length > 0 && (
                  <span className="text-sm font-semibold text-subtle">
                    {t('international.countries', { count: countries.length })}
                  </span>
                )}
              </div>
              <ul className="m-0 grid list-none grid-cols-4 border-t border-l border-line p-0">
                {partners.docs.slice(0, 8).map((p) => {
                  const country = (p.country ?? '').split(',')[0].trim()
                  const inner = (
                    <>
                      {mediaUrl(p.logo) ? (
                        <CmsImage
                          media={p.logo}
                          size="thumb"
                          label={p.name}
                          className="h-16 w-full bg-transparent [&_img]:object-contain"
                          sizes="140px"
                        />
                      ) : (
                        <span className="flex h-16 items-center text-xl font-extrabold text-accent">
                          {monogram(p.name)}
                        </span>
                      )}
                      {country && (
                        <span className="text-[13px] font-semibold text-subtle">{country}</span>
                      )}
                    </>
                  )
                  const cls =
                    'flex h-[150px] flex-col items-center justify-center gap-3 p-4 text-center'
                  return (
                    <li key={p.id} className="border-r border-b border-line" title={p.name}>
                      {p.url ? (
                        <SmartLink
                          href={p.url}
                          aria-label={p.name}
                          className={`${cls} transition-colors duration-150 ease-out hover:bg-soft`}
                        >
                          {inner}
                        </SmartLink>
                      ) : (
                        <div className={cls}>{inner}</div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </section>

        {/* Kompyuter: raqamlar teng — bir qatorda, chiziq bilan ajratilgan (qizil karta o'rniga) */}
        {stats.length > 0 && (
          <section className="wrap section flex flex-col gap-10 max-tab:hidden">
            {secHead(
              t('home.statsEyebrow'),
              t('international.inNumbers'),
              t('international.numbersLead'),
            )}
            <div
              className="grid"
              style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
            >
              {stats.map((x, i) => (
                <div
                  key={x.id ?? i}
                  data-reveal
                  className={`flex min-w-0 flex-col gap-2.5 ${i ? 'border-l border-line pl-7' : ''} ${i < stats.length - 1 ? 'pr-7' : ''}`}
                >
                  <span
                    data-countup
                    className="text-[64px] leading-none font-extrabold tracking-[-.02em] text-accent tabular-nums"
                  >
                    {x.value}
                  </span>
                  {x.label && (
                    <span className="text-[17px] leading-[1.5] break-words hyphens-auto text-muted">
                      {x.label}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Kompyuter: hamkorlar — chapda sarlavha va davlatlar, o'ngda logotipli qatorlar, PDF o'ngda */}
        {partners.docs.length > 0 && (
          <section className="wrap section grid lap:grid-cols-[5fr_7fr] items-start gap-16 max-tab:hidden">
            <div className="flex flex-col gap-6">
              {secHead(
                t('nav.international'),
                t('international.partners'),
                t('international.partnersLead'),
              )}
              {countries.length > 0 && (
                <div className="flex flex-col gap-3 border-t border-line pt-6">
                  <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                    {t('international.countries', { count: countries.length })}
                  </span>
                  <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                    {countries.map((c) => (
                      <li
                        key={c}
                        className="inline-flex h-[34px] items-center rounded-full bg-soft px-3.5 text-sm font-semibold text-muted"
                      >
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <ul className="m-0 list-none border-b border-line p-0">
              {partners.docs.map((p) => {
                const meta = [filled(p.country), filled(p.kind)].filter(Boolean).join(' · ')
                const inner = (
                  <>
                    {mediaUrl(p.logo) ? (
                      <CmsImage
                        media={p.logo}
                        size="thumb"
                        className="size-[52px] rounded-[10px] border border-line bg-white [&_img]:object-contain [&_img]:p-1.5"
                        sizes="60px"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-[52px] items-center justify-center rounded-[10px] border border-line bg-white text-sm font-extrabold text-accent"
                      >
                        {monogram(p.name)}
                      </span>
                    )}
                    <span className="flex min-w-0 flex-col gap-1">
                      <span
                        className={`text-[19px] leading-[1.3] font-extrabold ${p.url ? 'transition-colors duration-150 ease-out group-hover:text-accent' : ''}`}
                      >
                        {p.name}
                      </span>
                      {meta && (
                        <span className="text-[15px] font-semibold text-subtle">{meta}</span>
                      )}
                    </span>
                    {p.url ? (
                      <span className="flex items-center gap-1.5 text-sm font-bold whitespace-nowrap text-accent">
                        {isPdfUrl(p.url) ? t('international.mou') : t('international.website')}
                        <ArrowUpRight
                          size={14}
                          className="transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    ) : (
                      <span />
                    )}
                  </>
                )
                const cls =
                  'group grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-5 border-t border-line py-5'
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
          <section className="wrap section grid lap:grid-cols-[5fr_7fr] items-start gap-16 max-tab:hidden">
            <div className="flex flex-col gap-6">
              {secHead(
                t('nav.international'),
                t('international.programs'),
                t('international.programsLead'),
              )}
              <a href="#xalqaro-bolim" className="btn btn-line self-start">
                {t('international.contactOffice')}
              </a>
            </div>
            <ol className="m-0 list-none border-b border-line p-0">
              {programs.map((p, i) => (
                <li
                  key={p.id ?? i}
                  data-reveal
                  className={`grid items-start gap-4 border-t border-line py-[22px] ${mediaUrl(p.image) ? 'grid-cols-[56px_minmax(0,1fr)_200px]' : 'grid-cols-[56px_minmax(0,1fr)]'}`}
                >
                  <span
                    aria-hidden="true"
                    className="text-2xl font-extrabold text-[#c9ccd2] tabular-nums"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="m-0 text-xl font-extrabold">{p.title}</h3>
                    {p.text && <p className="m-0 text-base leading-[1.6] text-muted">{p.text}</p>}
                  </div>
                  {mediaUrl(p.image) && (
                    <CmsImage
                      media={p.image}
                      label={p.title}
                      className="aspect-[4/3] rounded-[10px]"
                      sizes="200px"
                      zoom
                    />
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Kompyuter: yangiliklar — eng so'nggisi katta, qolganlari rasmli qatorlar; belgisiz */}
        {newsItems.length > 0 &&
          (() => {
            const [lead, ...rest] = newsItems
            return (
              <section className="wrap section max-tab:hidden">
                <div className="mb-10 flex items-end justify-between gap-10">
                  {secHead(
                    t('nav.international'),
                    t('international.newsTitle'),
                    t('international.newsLead'),
                  )}
                  <Link
                    href="/yangiliklar?turkum=xalqaro"
                    className="flex flex-none items-center gap-2 text-base font-bold text-accent"
                  >
                    {t('international.allNews')} <ArrowRight size={18} />
                  </Link>
                </div>
                <div
                  className={`grid items-start gap-10 ${rest.length ? 'lap:grid-cols-[7fr_5fr]' : ''}`}
                >
                  <Link
                    href={`/yangiliklar/${lead.slug}`}
                    data-reveal
                    className="group flex flex-col gap-[18px]"
                  >
                    <CmsImage
                      media={lead.cover}
                      size="hero"
                      zoom
                      className="aspect-video rounded-[10px]"
                      sizes="(max-width: 1280px) 58vw, 720px"
                    />
                    <div className="flex flex-col gap-2.5">
                      <span className="text-sm font-semibold text-subtle">{lead.date}</span>
                      <h3 className="m-0 line-clamp-3 text-[28px] leading-[1.25] font-extrabold tracking-[-.01em] transition-colors duration-150 ease-out group-hover:text-accent">
                        {lead.title}
                      </h3>
                      {lead.excerpt && (
                        <p className="m-0 line-clamp-2 text-[17px] leading-[1.6] text-muted">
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
                          className="group grid grid-cols-[160px_minmax(0,1fr)] items-start gap-5 border-t border-line py-[22px] min-[1280px]:grid-cols-[200px_minmax(0,1fr)]"
                        >
                          <CmsImage
                            media={n.cover}
                            zoom
                            className="aspect-[4/3] rounded-[10px]"
                            sizes="200px"
                          />
                          <div className="flex flex-col gap-2">
                            <span className="text-sm font-semibold text-subtle">{n.date}</span>
                            <h3 className="m-0 line-clamp-3 text-[19px] leading-[1.35] font-extrabold [overflow-wrap:anywhere] transition-colors duration-150 ease-out group-hover:text-accent">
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

        {/* Kompyuter: bo'lim bilan bog'lanish — chapda nom, matn va tugmalar, o'ngda aloqa qatorlari
            (gradient karta o'rniga) */}
        <section
          id="xalqaro-bolim"
          className="wrap section grid scroll-mt-6 lap:grid-cols-[5fr_7fr] items-start gap-16 max-tab:hidden"
        >
          <div className="flex flex-col gap-6">
            {secHead(t('international.contactEyebrow'), t('international.office'), g.foreignNote)}
            <div className="flex flex-wrap gap-3">
              <Link href="/qabul" className="btn btn-line">
                {t('international.admissionRules')} <ArrowRight size={18} />
              </Link>
              {english && (
                <SmartLink href={english} className="btn btn-line">
                  {t('international.english')}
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
                  className="grid grid-cols-[180px_minmax(0,1fr)] items-baseline gap-6 border-t border-line py-5"
                >
                  <dt className="text-[13px] font-bold tracking-[.06em] text-subtle uppercase">
                    {r.k}
                  </dt>
                  <dd className="m-0 text-xl font-extrabold [overflow-wrap:anywhere]">
                    {r.href ? (
                      <a
                        href={r.href}
                        className="transition-colors duration-150 ease-out hover:text-accent"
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

        {partners.docs.length > 0 && (
          <section className="wrap section tab:hidden">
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
          <section className="wrap section tab:hidden">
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
          <section className="wrap section tab:hidden">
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
              {newsItems.map((n) => (
                <NewsCard key={n.slug} n={n} />
              ))}
            </div>
          </section>
        )}

        <section className="wrap section grid gap-6 tab:hidden">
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
