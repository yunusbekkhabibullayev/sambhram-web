import type { CSSProperties } from 'react'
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
      <span className="text-xs font-semibold tracking-[.12em] text-grad uppercase">{eyebrow}</span>
      <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.12] font-extrabold tracking-[-.02em]">
        {title}
      </h2>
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
      <div>
        {/* Kompyuter (≥1101px): chapda sarlavha, o'ngda hamkor universitetlar logotiplari devori —
            Ilm-fan sarlavhasidan (yangilik rasmi) farqli; eng so'nggi yangilik pastdagi bo'limda */}
        <section
          className={`wrap grid items-center gap-8 pt-6 tab:gap-14 ${partners.docs.length ? 'tab:grid-cols-2' : ''}`}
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
                <span className="text-xs font-semibold tracking-[.12em] text-grad uppercase">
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
                        <span className="flex h-16 items-center text-xl font-bold text-grad">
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
          <section className="wrap section flex flex-col gap-10">
            {secHead(
              t('home.statsEyebrow'),
              t('international.inNumbers'),
              t('international.numbersLead'),
            )}
            <div
              className="grid grid-cols-2 gap-y-8 max-tab:[&>*:nth-child(2n+1)]:border-l-0 max-tab:[&>*:nth-child(2n+1)]:pl-0 tab:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
              style={{ '--n': stats.length } as CSSProperties}
            >
              {stats.map((x, i) => (
                <div
                  key={x.id ?? i}
                  data-reveal
                  className={`flex min-w-0 flex-col gap-2.5 ${i ? 'border-l border-line pl-7' : ''} ${i < stats.length - 1 ? 'pr-7' : ''}`}
                >
                  <span
                    data-countup
                    className="text-[44px] leading-none tab:text-[64px] font-extrabold tracking-[-.02em] text-grad tabular-nums"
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

        {/* Bo'lim haqida: chapda sarlavha va missiya/vizyon, o'ngda 01–09 faoliyat yo'nalishlari */}
        <section
          id="bolim-haqida"
          className="wrap section grid scroll-mt-6 items-start gap-16 lap:grid-cols-[5fr_7fr]"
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
                  <dd className="m-0 text-lg leading-[1.6] text-ink">{v}</dd>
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
                    className="text-xl font-bold text-[#c9ccd2] tabular-nums"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="text-lg leading-[1.35] font-bold">{title}</span>
                    <span className="text-base leading-[1.55] text-muted">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Kompyuter: hamkorlar — chapda sarlavha va davlatlar, o'ngda logotipli qatorlar, PDF o'ngda */}
        {partners.docs.length > 0 && (
          <section className="wrap section grid lap:grid-cols-[5fr_7fr] items-start gap-16">
            <div className="flex flex-col gap-6">
              {secHead(
                t('nav.international'),
                t('international.partners'),
                t('international.partnersLead'),
              )}
              {countries.length > 0 && (
                <div className="flex flex-col gap-3 border-t border-line pt-6">
                  <span className="text-xs font-semibold tracking-[.12em] text-grad uppercase">
                    {t('international.countries', { count: countries.length })}
                  </span>
                  <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                    {countries.map((c) => (
                      <li
                        key={c}
                        className="inline-flex h-8 items-center rounded-lg bg-soft px-3 text-sm font-semibold text-ink"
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
                        className="flex size-[52px] items-center justify-center rounded-[10px] border border-line bg-white text-sm font-bold text-accent"
                      >
                        <span className="text-grad">{monogram(p.name)}</span>
                      </span>
                    )}
                    <span className="flex min-w-0 flex-col gap-1">
                      <span
                        className={`text-[19px] leading-[1.3] font-bold ${p.url ? 'transition-colors duration-150 ease-out group-hover:text-grad' : ''}`}
                      >
                        {p.name}
                      </span>
                      {meta && (
                        <span className="text-[15px] font-semibold text-subtle">{meta}</span>
                      )}
                    </span>
                    {p.url ? (
                      <span className="flex items-center gap-1.5 text-sm font-bold whitespace-nowrap text-grad max-tab:col-start-2">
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
                  'group grid grid-cols-[52px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 border-t border-line py-5 tab:grid-cols-[52px_minmax(0,1fr)_auto] tab:gap-5'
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
          <section className="wrap section grid lap:grid-cols-[5fr_7fr] items-start gap-16">
            <div className="flex flex-col gap-6">
              {secHead(
                t('nav.international'),
                t('international.programs'),
                t('international.programsLead'),
              )}
              <a
                href="#xalqaro-bolim"
                className="group inline-flex items-center gap-2 text-[15px] font-bold text-grad self-start"
              >
                {t('international.contactOffice')}{' '}
                <ArrowRight
                  size={18}
                  className="transition-transform duration-150 ease-out group-hover:translate-x-1"
                />
              </a>
            </div>
            <ol className="m-0 list-none border-b border-line p-0">
              {programs.map((p, i) => (
                <li
                  key={p.id ?? i}
                  data-reveal
                  className={`grid items-start gap-4 border-t border-line py-[22px] ${mediaUrl(p.image) ? 'grid-cols-[40px_minmax(0,1fr)] tab:grid-cols-[56px_minmax(0,1fr)_200px]' : 'grid-cols-[40px_minmax(0,1fr)] tab:grid-cols-[56px_minmax(0,1fr)]'}`}
                >
                  <span
                    aria-hidden="true"
                    className="text-2xl font-extrabold text-[#c9ccd2] tabular-nums"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="m-0 text-xl font-bold">{p.title}</h3>
                    {p.text && <p className="m-0 text-base leading-[1.6] text-muted">{p.text}</p>}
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
            className="wrap section grid scroll-mt-6 items-start gap-16 lap:grid-cols-[5fr_7fr]"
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
                    className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-6 border-t border-line py-[22px]"
                  >
                    <span className="flex flex-col items-center gap-1">
                      <span className="text-[28px] leading-none font-extrabold tracking-[-.02em] text-grad tab:text-[40px]">
                        {dm?.day ?? '—'}
                      </span>
                      <span className="text-[13px] font-semibold tracking-[.06em] whitespace-nowrap text-subtle uppercase">
                        {dm?.month} {yw?.year}
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-col gap-1.5">
                      {e.kind && (
                        <span className="text-[13px] font-semibold tracking-[.06em] text-grad uppercase">
                          {e.kind}
                        </span>
                      )}
                      <span className="text-xl leading-[1.35] font-bold">{e.title}</span>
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
                <div className="mb-10 flex items-end justify-between gap-10">
                  {secHead(
                    t('nav.international'),
                    t('international.newsTitle'),
                    t('international.newsLead'),
                  )}
                  <Link
                    href="/yangiliklar?turkum=xalqaro"
                    className="flex flex-none items-center gap-2 text-base font-bold text-grad"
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
                      className="aspect-video"
                      sizes="(max-width: 1280px) 58vw, 720px"
                    />
                    <div className="flex flex-col gap-2.5">
                      <span className="text-sm font-semibold text-subtle">{lead.date}</span>
                      <h3 className="m-0 line-clamp-3 text-[28px] leading-[1.25] font-extrabold tracking-[-.01em] transition-colors duration-150 ease-out group-hover:text-grad">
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
                          <CmsImage media={n.cover} zoom className="aspect-[4/3]" sizes="200px" />
                          <div className="flex flex-col gap-2">
                            <span className="text-sm font-semibold text-subtle">{n.date}</span>
                            <h3 className="m-0 line-clamp-3 text-[19px] leading-[1.35] font-bold [overflow-wrap:anywhere] transition-colors duration-150 ease-out group-hover:text-grad">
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
          className="wrap section grid scroll-mt-6 items-center gap-16 lap:grid-cols-[5fr_7fr]"
        >
          <div className="flex flex-col gap-6">
            {secHead(
              t('international.facultyEyebrow'),
              t('international.facultyTitle'),
              t('international.facultyText'),
            )}
            <Link
              href="/universitet/xodimlar"
              className="group inline-flex items-center gap-2 text-[15px] font-bold text-grad self-start"
            >
              {t('international.facultyLink')}{' '}
              <ArrowRight
                size={18}
                className="transition-transform duration-150 ease-out group-hover:translate-x-1"
              />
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
                  className="text-[44px] leading-none font-extrabold tracking-[-.02em] text-grad tabular-nums tab:text-[64px]"
                >
                  {v}
                </span>
                <span className="text-[15px] leading-[1.5] break-words hyphens-auto text-muted tab:text-[17px]">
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
          className="wrap section grid scroll-mt-6 lap:grid-cols-[5fr_7fr] items-start gap-16"
        >
          <div className="flex flex-col gap-6">
            {secHead(t('international.contactEyebrow'), t('international.office'), g.foreignNote)}
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <Link
                href="/qabul"
                className="group inline-flex items-center gap-2 text-[15px] font-bold text-grad"
              >
                {t('international.admissionRules')}{' '}
                <ArrowRight
                  size={18}
                  className="transition-transform duration-150 ease-out group-hover:translate-x-1"
                />
              </Link>
              {english && (
                <SmartLink
                  href={english}
                  className="group inline-flex items-center gap-2 text-[15px] font-bold text-grad"
                >
                  {t('international.english')}
                  <ArrowUpRight
                    size={18}
                    className="transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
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
                  <dt className="text-[13px] font-semibold tracking-[.06em] text-subtle uppercase">
                    {r.k}
                  </dt>
                  <dd className="m-0 text-xl font-bold [overflow-wrap:anywhere]">
                    {r.href ? (
                      <a
                        href={r.href}
                        className="transition-colors duration-150 ease-out hover:text-grad"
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
