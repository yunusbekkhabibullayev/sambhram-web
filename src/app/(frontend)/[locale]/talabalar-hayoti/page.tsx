import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ApplySection } from '@/components/ApplySection'
import { EventRow, NewsCard } from '@/components/cards'
import {
  ArrowRight,
  BedIcon,
  BookOpenIcon,
  BuildingIcon,
  CalendarIcon,
  MonitorIcon,
  RobotIcon,
} from '@/components/icons'
import { MobileLife } from '@/components/MobileLife'
import { AccentTitle, CmsImage, Crumbs, PageBanner, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list, mediaUrl } from '@/lib/cms'
import { dayMonth, filled, yearWeekday } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
import { alternates, metaDesc } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, g] = await Promise.all([getTranslations({ locale }), getGlobal('student-life', locale)])
  return {
    alternates: alternates(locale, '/talabalar-hayoti'),
    title: t.raw('titles.life').join(''),
    description: metaDesc(g.intro || undefined),
  }
}

/** "180 o'rin: ..." kabi matndan boshidagi raqamni ajratadi — u katta qilib ko'rsatiladi. */
const leadNumber = (text: string | null | undefined) => {
  const m = text?.match(/^(\d[\d\s]*\+?)\s+(.+)$/s)
  return m ? { value: m[1].trim(), rest: m[2] } : null
}

/**
 * Talabalar hayoti: rasmli banner (sarlavha va izoh rasm ustida) → kampus obyektlari →
 * to'garaklar → sport yangiliklari → tadbirlar va "talabalarga yordam" bloki → ariza.
 */
export default async function LifePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, g, site, clubs, events, sport] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('student-life', locale),
    getGlobal('site', locale),
    list('clubs', locale, { sort: 'order' }),
    list('events', locale, { where: { section: { equals: 'life' } }, sort: 'date' }),
    list('news', locale, {
      where: { and: [{ _status: { equals: 'published' } }, { category: { equals: 'sport' } }] },
      sort: '-publishedAt',
      limit: 3,
    }),
  ])
  // Kompyuter: bosh rasm qaysi yangilikning muqovasi bo'lsa, karta o'sha yangilikka olib boradi
  const imageId = typeof g.image === 'object' ? g.image?.id : g.image
  const heroNews = imageId
    ? (
        await list('news', locale, {
          where: {
            and: [{ _status: { equals: 'published' } }, { cover: { equals: imageId } }],
          },
          sort: '-publishedAt',
          limit: 1,
        })
      ).docs[0]
    : undefined
  const hero = heroNews ? toNewsItem(heroNews, locale, t) : undefined
  const facilities = g.facilities ?? []
  const hasSupport = !!(g.supportTitle || g.supportText)
  const hasEvents = events.docs.length > 0
  // Namunaviy ("[Tadbir nomi]") tadbirlar kompyuterdagi yuqori ro'yxatda ko'rsatilmaydi
  const lifeEvents = events.docs.filter((e) => filled(e.title))

  return (
    <>
      {/* Telefon (≤720px): alohida ko'rinish; "[Tadbir nomi]" kabi namunaviy tadbirlar ko'rsatilmaydi */}
      <MobileLife
        t={t}
        intro={g.intro}
        image={g.image}
        phone={site.phone}
        facilities={facilities.map((f) => {
          const num = leadNumber(f.text)
          return { id: f.id, title: f.title, value: num?.value, text: num ? num.rest : f.text }
        })}
        clubs={clubs.docs.map((c) => ({ id: c.id, title: c.title, description: c.description }))}
        news={sport.docs.map((n) => toNewsItem(n, locale, t))}
        events={events.docs
          .filter((e) => filled(e.title))
          .map((e) => {
            const dm = dayMonth(e.date, locale)
            return {
              id: e.id,
              title: e.title,
              kind: e.kind,
              day: dm?.day,
              month: dm?.month,
              href: cmsHref(e.link, locale),
            }
          })}
        support={{ title: g.supportTitle, text: g.supportText }}
      />
      <div className="max-tab:hidden">
        {/* Kompyuter (≥1101px): sarlavha, ostida chapda rasm-karta (sarlavha rasm ustida),
            o'ngda yaqin tadbirlar. Planshetda eski banner (tab:hidden) */}
        <section className="wrap pt-6 max-tab:hidden" data-no-reveal>
          <div className="flex max-w-[820px] flex-col gap-[18px]">
            <Crumbs items={[{ label: t('common.home'), href: '/' }, { label: t('nav.life') }]} />
            <AccentTitle parts={t.raw('titles.life')} />
            {g.intro && <p className="lead m-0">{g.intro}</p>}
          </div>
          {(mediaUrl(g.image, 'hero') || lifeEvents.length > 0) && (
            <div
              className={`mt-9 grid gap-7 ${mediaUrl(g.image, 'hero') && lifeEvents.length > 0 ? 'lap:grid-cols-[minmax(0,1fr)_380px]' : ''}`}
            >
              {mediaUrl(g.image, 'hero') &&
                (() => {
                  const card = (
                    <>
                      <CmsImage
                        media={g.image}
                        size="hero"
                        zoom
                        priority
                        className="h-full"
                        sizes="(max-width: 1280px) 60vw, 820px"
                      />
                      {hero && (
                        <>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(10,10,11,.78),rgba(10,10,11,.25)_50%,rgba(10,10,11,0))]"
                          />
                          <span className="absolute inset-x-8 bottom-7 flex flex-col gap-2.5 text-white">
                            <span className="line-clamp-2 text-[32px] leading-[1.2] font-extrabold tracking-[-.015em]">
                              {hero.title}
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[15px] font-bold text-white/90">
                              {t('common.more')}
                              <ArrowRight
                                size={15}
                                className="transition-transform duration-150 ease-out group-hover:translate-x-[3px]"
                              />
                            </span>
                          </span>
                        </>
                      )}
                    </>
                  )
                  const cls = 'group relative h-[440px] overflow-hidden'
                  return hero ? (
                    <Link href={`/yangiliklar/${hero.slug}`} className={cls}>
                      {card}
                    </Link>
                  ) : (
                    <div className={cls}>{card}</div>
                  )
                })()}
              {lifeEvents.length > 0 && (
                <div className="flex flex-col gap-3">
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <span className="inline-flex h-[30px] items-center gap-1.5 rounded-[10px] border border-accent/25 px-3 text-[13px] font-bold text-accent">
                      <CalendarIcon size={14} />
                      {t('life.events')}
                    </span>
                    <a
                      href="#tadbirlar"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-accent"
                    >
                      {t('common.all')}
                      <ArrowRight size={14} />
                    </a>
                  </div>
                  {lifeEvents.slice(0, 4).map((e) => {
                    const dm = dayMonth(e.date, locale)
                    const inner = (
                      <>
                        <span className="flex size-[60px] flex-none flex-col items-center justify-center rounded-[14px] bg-accent text-white">
                          <span className="text-[22px] leading-none font-extrabold">
                            {dm?.day ?? '—'}
                          </span>
                          <span className="mt-0.5 text-[11px] font-bold tracking-[.06em] uppercase opacity-85">
                            {dm?.month ?? ''}
                          </span>
                        </span>
                        <span className="flex min-w-0 flex-col gap-1">
                          {e.kind && (
                            <span className="text-xs font-extrabold tracking-[.08em] text-accent uppercase">
                              {e.kind}
                            </span>
                          )}
                          <span className="line-clamp-2 text-base leading-[1.35] font-extrabold">
                            {e.title}
                          </span>
                        </span>
                      </>
                    )
                    const href = cmsHref(e.link, locale)
                    const cls =
                      'flex items-center gap-4 rounded-2xl border border-line bg-white p-3.5'
                    return href ? (
                      <SmartLink
                        key={e.id}
                        href={href}
                        className={`${cls} transition-colors duration-150 ease-out hover:border-accent`}
                      >
                        {inner}
                      </SmartLink>
                    ) : (
                      <div key={e.id} className={cls}>
                        {inner}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </section>

        <div className="tab:hidden">
          <PageBanner
            h1={false}
            crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.life') }]}
            parts={t.raw('titles.life')}
            media={g.image}
            lead={g.intro}
          />
        </div>

        {/* Kampus: rasm bo'lsa rasm (hoverda kattalashadi), bo'lmasa kulrang kartada tartib raqami;
          izoh raqam bilan boshlansa ("180 o'rin") raqam katta qilib, sanab chiqiladi */}
        {/* Kompyuter (K variant): chapda sarlavha va raqamli obyekt ("180 o'rin"),
            o'ngda barcha obyektlar chiziqli ro'yxatda (kartasiz, hover'siz) */}
        {facilities.length > 0 &&
          (() => {
            const items = facilities.map((f, i) => {
              const num = leadNumber(f.text)
              // "180 o'rin: 90 o'rin ..." → birlik ("o'rin") va izoh ("90 o'rin ...")
              const m = num?.rest.match(/^([^:]{1,20}):\s*(.+)$/s)
              return {
                f,
                Icon: [BedIcon, BookOpenIcon, MonitorIcon, RobotIcon][i] ?? BuildingIcon,
                num: num && {
                  value: num.value,
                  unit: m ? m[1] : '',
                  text: m ? m[2] : num.rest,
                },
              }
            })
            const main = items.find((x) => x.num)
            return (
              <section className="wrap section max-tab:hidden">
                <div className="grid lap:grid-cols-[5fr_7fr] items-start gap-16">
                  <div className="flex flex-col gap-2.5">
                    <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                      {t('nav.life')}
                    </span>
                    <h2 className="m-0 text-[40px] leading-[1.12] font-extrabold tracking-[-.02em]">
                      {t('life.campus')}
                    </h2>
                    <p className="m-0 text-xl leading-[1.6] font-medium text-subtle">
                      {t('life.campusLead')}
                    </p>
                    {main?.num && (
                      <div className="mt-6 flex flex-col gap-1.5 border-t border-line pt-6">
                        <span className="flex items-baseline gap-2">
                          <span
                            data-countup
                            className="text-[64px] leading-none font-extrabold tracking-[-.03em] text-accent"
                          >
                            {main.num.value}
                          </span>
                          {main.num.unit && (
                            <span className="text-[22px] font-extrabold">{main.num.unit}</span>
                          )}
                        </span>
                        <span className="text-base text-muted">{main.f.title}</span>
                      </div>
                    )}
                  </div>
                  <div className="border-b border-line">
                    {items.map(({ f, Icon, num }) => {
                      const text = num ? num.text : f.text
                      return (
                        <div
                          key={f.id ?? f.title}
                          data-reveal
                          className="grid grid-cols-[52px_minmax(0,1fr)] items-center gap-5 border-t border-line py-[22px]"
                        >
                          {mediaUrl(f.image) ? (
                            <CmsImage
                              media={f.image}
                              label={f.title}
                              className="size-[52px] rounded-xl"
                              sizes="52px"
                            />
                          ) : (
                            <span className="flex size-[52px] items-center justify-center rounded-xl bg-soft text-accent">
                              <Icon size={24} strokeWidth={1.75} />
                            </span>
                          )}
                          <div className="flex min-w-0 flex-col gap-1">
                            <h3 className="m-0 text-xl leading-[1.3] font-extrabold">{f.title}</h3>
                            {text && (
                              <p className="m-0 text-base leading-[1.55] text-muted">{text}</p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </section>
            )
          })()}

        {facilities.length > 0 && (
          <section className="wrap section tab:hidden">
            <h2 className="h2 mb-6">{t('life.campus')}</h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-5">
              {facilities.map((f, i) => {
                const num = leadNumber(f.text)
                const hasImage = !!mediaUrl(f.image)
                return (
                  <div
                    key={f.id ?? i}
                    data-reveal
                    className="group flex flex-col gap-3 rounded-3xl bg-soft p-6 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none tab:p-7"
                  >
                    {hasImage ? (
                      <CmsImage
                        media={f.image}
                        label={f.title}
                        className="mb-2 aspect-[4/3] rounded-[20px]"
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
                    <h3 className="m-0 text-xl font-bold">{f.title}</h3>
                    {num ? (
                      <>
                        <span
                          data-countup
                          className="text-[44px] leading-none font-extrabold text-accent"
                        >
                          {num.value}
                        </span>
                        <p className="m-0 text-lg leading-[1.6] text-body lap:text-xl">
                          {num.rest}
                        </p>
                      </>
                    ) : (
                      f.text && (
                        <p className="m-0 text-lg leading-[1.6] text-body lap:text-xl">{f.text}</p>
                      )
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Kompyuter (N variant): chapda sarlavha va "qanday qo'shilish", o'ngda
            kulrang "01–08" raqamli 2 ustunli ro'yxat (kartasiz, hover'siz) */}
        {clubs.docs.length > 0 && (
          <section className="wrap section max-tab:hidden">
            <div className="grid lap:grid-cols-[5fr_7fr] items-start gap-16">
              <div className="flex flex-col gap-2.5">
                <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                  {t('nav.life')}
                </span>
                <h2 className="m-0 text-[40px] leading-[1.12] font-extrabold tracking-[-.02em]">
                  {t('life.clubs')}
                </h2>
                <p className="m-0 text-xl leading-[1.6] font-medium text-subtle">
                  {t('life.clubsLead', { count: clubs.docs.length })}
                </p>
                <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6">
                  <h3 className="m-0 text-lg font-extrabold">{t('life.clubsJoinTitle')}</h3>
                  <p className="m-0 text-base leading-[1.55] text-muted">
                    {t('life.clubsJoinText')}
                  </p>
                  <Link href="/aloqa" className="btn btn-line mt-1 self-start">
                    {t('life.contactUs')} <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
              <ol className="m-0 grid list-none grid-cols-2 gap-x-10 border-b border-line p-0">
                {clubs.docs.map((c, i) => (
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
                    <div className="flex min-w-0 flex-col gap-1">
                      <h3 className="m-0 text-xl leading-[1.3] font-extrabold">{c.title}</h3>
                      {c.description && (
                        <p className="m-0 text-base leading-[1.55] text-muted">{c.description}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {clubs.docs.length > 0 && (
          <section className="wrap section tab:hidden">
            <h2 className="h2 mb-6">{t('life.clubs')}</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-4">
              {clubs.docs.map((c) => (
                <div
                  key={c.id}
                  data-reveal
                  className="flex min-h-[150px] flex-col justify-end gap-2 rounded-3xl border border-line p-6 transition-colors duration-300 hover:border-accent"
                >
                  <h3 className="m-0 text-xl font-bold">{c.title}</h3>
                  {c.description && (
                    <p className="m-0 text-lg leading-[1.55] text-muted lap:text-xl">
                      {c.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Kompyuter (P variant): eng so'nggi sport xabari chapda katta (izohi bilan),
            qolganlari o'ngda kichik rasmli qatorlar; "Sport" belgisi va o'qish vaqti yo'q */}
        {sport.docs.length > 0 &&
          (() => {
            const [lead, ...rest] = sport.docs.map((n) => toNewsItem(n, locale, t))
            return (
              <section className="wrap section max-tab:hidden">
                <div className="mb-10 flex items-end justify-between gap-10">
                  <div className="flex flex-col gap-2.5">
                    <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                      {t('nav.life')}
                    </span>
                    <h2 className="m-0 text-[40px] leading-[1.12] font-extrabold tracking-[-.02em]">
                      {t('life.sportTitle')}
                    </h2>
                    <p className="m-0 text-xl leading-[1.6] font-medium text-subtle">
                      {t('life.sportLead')}
                    </p>
                  </div>
                  <Link
                    href="/yangiliklar?turkum=sport"
                    className="flex flex-none items-center gap-2 text-base font-bold text-accent"
                  >
                    {t('life.allSport')} <ArrowRight size={18} />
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

        {sport.docs.length > 0 && (
          <section className="wrap section tab:hidden">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="flex max-w-[720px] flex-col gap-2.5">
                <h2 className="h2">{t('life.sportTitle')}</h2>
                <p className="m-0 text-lg leading-[1.6] text-muted lap:text-xl">
                  {t('life.sportLead')}
                </p>
              </div>
              <Link href="/yangiliklar?turkum=sport" className="btn btn-line">
                {t('life.allSport')} <ArrowRight size={18} />
              </Link>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-x-6 gap-y-3 tab:gap-y-10">
              {sport.docs.map((n) => (
                <NewsCard key={n.id} n={toNewsItem(n, locale, t)} />
              ))}
            </div>
          </section>
        )}

        {/* Kompyuter (R variant): chapda sarlavha va yengil "Talabalarga yordam" bloki, o'ngda
            barcha tadbirlar — katta qizil kun, oy va yil, turkum va hafta kuni. Tepadagi
            "Barchasi" (#tadbirlar) shu yerga olib keladi */}
        {(lifeEvents.length > 0 || hasSupport) && (
          <section
            id="tadbirlar"
            className={`wrap section grid scroll-mt-6 items-start gap-16 max-tab:hidden ${lifeEvents.length > 0 ? 'lap:grid-cols-[5fr_7fr]' : ''}`}
          >
            <div className="flex flex-col gap-2.5">
              {lifeEvents.length > 0 && (
                <>
                  <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                    {t('nav.life')}
                  </span>
                  <h2 className="m-0 text-[40px] leading-[1.12] font-extrabold tracking-[-.02em]">
                    {t('life.events')}
                  </h2>
                  <p className="m-0 text-xl leading-[1.6] font-medium text-subtle">
                    {t('life.eventsLead')}
                  </p>
                </>
              )}
              {hasSupport && (
                <div
                  className={`flex flex-col gap-3 ${lifeEvents.length > 0 ? 'mt-6 border-t border-line pt-6' : ''}`}
                >
                  <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                    {t('life.support')}
                  </span>
                  {g.supportTitle && (
                    <h3 className="m-0 text-[22px] leading-[1.3] font-extrabold">
                      {g.supportTitle}
                    </h3>
                  )}
                  {g.supportText && (
                    <p className="m-0 text-base leading-[1.6] text-muted">{g.supportText}</p>
                  )}
                  <Link href="/aloqa" className="btn btn-line mt-1 self-start">
                    {t('life.contactUs')} <ArrowRight size={18} />
                  </Link>
                </div>
              )}
            </div>
            {lifeEvents.length > 0 && (
              <div className="border-b border-line">
                {lifeEvents.map((e) => {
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
                })}
              </div>
            )}
          </section>
        )}

        {(hasEvents || hasSupport) && (
          <section
            className={`wrap section grid gap-6 tab:hidden ${hasEvents && hasSupport ? 'lap:grid-cols-[2fr_1fr]' : ''}`}
          >
            {hasEvents && (
              <div className="flex flex-col">
                <h2 className="h2s mb-4">{t('life.events')}</h2>
                {events.docs.map((e) => (
                  <EventRow
                    key={e.id}
                    title={e.title}
                    kind={e.kind}
                    date={dayMonth(e.date, locale)}
                    href={cmsHref(e.link, locale)}
                  />
                ))}
              </div>
            )}
            {hasSupport && (
              // Tadbirlar bo'lmasa blok butun kenglikda: chapda matn, o'ngda tugma
              <div
                data-reveal
                className={`flex gap-5 self-start rounded-3xl bg-[linear-gradient(120deg,color-mix(in_srgb,var(--accent)_80%,#000)_0%,var(--accent)_55%,color-mix(in_srgb,var(--accent)_75%,#ff3b5c)_100%)] p-7 text-white tab:p-10 ${hasEvents ? 'flex-col' : 'flex-col lap:flex-row lap:items-center lap:justify-between'}`}
              >
                <div className="flex max-w-[760px] flex-col gap-3">
                  <span className="text-[13px] font-bold tracking-[.08em] text-white/80">
                    {t('life.support')}
                  </span>
                  {g.supportTitle && (
                    <h2 className="m-0 text-2xl font-extrabold tab:text-[28px]">
                      {g.supportTitle}
                    </h2>
                  )}
                  {g.supportText && (
                    <p className="m-0 text-lg leading-[1.6] text-white/90 lap:text-xl">
                      {g.supportText}
                    </p>
                  )}
                </div>
                <Link href="/aloqa" className="btn btn-white flex-none self-start lap:self-center">
                  {t('life.contactUs')}
                </Link>
              </div>
            )}
          </section>
        )}

        <ApplySection locale={locale} />
      </div>
    </>
  )
}
