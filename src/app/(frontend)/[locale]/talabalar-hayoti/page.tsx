import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ApplySection } from '@/components/ApplySection'
import {
  ArrowRight,
  BedIcon,
  BookOpenIcon,
  BuildingIcon,
  CalendarIcon,
  ChevronRight,
  MonitorIcon,
  RobotIcon,
} from '@/components/icons'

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
  const [t, g, clubs, events, sport] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('student-life', locale),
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

  // Namunaviy ("[Tadbir nomi]") tadbirlar kompyuterdagi yuqori ro'yxatda ko'rsatilmaydi
  const lifeEvents = events.docs.filter((e) => filled(e.title))

  return (
    <>
      {/* life-page: telefonda oq fon va yengil qalinlik (globals.css) */}
      <div className="life-page">
        {/* Kompyuter (≥1101px): sarlavha, ostida chapda rasm-karta (sarlavha rasm ustida),
            o'ngda yaqin tadbirlar. Planshetda eski banner (tab:hidden) */}
        <section className="wrap pt-6" data-no-reveal>
          <div className="flex max-w-[820px] flex-col gap-[18px]">
            <Crumbs items={[{ label: t('common.home'), href: '/' }, { label: t('nav.life') }]} />
            <AccentTitle parts={t.raw('titles.life')} />
            {g.intro && <p className="lead mask-lead m-0 max-tab:text-base">{g.intro}</p>}
          </div>
          {(mediaUrl(g.image, 'hero') || lifeEvents.length > 0) && (
            <div
              className={`mt-9 grid gap-7 ${mediaUrl(g.image, 'hero') && lifeEvents.length > 0 ? 'mid:grid-cols-[minmax(0,1fr)_320px] lap:grid-cols-[minmax(0,1fr)_380px]' : ''}`}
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
                          <span className="absolute inset-x-8 bottom-7 flex flex-col gap-2.5 text-white max-tab:inset-x-5 max-tab:bottom-5">
                            <span className="line-clamp-2 text-[32px] leading-[1.2] font-extrabold tracking-[-.015em] max-tab:text-xl">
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
                  const cls =
                    'group relative h-[440px] overflow-hidden max-tab:-mx-4 max-tab:h-[300px]'
                  return hero ? (
                    <Link href={`/yangiliklar/${hero.slug}`} className={cls}>
                      {card}
                    </Link>
                  ) : (
                    <div className={cls}>{card}</div>
                  )
                })()}
              {/* Telefonda yashirin: shu tadbirlar pastdagi "Tadbirlar" bo'limida ro'yxatda bor */}
              {lifeEvents.length > 0 && (
                <div className="flex flex-col gap-3 max-tab:hidden">
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <span className="inline-flex h-[30px] items-center gap-1.5 rounded-[10px] border border-accent/25 px-3 text-[13px] font-bold text-grad">
                      <CalendarIcon size={14} />
                      {t('life.events')}
                    </span>
                    <a href="#tadbirlar" className="link-more">
                      {t('common.all')}
                      <ArrowRight />
                    </a>
                  </div>
                  {lifeEvents.slice(0, 4).map((e) => {
                    const dm = dayMonth(e.date, locale)
                    const inner = (
                      <>
                        <span className="flex size-[60px] flex-none flex-col items-center justify-center rounded-[10px] bg-grad text-white">
                          <span className="text-[22px] leading-none font-bold">
                            {dm?.day ?? '—'}
                          </span>
                          <span className="mt-0.5 text-[13px] font-semibold tracking-[.06em] uppercase opacity-85">
                            {dm?.month ?? ''}
                          </span>
                        </span>
                        <span className="flex min-w-0 flex-col gap-1">
                          {e.kind && (
                            <span className="text-[13px] font-semibold tracking-[.08em] text-grad uppercase">
                              {e.kind}
                            </span>
                          )}
                          <span className="line-clamp-2 text-base leading-[1.35] font-bold">
                            {e.title}
                          </span>
                        </span>
                      </>
                    )
                    const href = cmsHref(e.link, locale)
                    const cls =
                      'flex items-center gap-4 rounded-[10px] border border-line bg-paper p-3.5'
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
              <section className="wrap section max-tab:bg-canvas">
                <div className="grid mid:grid-cols-[5fr_7fr] mid:gap-10 lap:grid-cols-[5fr_7fr] lap:gap-16 items-start gap-16 max-tab:gap-8">
                  <div className="flex flex-col gap-2.5">
                    <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                      {t('life.campusTag')}
                    </span>
                    <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.12] font-extrabold tracking-[-.02em] max-tab:font-bold">
                      {t('life.campus')}
                    </h2>
                    <p className="m-0 text-xl leading-[1.6] font-medium text-subtle max-tab:text-base max-tab:font-normal">
                      {t('life.campusLead')}
                    </p>
                    {main?.num && (
                      <div className="mt-6 flex flex-col gap-1.5 border-t border-line pt-6">
                        <span className="flex items-baseline gap-2">
                          <span
                            data-countup
                            className="text-[44px] leading-none font-extrabold tabular-nums tab:text-[64px] tracking-[-.03em] text-grad max-tab:text-[32px]"
                          >
                            {main.num.value}
                          </span>
                          {main.num.unit && (
                            <span className="text-[22px] font-bold max-tab:text-xl">
                              {main.num.unit}
                            </span>
                          )}
                        </span>
                        <span className="text-base text-muted">{main.f.title}</span>
                      </div>
                    )}
                  </div>
                  {/* Telefon: har bir obyekt alohida oq karta (yumaloq, yengil soya, o'ngda strelka) */}
                  <div className="border-b border-line max-tab:flex max-tab:flex-col max-tab:gap-3 max-tab:border-b-0">
                    {items.map(({ f, Icon, num }) => {
                      const text = num ? num.text : f.text
                      // Kutubxona (izohida "nurlib") — Axborot-resurs markazi sahifasiga olib boradi
                      const isLibrary = /nurlib/i.test(f.text ?? '')
                      const rowClass =
                        'grid grid-cols-[52px_minmax(0,1fr)] items-center gap-5 border-t border-line py-[22px] max-tab:grid-cols-[52px_minmax(0,1fr)_auto] max-tab:gap-4 max-tab:rounded-2xl max-tab:border-t-0 max-tab:bg-paper max-tab:p-4 max-tab:shadow-[0_6px_20px_rgba(17,24,39,.07)]'
                      const inner = (
                        <>
                          {mediaUrl(f.image) ? (
                            <CmsImage
                              media={f.image}
                              label={f.title}
                              className="size-[52px] rounded-xl"
                              sizes="52px"
                            />
                          ) : (
                            <span className="flex size-[52px] items-center justify-center rounded-xl bg-grad text-white">
                              <Icon size={24} strokeWidth={2} />
                            </span>
                          )}
                          <div className="flex min-w-0 flex-col gap-1">
                            <h3 className="m-0 text-xl leading-[1.3] font-bold max-tab:text-base max-tab:font-semibold!">
                              {f.title}
                            </h3>
                            {text && (
                              // Qisqa izohlar telefonda chapdan (ikki tomonga tekislansa bo'shliq katta bo'ladi)
                              <p className="m-0 text-base leading-[1.55] text-muted max-tab:text-[15px] max-tab:text-left! max-tab:hyphens-none!">
                                {text}
                              </p>
                            )}
                          </div>
                          <ChevronRight size={20} className="text-subtle tab:hidden" />
                          {isLibrary && (
                            <ArrowRight
                              size={20}
                              className="text-accent transition-transform group-hover:translate-x-1 max-tab:hidden"
                            />
                          )}
                        </>
                      )
                      return isLibrary ? (
                        <Link
                          key={f.id ?? f.title}
                          href="/talabalar-hayoti/axborot-resurs-markazi"
                          data-reveal
                          className={`${rowClass} group tab:grid-cols-[52px_minmax(0,1fr)_auto] [&_h3]:transition-colors hover:[&_h3]:text-accent`}
                        >
                          {inner}
                        </Link>
                      ) : (
                        <div key={f.id ?? f.title} data-reveal className={rowClass}>
                          {inner}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </section>
            )
          })()}

        {/* Kompyuter (N variant): chapda sarlavha va "qanday qo'shilish", o'ngda
            kulrang "01–08" raqamli 2 ustunli ro'yxat (kartasiz, hover'siz) */}
        {clubs.docs.length > 0 && (
          <section className="wrap section">
            <div className="grid mid:grid-cols-[5fr_7fr] mid:gap-10 lap:grid-cols-[5fr_7fr] lap:gap-16 items-start gap-16">
              <div className="flex flex-col gap-2.5">
                <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  {t('life.clubsTag')}
                </span>
                <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.12] font-extrabold tracking-[-.02em] max-tab:font-bold">
                  {t('life.clubs')}
                </h2>
                <p className="m-0 text-xl leading-[1.6] font-medium text-subtle max-tab:text-base max-tab:font-normal">
                  {t('life.clubsLead', { count: clubs.docs.length })}
                </p>
                <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6">
                  <h3 className="m-0 text-lg font-bold max-tab:text-base">
                    {t('life.clubsJoinTitle')}
                  </h3>
                  <p className="m-0 text-base leading-[1.55] text-muted">
                    {t('life.clubsJoinText')}
                  </p>
                  <Link href="/aloqa" className="link-more mt-1 min-h-11 self-start">
                    {t('life.contactUs')} <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
              <ol className="m-0 grid list-none gap-x-10 border-b border-line p-0 tab:grid-cols-2">
                {clubs.docs.map((c, i) => (
                  <li
                    key={c.id}
                    data-reveal
                    className="grid grid-cols-[56px_minmax(0,1fr)] items-baseline gap-3 border-t border-line py-[22px] max-tab:grid-cols-[36px_minmax(0,1fr)] max-tab:py-4"
                  >
                    <span
                      aria-hidden="true"
                      className="text-2xl font-extrabold text-subtle tabular-nums max-tab:text-base max-tab:font-bold"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="flex min-w-0 flex-col gap-1">
                      <h3 className="m-0 text-xl leading-[1.3] font-bold max-tab:text-base max-tab:font-semibold!">
                        {c.title}
                      </h3>
                      {c.description && (
                        <p className="m-0 text-base leading-[1.55] text-muted max-tab:text-[15px]">
                          {c.description}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* Kompyuter (P variant): eng so'nggi sport xabari chapda katta (izohi bilan),
            qolganlari o'ngda kichik rasmli qatorlar; "Sport" belgisi va o'qish vaqti yo'q */}
        {sport.docs.length > 0 &&
          (() => {
            const [lead, ...rest] = sport.docs.map((n) => toNewsItem(n, locale, t))
            return (
              <section className="wrap section">
                <div className="mb-10 flex items-end justify-between gap-10 max-tab:mb-6 max-tab:flex-col max-tab:items-start max-tab:gap-2">
                  <div className="flex flex-col gap-2.5">
                    <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                      {t('life.sportTag')}
                    </span>
                    <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.12] font-extrabold tracking-[-.02em] max-tab:font-bold">
                      {t('life.sportTitle')}
                    </h2>
                    <p className="m-0 text-xl leading-[1.6] font-medium text-subtle max-tab:text-base max-tab:font-normal">
                      {t('life.sportLead')}
                    </p>
                  </div>
                  <Link href="/yangiliklar?turkum=sport" className="link-more min-h-11">
                    {t('life.allSport')} <ArrowRight size={18} />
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
                            <h3 className="m-0 line-clamp-3 text-[19px] leading-[1.35] font-bold max-tab:text-base [overflow-wrap:anywhere] transition-colors duration-150 ease-out group-hover:text-grad">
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

        {/* Kompyuter (R variant): chapda sarlavha va yengil "Talabalarga yordam" bloki, o'ngda
            barcha tadbirlar — katta qizil kun, oy va yil, turkum va hafta kuni. Tepadagi
            "Barchasi" (#tadbirlar) shu yerga olib keladi */}
        {(lifeEvents.length > 0 || hasSupport) && (
          <section
            id="tadbirlar"
            className={`wrap section grid scroll-mt-6 items-start gap-16 ${lifeEvents.length > 0 ? 'mid:grid-cols-[5fr_7fr] mid:gap-10 lap:grid-cols-[5fr_7fr] lap:gap-16' : ''}`}
          >
            <div className="flex flex-col gap-2.5">
              {lifeEvents.length > 0 && (
                <>
                  <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                    {t('life.eventsTag')}
                  </span>
                  <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.12] font-extrabold tracking-[-.02em] max-tab:font-bold">
                    {t('life.events')}
                  </h2>
                  <p className="m-0 text-xl leading-[1.6] font-medium text-subtle max-tab:text-base max-tab:font-normal">
                    {t('life.eventsLead')}
                  </p>
                </>
              )}
              {hasSupport && (
                <div
                  className={`flex flex-col gap-3 ${lifeEvents.length > 0 ? 'mt-6 border-t border-line pt-6 max-tab:hidden' : ''}`}
                >
                  <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                    {t('life.support')}
                  </span>
                  {g.supportTitle && (
                    <h3 className="m-0 text-[22px] leading-[1.3] font-bold max-tab:text-xl">
                      {g.supportTitle}
                    </h3>
                  )}
                  {g.supportText && (
                    <p className="m-0 text-base leading-[1.6] text-muted">{g.supportText}</p>
                  )}
                  <Link href="/aloqa" className="link-more mt-1 min-h-11 self-start">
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
                        <span className="text-[28px] tab:text-[40px] leading-none font-extrabold tracking-[-.02em] text-grad max-tab:text-[32px]">
                          {dm?.day ?? '—'}
                        </span>
                        <span className="text-[13px] font-semibold tracking-[.06em] whitespace-nowrap text-subtle uppercase">
                          {dm?.month} {yw?.year}
                        </span>
                      </span>
                      <span className="flex min-w-0 flex-col gap-1.5">
                        <span className="text-[13px] font-bold tracking-[.06em]">
                          {e.kind && <span className="text-grad uppercase">{e.kind}</span>}
                          {e.kind && yw && <span className="text-subtle"> · </span>}
                          {yw && <span className="text-subtle">{yw.weekday}</span>}
                        </span>
                        <span
                          className={`text-xl leading-[1.35] font-bold max-tab:text-base max-tab:font-semibold! ${href ? 'transition-colors duration-150 ease-out group-hover:text-grad' : ''}`}
                        >
                          {e.title}
                        </span>
                      </span>
                    </>
                  )
                  const cls =
                    'group grid grid-cols-[96px_minmax(0,1fr)] items-center gap-6 border-t border-line py-[22px] max-tab:grid-cols-[76px_minmax(0,1fr)] max-tab:gap-4 max-tab:py-4'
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
            {/* Telefon: "Talabalarga yordam" bloki tadbirlar ro'yxatidan keyin */}
            {hasSupport && lifeEvents.length > 0 && (
              <div className="flex flex-col gap-3 tab:hidden">
                <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  {t('life.support')}
                </span>
                {g.supportTitle && (
                  <h3 className="m-0 text-xl leading-[1.3] font-bold">{g.supportTitle}</h3>
                )}
                {g.supportText && (
                  <p className="m-0 text-base leading-[1.6] text-muted">{g.supportText}</p>
                )}
                <Link href="/aloqa" className="link-more mt-1 min-h-11 self-start">
                  {t('life.contactUs')} <ArrowRight size={18} />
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
