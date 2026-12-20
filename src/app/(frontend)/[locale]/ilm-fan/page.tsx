import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ApplySection } from '@/components/ApplySection'

import { ArrowRight } from '@/components/icons'
import { type MobileEvent, MobileScience } from '@/components/MobileScience'
import { AccentTitle, CmsImage, Crumbs, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list, mediaUrl } from '@/lib/cms'
import { dayMonth, filled, yearWeekday } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
import { alternates, metaDesc } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, s] = await Promise.all([getTranslations({ locale }), getGlobal('science', locale)])
  return {
    alternates: alternates(locale, '/ilm-fan'),
    title: t.raw('titles.science').join(''),
    description: metaDesc(s.intro || undefined),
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
  const newsItems = news.docs.map((n) => toNewsItem(n, locale, t))
  const heroNews = newsItems.find((n) => mediaUrl(n.cover, 'hero'))
  const stats = s.stats ?? []

  // Kompyuter bo'limlari sarlavhasi: qizil yorliq, 40px sarlavha, 20px izoh (Talabalar hayoti kabi)
  const secHead = (eyebrow: string, title: string, lead?: string) => (
    <div className="flex flex-col gap-2.5">
      <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">{eyebrow}</span>
      <h2 className="m-0 text-[40px] leading-[1.12] font-extrabold tracking-[-.02em]">{title}</h2>
      {lead && <p className="m-0 text-xl leading-[1.6] font-medium text-subtle">{lead}</p>}
    </div>
  )

  // Kompyuter tadbir qatori: katta qizil kun, ostida oy va yil; turkum · hafta kuni, sarlavha
  const eventRows = (items: typeof events.docs) =>
    items.map((e) => {
      const dm = dayMonth(e.date, locale)
      const yw = yearWeekday(e.date, locale)
      const href = cmsHref(e.link, locale)
      const inner = (
        <>
          <span className="flex flex-col items-center gap-1">
            <span className="text-[40px] leading-none font-extrabold tracking-[-.02em] text-accent">
              {dm?.day ?? '—'}
            </span>
            <span className="text-[13px] font-bold tracking-[.06em] whitespace-nowrap text-subtle uppercase">
              {dm?.month} {yw?.year}
            </span>
          </span>
          <span className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[13px] font-bold tracking-[.06em]">
              {e.kind && <span className="text-accent uppercase">{e.kind}</span>}
              {e.kind && yw && <span className="text-subtle"> · </span>}
              {yw && <span className="text-subtle">{yw.weekday}</span>}
            </span>
            <span
              className={`text-xl leading-[1.35] font-extrabold ${href ? 'transition-colors duration-150 ease-out group-hover:text-accent' : ''}`}
            >
              {e.title}
            </span>
          </span>
        </>
      )
      const cls =
        'group grid grid-cols-[96px_minmax(0,1fr)] items-center gap-6 border-t border-line py-[22px]'
      return href ? (
        <SmartLink key={e.id} href={href} data-reveal className={cls}>
          {inner}
        </SmartLink>
      ) : (
        <div key={e.id} data-reveal className={cls}>
          {inner}
        </div>
      )
    })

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
        stats={stats}
        centers={centers.docs.map((c) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          head: filled(c.head),
          photo: c.photo,
        }))}
        news={newsItems}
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
        {/* Kompyuter (≥1101px, S variant): chapda sarlavha va bo'lim tugmachalari, o'ngda eng so'nggi
            ilm-fan yangiligi rasm bilan (Talabalar hayoti sarlavhasi kabi) */}
        <section
          className={`wrap grid items-center gap-14 pt-6 max-tab:hidden ${heroNews ? 'grid-cols-2' : ''}`}
          data-no-reveal
        >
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
          {heroNews && (
            <Link
              href={`/yangiliklar/${heroNews.slug}`}
              className="group relative h-[440px] overflow-hidden"
            >
              <CmsImage
                media={heroNews.cover}
                size="hero"
                zoom
                priority
                className="h-full"
                sizes="(max-width: 1280px) 50vw, 620px"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(10,10,11,.8),rgba(10,10,11,.25)_55%,rgba(10,10,11,0))]"
              />
              <span className="absolute inset-x-7 bottom-6 flex flex-col gap-2.5 text-white">
                <span className="text-[13px] font-bold text-white/85">
                  {t('science.latest')} · {heroNews.date}
                </span>
                <span className="line-clamp-3 text-2xl leading-[1.3] font-extrabold">
                  {heroNews.title}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[15px] font-bold text-white/90">
                  {t('common.more')}
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-150 ease-out group-hover:translate-x-[3px]"
                  />
                </span>
              </span>
            </Link>
          )}
        </section>

        {/* Kompyuter (S variant): uch raqam teng — bir qatorda, chiziq bilan ajratilgan */}
        {stats.length > 0 && (
          <section className="wrap section grid lap:grid-cols-[5fr_7fr] items-center gap-16 max-tab:hidden">
            {secHead(t('home.statsEyebrow'), t('science.inNumbers'), t('science.numbersLead'))}
            <div
              className="grid"
              style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
            >
              {stats.map((x, i) => (
                <div
                  key={x.id ?? i}
                  data-reveal
                  className={`flex min-w-0 flex-col gap-2.5 ${i ? 'border-l border-line pl-6 min-[1280px]:pl-9' : ''} ${i < stats.length - 1 ? 'pr-6 min-[1280px]:pr-9' : ''}`}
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

        {/* Kompyuter (S variant): markazlar — chapda sarlavha, o'ngda kulrang raqamli chiziqli ro'yxat */}
        {centers.docs.length > 0 && (
          <section
            id="markazlar"
            className="wrap section grid scroll-mt-6 lap:grid-cols-[5fr_7fr] items-start gap-16 max-tab:hidden"
          >
            {secHead(t('nav.science'), t('science.centers'), t('science.centersLead'))}
            <ol className="m-0 list-none border-b border-line p-0">
              {centers.docs.map((c, i) => {
                const head = filled(c.head)
                return (
                  <li
                    key={c.id}
                    data-reveal
                    className="grid grid-cols-[56px_minmax(0,1fr)] items-baseline gap-3 border-t border-line py-[22px]"
                  >
                    <span
                      aria-hidden="true"
                      className="text-2xl font-extrabold text-[#c9ccd2] tabular-nums"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="m-0 text-xl font-extrabold">{c.title}</h3>
                      {c.description && (
                        <p className="m-0 text-base leading-[1.6] text-muted">{c.description}</p>
                      )}
                      {head && (
                        <p className="m-0 text-base">
                          <span className="font-bold">{t('science.head')}</span> {head}
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        )}

        {/* Kompyuter (S variant): yangiliklar — eng so'nggisi katta, qolganlari rasmli qatorlar */}
        {newsItems.length > 0 &&
          (() => {
            const [lead, ...rest] = newsItems
            return (
              <section className="wrap section max-tab:hidden">
                <div className="mb-10 flex items-end justify-between gap-10">
                  {secHead(t('nav.science'), t('science.newsTitle'), t('science.newsLead'))}
                  <Link
                    href="/yangiliklar?turkum=ilm-fan"
                    className="flex flex-none items-center gap-2 text-base font-bold text-accent"
                  >
                    {t('science.allNews')} <ArrowRight size={18} />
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

        {/* Kompyuter (S variant): tadbirlar o'ngda (yil va hafta kuni bilan), chapda sarlavha va
            yengil jurnal bloki — qizil gradient karta o'rniga */}
        {(events.docs.length > 0 || journalName) && (
          <section
            id="tadbirlar"
            className={`wrap section grid scroll-mt-6 items-start gap-16 max-tab:hidden ${events.docs.length > 0 ? 'lap:grid-cols-[5fr_7fr]' : ''}`}
          >
            <div className="flex flex-col gap-2.5">
              {events.docs.length > 0 &&
                secHead(
                  t('nav.science'),
                  past.length > 0 ? t('science.pastEvents') : t('science.events'),
                  t('science.eventsLead'),
                )}
              {journalName && (
                <div
                  id="jurnal"
                  className={`flex scroll-mt-6 flex-col gap-3 ${events.docs.length > 0 ? 'mt-6 border-t border-line pt-6' : ''}`}
                >
                  <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                    {t('science.journalTitle')}
                  </span>
                  <h3 className="m-0 text-[22px] leading-[1.3] font-extrabold">{journalName}</h3>
                  {journalText && (
                    <p className="m-0 text-base leading-[1.6] text-muted">{journalText}</p>
                  )}
                  <div className="mt-1 flex flex-wrap gap-3">
                    {latest && (
                      <SmartLink href={latest} className="btn btn-line">
                        {t('science.latestIssue')}
                      </SmartLink>
                    )}
                    {submit && (
                      <SmartLink href={submit} className="btn btn-line">
                        {t('science.submit')} <ArrowRight size={18} />
                      </SmartLink>
                    )}
                    {!latest && !submit && (
                      <Link href="/aloqa" className="btn btn-line">
                        {t('life.contactUs')} <ArrowRight size={18} />
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
            {events.docs.length > 0 && (
              <div className="flex flex-col gap-10">
                {upcoming.length > 0 && (
                  <div className="flex flex-col">
                    {past.length > 0 && (
                      <span className="mb-3 text-[13px] font-bold tracking-[.06em] text-subtle uppercase">
                        {t('science.events')}
                      </span>
                    )}
                    <div className="border-b border-line">{eventRows(upcoming)}</div>
                  </div>
                )}
                {past.length > 0 && (
                  <div className="flex flex-col">
                    {upcoming.length > 0 && (
                      <span className="mb-3 text-[13px] font-bold tracking-[.06em] text-subtle uppercase">
                        {t('science.pastEvents')}
                      </span>
                    )}
                    <div className="border-b border-line">{eventRows(past)}</div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Kompyuter (S variant): grantlar — jadval o'rniga qatorlar; holat yashil yoki kulrang nuqta bilan */}
        {realGrants.length > 0 && (
          <section
            id="grantlar"
            className="wrap section grid scroll-mt-6 lap:grid-cols-[5fr_7fr] items-start gap-16 max-tab:hidden"
          >
            {secHead(t('nav.science'), t('science.grants'), t('science.grantsLead'))}
            <ul className="m-0 list-none border-b border-line p-0">
              {realGrants.map((g) => {
                const done = g.status === 'done'
                const meta = [filled(g.funder), filled(g.period)].filter(Boolean).join(' · ')
                return (
                  <li
                    key={g.id}
                    data-reveal
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-6 border-t border-line py-[22px]"
                  >
                    <div className="flex flex-col gap-1.5">
                      <h3 className="m-0 text-xl leading-[1.35] font-extrabold">{g.title}</h3>
                      {meta && <p className="m-0 text-[15px] font-semibold text-subtle">{meta}</p>}
                    </div>
                    <span
                      className={`mt-1 inline-flex items-center gap-2 text-sm font-bold whitespace-nowrap ${done ? 'text-subtle' : 'text-[#0f7a3d]'}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-2 rounded-full ${done ? 'bg-[#b5b8bf]' : 'bg-[#16a34a]'}`}
                      />
                      {done ? t('science.done') : t('science.active')}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <ApplySection locale={locale} />
      </div>
    </>
  )
}
