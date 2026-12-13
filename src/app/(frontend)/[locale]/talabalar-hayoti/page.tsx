import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ApplySection } from '@/components/ApplySection'
import { EventRow, NewsCard } from '@/components/cards'
import { ArrowRight } from '@/components/icons'
import { MobileLife } from '@/components/MobileLife'
import { CmsImage, PageBanner } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { cmsHref, getGlobal, list, mediaUrl } from '@/lib/cms'
import { dayMonth, filled } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, g] = await Promise.all([getTranslations({ locale }), getGlobal('student-life', locale)])
  return {
    alternates: alternates(locale, '/talabalar-hayoti'),
    title: t.raw('titles.life').join(''),
    description: g.intro || undefined,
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
  const facilities = g.facilities ?? []
  const hasSupport = !!(g.supportTitle || g.supportText)
  const hasEvents = events.docs.length > 0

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
        <PageBanner
          crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.life') }]}
          parts={t.raw('titles.life')}
          media={g.image}
          lead={g.intro}
        />

        {/* Kampus: rasm bo'lsa rasm (hoverda kattalashadi), bo'lmasa kulrang kartada tartib raqami;
          izoh raqam bilan boshlansa ("180 o'rin") raqam katta qilib, sanab chiqiladi */}
        {facilities.length > 0 && (
          <section className="wrap section">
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

        {clubs.docs.length > 0 && (
          <section className="wrap section">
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

        {sport.docs.length > 0 && (
          <section className="wrap section">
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

        {(hasEvents || hasSupport) && (
          <section
            className={`wrap section grid gap-6 ${hasEvents && hasSupport ? 'lap:grid-cols-[2fr_1fr]' : ''}`}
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
