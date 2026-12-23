import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Image from 'next/image'

import { RailDots } from '@/components/client/RailDots'
import { AdmissionSteps } from '@/components/AdmissionSteps'
import { Typewriter } from '@/components/client/Typewriter'
import { HistoryCycle } from '@/components/client/HistoryCycle'
import { ApplySection } from '@/components/ApplySection'
import { ArrowRight, ArrowUpRight } from '@/components/icons'
import { AccentTitle, CmsImage, Crumbs } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaUrl } from '@/lib/cms'
import { formatDate } from '@/lib/format'
import { alternates, metaDesc } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

// Havoladan sayt nomini oladi: https://www.lex.uz/... -> lex.uz
const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, a] = await Promise.all([getTranslations({ locale }), getGlobal('about', locale)])
  return {
    alternates: alternates(locale, '/universitet'),
    title: t.raw('titles.about').join(''),
    description: metaDesc(a.intro || undefined),
  }
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, a, leaders, docs, admission, programs] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('about', locale),
    list('leaders', locale, { sort: 'order' }),
    list('documents', locale, { where: { showOnAbout: { equals: true } }, sort: 'order' }),
    getGlobal('admission', locale),
    list('programs', locale, { sort: 'order' }),
  ])
  const paragraphs = (a.intro ?? '')
    .split(/\n\s*\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  const values = a.valuesList ?? []
  // Rahbariyat (kompyuter): rektor rasmi gorizontal — boshqacha qirqiladi
  const rector = leaders.docs.find((l) => l.isRector) ?? leaders.docs[0]
  // "1 450" kabi raqamlar qatorga bo'linmasin
  // Tarix: 2021-yilgacha Hindiston (Bengaluru), 2021-yildan Jizzax
  const history = a.history ?? []
  const founded = history.findIndex((h) => Number(h.year) >= 2021)
  const keepNumbers = (x: string) => x.replace(/(\d) (\d{3})/g, '$1\u00a0$2')
  const levels = (['bachelor', 'master'] as const)
    .map((level) => ({ level, items: programs.docs.filter((p) => p.level === level) }))
    .filter((g) => g.items.length > 0)

  return (
    <>
      {/* Telefonda bosh sahifadagidek oq fon va yengil qalinlik (globals.css) */}
      <div className="about-page">
        {/* Kompyuter (≥1101px): matn rasm tepasida, rasm alohida, ostida fakt kartalari.
          Rasm balandligi ekranga qarab: hero kartalar bilan birinchi ekranga sigadi */}
        <section className="wrap pt-6" data-no-reveal>
          <div className="flex flex-col gap-3 pt-1 pb-6">
            <Crumbs items={[{ label: t('common.home'), href: '/' }, { label: t('nav.about') }]} />
            <AccentTitle parts={t.raw('titles.about')} />
          </div>
          <div className="relative h-[clamp(300px,calc(100svh-390px),480px)] overflow-hidden bg-soft max-tab:-mx-4 max-tab:aspect-[4/3] max-tab:h-auto">
            {mediaUrl(a.image, 'hero') && (
              <Image
                src={mediaUrl(a.image, 'hero')!}
                alt={t('about.dPhoto')}
                fill
                sizes="1280px"
                priority
                className="object-cover object-[60%_35%]"
              />
            )}
          </div>
        </section>

        {/* Kompyuter: qisqacha ma'lumot — chapda matn, o'ngda dasturlar ro'yxati */}
        {paragraphs.length > 0 && (
          <section className="wrap section grid lap:grid-cols-[minmax(0,1fr)_460px] items-start gap-16">
            <div className="flex flex-col gap-[22px]">
              <div className="flex flex-col gap-3.5">
                <span className="flex items-center gap-3 text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {t('about.dAboutKicker')}
                </span>
                <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] max-tab:font-bold text-ink">
                  {t('about.dAboutTitle')}
                </h2>
              </div>
              {paragraphs.map((x, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'text-long m-0 text-[19px] leading-[1.65] font-medium text-ink max-tab:text-base max-tab:leading-[1.6]'
                      : 'text-long m-0 text-lg leading-[1.7] text-muted max-tab:text-[15px] max-tab:leading-[1.65]'
                  }
                >
                  {keepNumbers(x)}
                </p>
              ))}
            </div>
            {levels.length > 0 && (
              <div className="flex flex-col gap-8 pt-1.5">
                {levels.map((g) => (
                  <div key={g.level} className="flex flex-col">
                    <div className="flex items-baseline justify-between pb-3">
                      <h3 className="m-0 text-[13px] font-semibold tracking-[.1em] text-grad uppercase">
                        {t(`common.${g.level}`)}
                      </h3>
                      {g.items[0].years && (
                        <span className="text-[13px] font-semibold text-subtle">
                          {t('program.yearsValue', { n: g.items[0].years })}
                        </span>
                      )}
                    </div>
                    <ul className="m-0 list-none border-b border-line p-0">
                      {g.items.map((p) => (
                        <li key={p.id} className="border-t border-line">
                          <Link
                            href={`/talim/${p.slug}`}
                            className="group grid grid-cols-[104px_minmax(0,1fr)_18px] items-center gap-4 py-4"
                          >
                            <b className="text-[17px] font-bold text-ink max-tab:text-base">
                              {p.degree}
                            </b>
                            <span className="text-[15px] leading-[1.4] text-muted transition-colors group-hover:text-ink">
                              {p.title}
                            </span>
                            <ArrowRight
                              width={18}
                              height={18}
                              className="text-accent transition-transform group-hover:translate-x-1"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Kompyuter (≥1101px): missiya keng rasm ustida */}
        {a.mission && (
          <section className="wrap section">
            <div className="relative h-[520px] overflow-hidden bg-ink text-white max-tab:-mx-4 max-tab:flex max-tab:h-auto max-tab:min-h-[440px] max-tab:flex-col max-tab:justify-end">
              {mediaUrl(a.missionImage, 'hero') && (
                <Image
                  src={mediaUrl(a.missionImage, 'hero')!}
                  alt=""
                  fill
                  sizes="1280px"
                  className="object-cover object-[50%_40%]"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(90deg,rgba(20,6,10,.92)_0%,rgba(20,6,10,.8)_42%,rgba(20,6,10,.25)_70%,rgba(20,6,10,.1)_100%)] max-tab:bg-[linear-gradient(180deg,rgba(20,6,10,.35)_0%,rgba(20,6,10,.9)_38%,rgba(20,6,10,.97)_100%)]"
              />
              {/* Telefonda matn rasm ustida pastda, ekran kengligida */}
              <div className="absolute top-16 left-16 flex w-[600px] flex-col gap-5 max-tab:relative max-tab:top-auto max-tab:left-auto max-tab:w-auto max-tab:gap-4 max-tab:px-5 max-tab:pt-24 max-tab:pb-8">
                <h2 className="m-0 flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-grad-bright uppercase max-tab:bg-none! max-tab:font-semibold max-tab:text-[#FFC9D1]!">
                  <span
                    aria-hidden="true"
                    className="h-0.5 w-7 bg-accent-bright max-tab:bg-[#FFC9D1]"
                  />
                  {t('about.ourMission')}
                </h2>
                {/* Telefon: shior rasm ustida — chapga tekis (so'zlar orasida bo'shliq ochilmaydi), o'rtacha qalinlik */}
                <p className="m-0 text-[27px] leading-[1.45] font-semibold tracking-[-.015em] max-tab:text-xl max-tab:leading-[1.5] max-tab:font-medium! max-tab:tracking-normal max-tab:text-left! max-tab:hyphens-none!">
                  <Typewriter text={a.mission} speed={32} />
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Kompyuter: tarix — gorizontal vaqt chizig'i; ikki davr, asosiy sana 2021 */}
        {history.length > 0 && (
          <section className="wrap section flex flex-col gap-10">
            <div className="flex items-end justify-between gap-12 max-tab:flex-col max-tab:items-start max-tab:gap-4">
              <div className="flex flex-col gap-3.5">
                <span className="flex items-center gap-3 text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {t('about.history')}
                </span>
                <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] max-tab:font-bold text-ink">
                  {t('about.dHistTitle', { year: history[0].year ?? '' })}
                </h2>
              </div>
              <p className="m-0 max-w-[460px] text-[17px] leading-[1.6] text-muted max-tab:text-base">
                {t('about.dHistLead')}
              </p>
            </div>
            {/* Planshetda tarix chizig'i gorizontal suriladi (ustunlar siqilmasligi uchun); telefonda vertikal */}
            <div className="max-lap:-mx-4 max-lap:overflow-x-auto max-lap:px-4 max-lap:pb-3 tab:max-lap:-mx-8 tab:max-lap:px-8 max-tab:mx-0 max-tab:overflow-visible max-tab:px-0 max-tab:pb-0">
              {founded > 0 && (
                <div
                  aria-hidden="true"
                  className="grid max-lap:min-w-[940px] max-tab:hidden"
                  style={{ gridTemplateColumns: `repeat(${history.length}, minmax(0, 1fr))` }}
                >
                  {[
                    { span: founded, label: t('about.dEraIndia'), place: t('about.dEraIndiaCity') },
                    {
                      span: history.length - founded,
                      label: t('about.dEraUz'),
                      place: t('about.dEraUzCity'),
                    },
                  ].map((e) => (
                    <div
                      key={e.label}
                      className="flex flex-col gap-2.5 pr-7"
                      style={{ gridColumn: `span ${e.span}` }}
                    >
                      <span className="flex items-baseline gap-2.5">
                        <b className="text-[13px] font-semibold tracking-[.1em] text-ink uppercase">
                          {e.label}
                        </b>
                        <span className="text-[13px] font-semibold text-subtle">{e.place}</span>
                      </span>
                      <span className="h-0.5 rounded-full bg-line" />
                    </div>
                  ))}
                </div>
              )}
              <HistoryCycle
                items={history}
                founded={founded}
                gapLabel={
                  founded > 0 &&
                  Number(history[founded]?.year) - Number(history[founded - 1]?.year) > 0
                    ? t('about.dHistGap', {
                        n: Number(history[founded].year) - Number(history[founded - 1].year),
                      })
                    : null
                }
              />
            </div>
          </section>
        )}

        {/* Kompyuter: raqamlar tasmasi — qizil blokda kartasiz, 5 ta teng ustun, raqam va izoh */}
        {!!a.facts?.length && (
          <section className="wrap section">
            <div className="relative overflow-hidden bg-grad px-4 pt-10 pb-10 text-white max-tab:-mx-4 tab:px-10 tab:pt-14 tab:pb-[60px]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[200px] -right-40 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,.12),rgba(255,255,255,0))]"
              />
              <div className="relative flex flex-col gap-3.5 px-2 pb-8 tab:px-6 tab:pb-11">
                <span className="flex items-center gap-3 text-[13px] font-semibold tracking-[.12em] text-white/75 uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-white/60" />
                  {t('about.dNumbersKicker')}
                </span>
                <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] max-tab:font-bold text-white">
                  {t('about.inNumbers')}
                </h2>
              </div>
              <ul
                className="relative m-0 grid list-none grid-cols-2 gap-y-9 p-0 max-tab:gap-x-4 max-tab:gap-y-6 max-tab:rounded-[10px] max-tab:border max-tab:border-white/20 max-tab:bg-white/10 max-tab:p-5 tab:grid-cols-3 tab:max-lap:[&>li:nth-child(3n+1)]:border-l-0 lap:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
                style={{ '--n': a.facts.length } as CSSProperties}
              >
                {a.facts.map((f, i) => {
                  const m = (f.value ?? '').match(/^(.*?)(\+?)$/)
                  // Telefon: bosh sahifadagi "Raqamlarda" kabi — shaffof karta ichida birinchi raqam katta,
                  // chiziq ostida qolganlari 2 ustunda
                  const lead = i === 0
                  return (
                    <li
                      key={f.id ?? i}
                      className={`flex flex-col gap-3 px-3 max-tab:px-0 tab:px-6 ${i > 0 ? 'border-l border-white/[.18] max-tab:gap-2 max-tab:border-l-0' : ''} ${lead ? 'max-tab:col-span-2 max-tab:border-b max-tab:border-white/25 max-tab:pb-6' : ''}`}
                    >
                      <span
                        className={`text-[32px] leading-none font-extrabold ${lead ? 'max-tab:text-[48px] max-tab:leading-[.9]' : ''} tab:text-[clamp(38px,3vw,48px)] tracking-[-.035em] whitespace-nowrap tabular-nums`}
                      >
                        <span data-countup>{m?.[1] ?? f.value}</span>
                        {m?.[2] && (
                          <span className="text-accent-light max-tab:text-white">{m[2]}</span>
                        )}
                      </span>
                      <span
                        className={`text-[13px] leading-[1.4] [overflow-wrap:anywhere] text-white/80 hyphens-auto tab:text-base ${lead ? 'max-tab:text-base max-tab:text-white/90' : 'max-tab:text-[15px] max-tab:text-white/85'}`}
                      >
                        {f.label}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>
        )}

        {/* Kompyuter: qadriyatlar — shior sarlavha, kartasiz ustunlar (tepada chiziq) */}
        {values.length > 0 && (
          <section className="wrap section flex flex-col gap-12">
            <div className="flex flex-col gap-3.5">
              {a.values && (
                <span className="flex items-center gap-3 text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {t('about.ourValues')}
                </span>
              )}
              <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] max-tab:font-bold text-ink">
                {a.values || t('about.ourValues')}
              </h2>
            </div>
            <ul
              className="m-0 grid list-none gap-8 p-0 tab:grid-cols-2 tab:gap-10 lap:grid-cols-[repeat(var(--n),minmax(0,1fr))] lap:gap-12"
              style={{ '--n': Math.min(values.length, 4) } as CSSProperties}
            >
              {values.map((v, i) => (
                <li
                  key={v.id ?? i}
                  className="relative flex flex-col gap-3.5 border-t-2 border-line pt-7 max-tab:gap-2.5 max-tab:pt-5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 left-0 h-0.5 w-12 bg-accent"
                  />
                  <h3 className="m-0 text-[26px] leading-[1.2] font-extrabold tracking-[-.015em] text-ink max-tab:text-xl max-tab:font-bold">
                    {v.title}
                  </h3>
                  {v.text && (
                    <p className="m-0 max-w-[36ch] text-[17px] leading-[1.65] text-muted max-tab:text-[15px]">
                      {v.text}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {leaders.docs.length > 0 && (
          <section id="rahbariyat" className="wrap section scroll-mt-6">
            {/* Kompyuter: bir qatorda teng kartalar. Telefon: yon tomonga suriladigan kartalar,
              ostida nuqtalar va "1 / 5" */}
            <div className="flex flex-col gap-10 max-tab:gap-5">
              <div className="flex flex-col gap-3.5">
                <span className="flex items-center gap-3 text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {t('about.leadership')}
                </span>
                <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] max-tab:font-bold text-ink">
                  {t('about.dLeadersTitle')}
                </h2>
              </div>
              <ul
                id="leaders-rail"
                className="m-0 grid list-none grid-cols-2 items-start gap-4 p-0 max-tab:-mx-4 max-tab:mt-1 max-tab:flex max-tab:snap-x max-tab:snap-mandatory max-tab:scroll-px-4 max-tab:gap-3 max-tab:overflow-x-auto max-tab:px-4 max-tab:[scrollbar-width:none] max-tab:[&::-webkit-scrollbar]:hidden tab:grid-cols-3 tab:gap-6 lap:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
                style={{ '--n': Math.min(leaders.docs.length, 5) } as CSSProperties}
              >
                {leaders.docs.map((l) => (
                  <li key={l.id} className="max-tab:w-[232px] max-tab:flex-none max-tab:snap-start">
                    <Link
                      href={`/universitet/rahbariyat/${l.slug}`}
                      className="group flex flex-col gap-4 max-tab:gap-3"
                    >
                      <CmsImage
                        media={l.photo}
                        label={t('common.photo')}
                        className={`aspect-[4/5] ${l === rector ? '[&_img]:object-[45%_30%]' : '[&_img]:object-[50%_22%]'}`}
                        sizes="(max-width: 1280px) 20vw, 250px"
                        zoom
                      />
                      <span className="flex flex-col gap-1.5">
                        <b className="self-start text-lg leading-[1.3] font-bold text-ink group-hover:text-grad group-focus-visible:text-grad max-tab:text-base max-tab:font-semibold!">
                          {l.name}
                        </b>
                        <span className="text-[15px] leading-[1.45] text-muted max-tab:text-left max-tab:text-[13px] max-tab:text-subtle">
                          {l.position}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="tab:hidden">
                <RailDots target="leaders-rail" count={leaders.docs.length} autoplay={4500} />
              </div>
            </div>
          </section>
        )}

        {/* Kompyuter: hujjatlar rasmiy reyestr (jadval) ko'rinishida — №, hujjat, sana, manba */}
        {docs.docs.length > 0 && (
          <section className="wrap section flex flex-col gap-9">
            <div className="flex items-end justify-between gap-12">
              <div className="flex flex-col gap-3.5">
                <span className="flex items-center gap-3 text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {t('about.dDocsKicker')}
                </span>
                <h2 className="m-0 text-[28px] tab:text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] max-tab:font-bold text-ink">
                  {t('about.documents')}
                </h2>
              </div>
              <Link href="/ochiq-malumotlar" className="link-more min-h-11 pb-1.5 max-tab:pb-0">
                {t('nav.openData')}
                <ArrowRight size={18} />
              </Link>
            </div>
            <table className="w-full border-collapse border-b border-line max-tab:table-fixed">
              <thead>
                <tr className="text-left text-[13px] font-semibold tracking-[.1em] text-subtle uppercase">
                  <th scope="col" className="w-10 pb-3.5 font-semibold tab:w-14">
                    №
                  </th>
                  <th scope="col" className="pb-3.5 font-semibold">
                    {t('about.dDocTitle')}
                  </th>
                  <th
                    scope="col"
                    className="w-[120px] pb-3.5 font-semibold max-tab:hidden lap:w-[150px]"
                  >
                    {t('about.dDocDate')}
                  </th>
                  <th scope="col" className="w-[170px] pb-3.5 font-semibold max-lap:hidden">
                    {t('about.dDocSource')}
                  </th>
                  <th
                    scope="col"
                    className="w-[104px] pb-3.5 max-tab:w-11 tab:w-[120px] lap:w-[190px]"
                  >
                    <span className="sr-only">{t('about.dDocOpen')}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {docs.docs.map((d, i) => {
                  const file = mediaUrl(d.file)
                  const href = file || d.url || null
                  const source = file
                    ? (file.split('?')[0].split('.').pop() || '').toUpperCase()
                    : d.url
                      ? hostOf(d.url)
                      : null
                  const date = d.publishedAt ? formatDate(d.publishedAt, locale) : ''
                  return (
                    <tr
                      key={d.id}
                      className={`border-t border-line ${href ? 'group transition-colors hover:bg-soft' : ''}`}
                    >
                      <td
                        className={`py-[22px] align-top text-[15px] font-bold tabular-nums ${href ? 'text-grad' : 'text-subtle'}`}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </td>
                      <td className="py-[22px] pr-3 align-top text-base leading-[1.4] font-bold [overflow-wrap:anywhere] hyphens-auto tab:pr-8 tab:text-[17px]">
                        {href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-ink transition-colors group-hover:text-grad"
                          >
                            {d.title}
                          </a>
                        ) : (
                          <>
                            <span className="text-muted">{d.title}</span>
                            {/* Telefonda "hali e'lon qilinmagan" nom ostida */}
                            <span className="mt-1 block text-[13px] font-semibold text-subtle tab:hidden">
                              {t('about.dDocPending')}
                            </span>
                          </>
                        )}
                      </td>
                      <td className="py-[22px] pr-6 text-[15px] whitespace-nowrap text-muted tabular-nums max-tab:hidden">
                        {date || '—'}
                      </td>
                      <td className="py-[22px] pr-6 text-[15px] whitespace-nowrap text-muted max-lap:hidden">
                        {source || '—'}
                      </td>
                      <td className="py-[22px] text-right align-top max-tab:py-3 tab:whitespace-nowrap">
                        {href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${file ? t('openData.download') : t('about.dDocOpen')}: ${d.title}`}
                            className="inline-flex items-center gap-1.5 text-[15px] font-bold text-grad max-tab:size-11 max-tab:justify-end"
                          >
                            <span className="max-tab:sr-only">
                              {file ? t('openData.download') : t('about.dDocOpen')}
                            </span>
                            <ArrowUpRight
                              size={16}
                              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </a>
                        ) : (
                          <span className="inline-block rounded-full bg-soft px-2.5 py-1.5 text-[13px] leading-tight font-bold text-subtle max-tab:hidden tab:px-3">
                            {t('about.dDocPending')}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>
        )}
        {/* Qabul bosqichlari: kulrang blokda vertikal chiziq, qizil nuqta, sarlavha va izoh */}
        <AdmissionSteps
          steps={admission.steps ?? []}
          title={t('admission.steps')}
          lead={t('about.stepsLead')}
          kicker={t('admission.applyTag')}
          applyLabel={t('home.applyNow')}
          optionalLabel={t('admission.stepOptional')}
        />

        <ApplySection locale={locale} />
      </div>
    </>
  )
}
