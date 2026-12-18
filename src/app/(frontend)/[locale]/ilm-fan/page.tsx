import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ApplySection } from '@/components/ApplySection'
import { EventRow, NewsCard } from '@/components/cards'
import { ArrowRight } from '@/components/icons'
import { type MobileEvent, MobileScience } from '@/components/MobileScience'
import { NumbersBlock, RED_GRADIENT } from '@/components/NumbersBlock'
import { AccentTitle, CmsImage, Crumbs, PageHero, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list, mediaUrl } from '@/lib/cms'
import { dayMonth, filled } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, s] = await Promise.all([getTranslations({ locale }), getGlobal('science', locale)])
  return {
    alternates: alternates(locale, '/ilm-fan'),
    title: t.raw('titles.science').join(''),
    description: s.intro || undefined,
  }
}

/**
 * Ilm-fan: sarlavha → qizil raqamlar bloki → tadqiqot markazlari → ilm-fan yangiliklari →
 * tadbirlar (yaqin / o'tgan) va ilmiy jurnal → grantlar → ariza.
 * "[Loyiha nomi]" kabi to'ldirilmagan namunaviy ma'lumotlar ko'rsatilmaydi.
 */
export default async function SciencePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, s, site, centers, events, grants, news] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('science', locale),
    getGlobal('site', locale),
    list('research-centers', locale, { sort: 'order' }),
    list('events', locale, { where: { section: { equals: 'science' } }, sort: 'date' }),
    list('grants', locale, { sort: 'order' }),
    list('news', locale, {
      where: { and: [{ _status: { equals: 'published' } }, { category: { equals: 'ilm-fan' } }] },
      sort: '-publishedAt',
      limit: 3,
    }),
  ])
  const latest = cmsHref(s.journal?.latestUrl, locale)
  const submit = cmsHref(s.journal?.submitUrl, locale)
  const journalName = filled(s.journal?.name)
  const journalText = filled(s.journal?.description)

  // Tadbirlar: bugundan keyingilari "yaqin" (eng yaqini birinchi), qolganlari "o'tgan" (eng yangisi birinchi)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const isUpcoming = (d?: string | null) => !d || new Date(d) >= today
  const upcoming = events.docs.filter((e) => isUpcoming(e.date))
  const past = events.docs.filter((e) => !isUpcoming(e.date)).reverse()

  const realGrants = grants.docs.filter((g) => filled(g.title))

  // Kompyuter sarlavhasi: matn ostida bo'lim tugmachalari (faqat mazmuni bor bo'limlar, CMS'dagi soni bilan)
  const index = [
    centers.docs.length > 0 && {
      id: 'markazlar',
      title: t('science.centersShort'),
      n: centers.docs.length,
    },
    events.docs.length > 0 && {
      id: 'tadbirlar',
      title: t('science.conferences'),
      n: events.docs.length,
    },
    journalName && { id: 'jurnal', title: t('science.journalTitle'), n: 0 },
    realGrants.length > 0 && { id: 'grantlar', title: t('science.grants'), n: realGrants.length },
  ].filter((x): x is { id: string; title: string; n: number } => !!x)

  const eventList = (items: typeof events.docs) =>
    items.map((e) => (
      <EventRow
        key={e.id}
        title={e.title}
        kind={e.kind}
        date={dayMonth(e.date, locale)}
        href={cmsHref(e.link, locale)}
      />
    ))

  // Telefon uchun tadbir: kun, oy va yil alohida (bir kunda bo'lgan tadbirlar yildan ajraladi)
  const mobileEvent = (e: (typeof events.docs)[number]): MobileEvent => {
    const dm = dayMonth(e.date, locale)
    return {
      id: e.id,
      title: e.title,
      kind: e.kind,
      day: dm?.day,
      month: dm?.month,
      year: e.date ? String(new Date(e.date).getFullYear()) : undefined,
      href: cmsHref(e.link, locale),
    }
  }

  return (
    <>
      {/* Telefon (≤720px): alohida, ixcham ko'rinish */}
      <MobileScience
        t={t}
        intro={s.intro}
        phone={site.phone}
        stats={s.stats ?? []}
        centers={centers.docs.map((c) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          head: filled(c.head),
          photo: c.photo,
        }))}
        news={news.docs.map((n) => toNewsItem(n, locale, t))}
        upcoming={upcoming.map(mobileEvent)}
        past={past.map(mobileEvent)}
        journal={journalName ? { name: journalName, text: journalText, latest, submit } : undefined}
        grants={realGrants.map((g) => ({
          id: g.id,
          title: g.title,
          funder: filled(g.funder),
          period: filled(g.period),
          done: g.status === 'done',
        }))}
      />
      <div className="max-tab:hidden">
        {/* Planshet (721–1100px): umumiy sarlavha */}
        <div className="lap:hidden">
          <PageHero
            crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.science') }]}
            parts={t.raw('titles.science')}
            lead={s.intro}
          />
        </div>
        {/* Kompyuter (≥1101px): Ta'lim sahifasi uslubida sarlavha, ostida bo'lim tugmachalari */}
        <section className="wrap pt-6 max-lap:hidden" data-no-reveal>
          <div className="flex flex-col gap-[18px]">
            <Crumbs items={[{ label: t('common.home'), href: '/' }, { label: t('nav.science') }]} />
            <AccentTitle parts={t.raw('titles.science')} />
            {s.intro && <p className="lead m-0 max-w-[760px]">{s.intro}</p>}
            {index.length > 0 && (
              <nav aria-label={t('program.onPage')} className="mt-1.5 flex flex-wrap gap-2.5">
                {index.map((x) => (
                  <a key={x.id} href={`#${x.id}`} className="chip gap-2 font-bold">
                    {x.title}
                    {x.n > 0 && (
                      <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-soft px-1.5 text-xs font-bold text-muted">
                        {x.n}
                      </span>
                    )}
                  </a>
                ))}
              </nav>
            )}
          </div>
        </section>

        <NumbersBlock
          title={t('science.inNumbers')}
          stats={s.stats ?? []}
          eyebrow={t('home.statsEyebrow')}
          lead={t('science.numbersLead')}
        />

        {centers.docs.length > 0 && (
          <section id="markazlar" className="wrap section scroll-mt-6">
            <h2 className="h2 mb-6">{t('science.centers')}</h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-5">
              {centers.docs.map((c, i) => {
                const head = filled(c.head)
                return (
                  <div
                    key={c.id}
                    data-reveal
                    className="group flex flex-col gap-3 rounded-3xl bg-soft p-6 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none tab:p-7"
                  >
                    {mediaUrl(c.photo) ? (
                      <CmsImage
                        media={c.photo}
                        label={c.title}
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
                    <h3 className="m-0 text-xl font-bold">{c.title}</h3>
                    {c.description && (
                      <p className="m-0 text-lg leading-[1.6] text-body lap:text-xl">
                        {c.description}
                      </p>
                    )}
                    {head && (
                      <p className="m-0 mt-auto text-lg">
                        <span className="font-bold">{t('science.head')}</span> {head}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {news.docs.length > 0 && (
          <section className="wrap section">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="flex max-w-[720px] flex-col gap-2.5">
                <h2 className="h2">{t('science.newsTitle')}</h2>
                <p className="m-0 text-lg leading-[1.6] text-muted lap:text-xl">
                  {t('science.newsLead')}
                </p>
              </div>
              <Link href="/yangiliklar?turkum=ilm-fan" className="btn btn-line">
                {t('science.allNews')} <ArrowRight size={18} />
              </Link>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-x-6 gap-y-3 tab:gap-y-10">
              {news.docs.map((n) => (
                <NewsCard key={n.id} n={toNewsItem(n, locale, t)} />
              ))}
            </div>
          </section>
        )}

        {(events.docs.length > 0 || journalName) && (
          <section
            id="tadbirlar"
            className={`wrap section grid scroll-mt-6 gap-8 ${events.docs.length > 0 && journalName ? 'lap:grid-cols-[2fr_1fr]' : ''}`}
          >
            {events.docs.length > 0 && (
              <div className="flex flex-col gap-10">
                {upcoming.length > 0 && (
                  <div className="flex flex-col">
                    <h2 className="h2s mb-4">{t('science.events')}</h2>
                    {eventList(upcoming)}
                  </div>
                )}
                {past.length > 0 && (
                  <div className="flex flex-col">
                    <h2 className="h2s mb-4">{t('science.pastEvents')}</h2>
                    {eventList(past)}
                  </div>
                )}
              </div>
            )}
            {journalName && (
              <div
                id="jurnal"
                data-reveal
                className={`flex scroll-mt-6 flex-col gap-4 self-start rounded-3xl p-7 text-white tab:p-8 ${RED_GRADIENT}`}
              >
                <span className="text-[13px] font-bold tracking-[.08em] text-white/80">
                  {t('science.journal')}
                </span>
                <h2 className="m-0 text-2xl font-extrabold">{journalName}</h2>
                {journalText && (
                  <p className="m-0 text-lg leading-[1.65] text-white/90 lap:text-xl">
                    {journalText}
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  {latest && (
                    <SmartLink href={latest} className="btn btn-white">
                      {t('science.latestIssue')}
                    </SmartLink>
                  )}
                  {submit && (
                    <SmartLink href={submit} className="btn btn-glass">
                      {t('science.submit')}
                    </SmartLink>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {realGrants.length > 0 && (
          <section id="grantlar" className="wrap section scroll-mt-6">
            <h2 className="h2 mb-6">{t('science.grants')}</h2>
            <div className="overflow-x-auto rounded-[20px] border border-line">
              <table className="w-full min-w-[640px] border-collapse text-base tab:text-lg">
                <thead>
                  <tr className="bg-soft text-left">
                    <th className="px-5 py-4 font-bold">{t('science.colProject')}</th>
                    <th className="px-5 py-4 font-bold">{t('science.colFunder')}</th>
                    <th className="px-5 py-4 font-bold">{t('science.colPeriod')}</th>
                    <th className="px-5 py-4 font-bold">{t('science.colStatus')}</th>
                  </tr>
                </thead>
                <tbody>
                  {realGrants.map((g) => (
                    <tr key={g.id} className="border-t border-line transition-colors hover:bg-soft">
                      <td className="px-5 py-4 font-semibold">{g.title}</td>
                      <td className="px-5 py-4">{filled(g.funder) || '—'}</td>
                      <td className="px-5 py-4">{filled(g.period) || '—'}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-[13px] font-bold whitespace-nowrap ${g.status === 'done' ? 'bg-soft text-muted' : 'bg-accent text-white'}`}
                        >
                          {g.status === 'done' ? t('science.done') : t('science.active')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <ApplySection locale={locale} />
      </div>
    </>
  )
}
