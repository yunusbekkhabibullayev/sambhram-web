import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Image from 'next/image'

import logo from '@/assets/sambhram-logo.png'
import { DocRow } from '@/components/cards'
import { MobileAbout } from '@/components/MobileAbout'
import { AdmissionSteps } from '@/components/AdmissionSteps'
import { ApplySection } from '@/components/ApplySection'
import { ArrowRight, ArrowUpRight } from '@/components/icons'
import { CmsImage, Crumbs, PageBanner } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaUrl } from '@/lib/cms'
import { formatDate } from '@/lib/format'
import { alternates } from '@/lib/seo'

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
    description: a.intro || undefined,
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
  // Rahbariyat (kompyuter): rektor alohida, qolganlar ro'yxatda
  const rector = leaders.docs.find((l) => l.isRector) ?? leaders.docs[0]
  const otherLeaders = leaders.docs.filter((l) => l !== rector)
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
      {/* Telefon (≤720px): alohida, ixcham ko'rinish */}
      <MobileAbout
        t={t}
        mission={a.mission}
        paragraphs={paragraphs}
        history={a.history ?? []}
        facts={a.facts ?? []}
        values={values}
        leaders={leaders.docs.map((l) => ({
          id: l.id,
          slug: l.slug ?? String(l.id),
          name: l.name,
          position: l.position,
          degree: l.degree,
          photo: l.photo,
        }))}
        docs={docs.docs.map((d) => ({
          id: d.id,
          title: d.title,
          meta: d.publishedAt
            ? t('openData.uploaded', { date: formatDate(d.publishedAt, locale) })
            : undefined,
          href: mediaUrl(d.file) || d.url,
          action: mediaUrl(d.file) ? t('about.downloadPdf') : t('openData.view'),
        }))}
        steps={admission.steps ?? []}
      />
      <div className="max-tab:hidden">
        {/* Bo'limlar tartibi misol saytdagi "About" sahifasidek:
          banner → missiya → universitet haqida → tarix → raqamlar → qadriyatlar → ... */}
        <div className="lap:hidden">
          <PageBanner
            crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.about') }]}
            parts={t.raw('titles.about')}
            media={a.image}
          />
        </div>

        {/* Kompyuter (≥1101px): matn rasm tepasida, rasm alohida, ostida fakt kartalari.
          Rasm balandligi ekranga qarab: hero kartalar bilan birinchi ekranga sigadi */}
        <section className="wrap pt-6 max-lap:hidden" data-no-reveal>
          <div className="grid grid-cols-[auto_minmax(0,720px)] justify-between gap-16 pt-1 pb-6">
            <div className="flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3 [&_.crumbs]:text-sm [&_[aria-current]]:font-bold [&_[aria-current]]:text-accent">
                <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                <Crumbs
                  items={[{ label: t('common.home'), href: '/' }, { label: t('nav.about') }]}
                />
              </div>
              <h1 className="m-0 text-[52px] leading-[1.05] font-extrabold tracking-[-.03em] whitespace-nowrap text-ink">
                {(t.raw('titles.about') as string[]).join('')}
              </h1>
            </div>
            <div className="flex w-fit max-w-[640px] flex-col justify-between gap-3 justify-self-end">
              <p className="m-0 text-lg leading-[1.6] text-balance text-muted">
                {t('about.dLead')}
              </p>
              <a
                href="#rahbariyat"
                className="inline-flex items-center gap-2 self-start font-bold text-accent hover:underline"
              >
                {t('about.dLeadersLink')}
                <ArrowRight width={18} height={18} />
              </a>
            </div>
          </div>
          <div className="relative h-[clamp(300px,calc(100svh-390px),480px)] overflow-hidden rounded-3xl bg-soft">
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
          <ul className="relative m-0 mx-10 -mt-16 grid list-none grid-cols-3 gap-5 p-0">
            {([1, 2, 3] as const).map((n) => (
              <li
                key={n}
                className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-white px-8 py-7 shadow-[0_18px_36px_-22px_rgba(16,24,40,.35)]"
              >
                <span className="text-sm font-extrabold tracking-[.08em] text-accent">0{n}</span>
                <b className="text-[26px] leading-[1.15] text-ink">{t(`about.dFact${n}Title`)}</b>
                <span className="text-base leading-normal text-subtle">
                  {t(`about.dFact${n}Text`)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Planshet: missiya — rasm va matn ustma-ust */}
        {a.mission && (
          <section className="wrap section grid items-center gap-6 lap:hidden">
            <CmsImage
              media={a.missionImage}
              label={t('common.photo')}
              className="group aspect-[4/3] rounded-[28px]"
              sizes="(max-width: 1100px) 100vw, 620px"
              zoom
            />
            <div className="flex flex-col gap-4">
              <h2 className="h2">{t('about.ourMission')}</h2>
              <p className="m-0 text-lg leading-[1.7] text-body lap:text-xl">{a.mission}</p>
            </div>
          </section>
        )}

        {/* Planshet: universitet haqida */}
        {paragraphs.length > 0 && (
          <section className="wrap section grid gap-5 lap:hidden">
            <h2 className="h2s">{t('about.aboutTitle')}</h2>
            <div className="flex flex-col gap-4">
              {paragraphs.map((x, i) => (
                <p key={i} data-reveal className="m-0 text-lg leading-[1.7] text-body lap:text-xl">
                  {x}
                </p>
              ))}
            </div>
          </section>
        )}

        {/* Kompyuter (≥1101px): missiya keng rasm ustida */}
        {a.mission && (
          <section className="wrap section max-lap:hidden">
            <div className="relative h-[520px] overflow-hidden rounded-[28px] bg-ink text-white">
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
                className="absolute inset-0 bg-[linear-gradient(90deg,rgba(20,6,10,.92)_0%,rgba(20,6,10,.8)_42%,rgba(20,6,10,.25)_70%,rgba(20,6,10,.1)_100%)]"
              />
              <div className="absolute top-16 left-16 flex w-[600px] flex-col gap-5">
                <h2 className="m-0 flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-accent-bright uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent-bright" />
                  {t('about.ourMission')}
                </h2>
                <p className="m-0 text-[27px] leading-[1.45] font-semibold tracking-[-.015em]">
                  {a.mission}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Kompyuter: qisqacha ma'lumot — chapda matn, o'ngda dasturlar ro'yxati */}
        {paragraphs.length > 0 && (
          <section className="wrap section grid grid-cols-[minmax(0,1fr)_460px] items-start gap-16 max-lap:hidden">
            <div className="flex flex-col gap-[22px]">
              <div className="flex flex-col gap-3.5">
                <span className="flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {t('about.dAboutKicker')}
                </span>
                <h2 className="m-0 text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] text-ink">
                  {t('about.dAboutTitle')}
                </h2>
              </div>
              {paragraphs.map((x, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'm-0 text-[19px] leading-[1.65] font-medium text-ink'
                      : 'm-0 text-lg leading-[1.7] text-muted'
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
                      <h3 className="m-0 text-[13px] font-extrabold tracking-[.1em] text-accent uppercase">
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
                            <b className="text-[17px] font-extrabold text-ink">{p.degree}</b>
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

        {/* Planshet: tarix — kulrang blokda yil (katta), nuqta va voqea */}
        {!!a.history?.length && (
          <section className="wrap section lap:hidden">
            <h2 className="h2 mb-6">{t('about.history')}</h2>
            <ol className="m-0 flex list-none flex-col rounded-3xl bg-soft p-6 tab:p-10 lap:p-12">
              {a.history.map((h, i) => (
                <li
                  key={h.id ?? i}
                  data-reveal
                  className="grid grid-cols-[58px_18px_minmax(0,1fr)] gap-x-2.5 tab:grid-cols-[120px_32px_minmax(0,1fr)] tab:gap-x-6"
                >
                  <span className="text-[19px] leading-[1.3] font-extrabold text-ink tab:text-[28px] tab:leading-[1.2]">
                    {h.year || '[...]'}
                  </span>
                  <span aria-hidden="true" className="relative flex justify-center">
                    <span className="pop relative z-10 mt-2 size-3.5 rounded-full bg-accent tab:mt-2.5 tab:size-4" />
                    {i < a.history!.length - 1 && (
                      <span className="draw-y absolute top-4 bottom-0 w-0.5 bg-accent/40" />
                    )}
                  </span>
                  <p className="m-0 pb-6 text-lg leading-[1.6] break-words text-body tab:pt-0.5 tab:pb-9 lap:text-xl">
                    {h.text}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Kompyuter: tarix — gorizontal vaqt chizig'i; ikki davr, asosiy sana 2021 */}
        {history.length > 0 && (
          <section className="wrap section flex flex-col gap-10 max-lap:hidden">
            <div className="flex items-end justify-between gap-12">
              <div className="flex flex-col gap-3.5">
                <span className="flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {t('about.history')}
                </span>
                <h2 className="m-0 text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] text-ink">
                  {t('about.dHistTitle', { year: history[0].year ?? '' })}
                </h2>
              </div>
              <p className="m-0 max-w-[460px] text-[17px] leading-[1.6] text-muted">
                {t('about.dHistLead')}
              </p>
            </div>
            <div>
              {founded > 0 && (
                <div
                  aria-hidden="true"
                  className="grid"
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
                        <b className="text-[13px] font-extrabold tracking-[.1em] text-ink uppercase">
                          {e.label}
                        </b>
                        <span className="text-[13px] font-semibold text-subtle">{e.place}</span>
                      </span>
                      <span className="h-0.5 rounded-full bg-line" />
                    </div>
                  ))}
                </div>
              )}
              <ol
                className="m-0 mt-6 grid list-none p-0"
                style={{ gridTemplateColumns: `repeat(${history.length}, minmax(0, 1fr))` }}
              >
                {history.map((h, i) => {
                  const key = i === founded
                  const gap = i === founded - 1
                  const last = i === history.length - 1
                  return (
                    <li key={h.id ?? i} className="relative flex flex-col gap-[18px] pr-7">
                      <span
                        className={`text-[44px] leading-none font-extrabold tracking-[-.03em] tabular-nums ${key ? 'text-accent' : 'text-ink'}`}
                      >
                        {h.year || '[...]'}
                      </span>
                      <span aria-hidden="true" className="relative flex h-[22px] items-center">
                        {!last && (
                          <span
                            className={`absolute top-1/2 right-0 left-[7px] h-0.5 -translate-y-1/2 ${gap ? 'bg-[repeating-linear-gradient(90deg,var(--color-accent)_0_6px,transparent_6px_12px)] opacity-45' : 'bg-accent/35'}`}
                          />
                        )}
                        {gap && Number(history[founded].year) - Number(h.year) > 0 && (
                          <span className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-subtle tabular-nums">
                            {t('about.dHistGap', {
                              n: Number(history[founded].year) - Number(h.year),
                            })}
                          </span>
                        )}
                        {key ? (
                          <span className="relative size-[22px] rounded-full bg-accent shadow-[0_0_0_6px_#FDE3E7]" />
                        ) : (
                          <span className="relative size-3.5 rounded-full border-[3px] border-accent bg-white" />
                        )}
                      </span>
                      <p
                        className={`m-0 max-w-[34ch] text-base leading-[1.6] break-words ${key ? 'font-semibold text-ink' : 'text-muted'}`}
                      >
                        {h.text}
                      </p>
                    </li>
                  )
                })}
              </ol>
            </div>
          </section>
        )}

        {/* Kompyuter: raqamlar tasmasi — qizil blokda kartasiz, 5 ta teng ustun, raqam va izoh */}
        {!!a.facts?.length && (
          <section className="wrap section max-lap:hidden">
            <div className="relative overflow-hidden rounded-[28px] bg-accent px-10 pt-14 pb-[60px] text-white">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[200px] -right-40 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,.12),rgba(255,255,255,0))]"
              />
              <div className="relative flex flex-col gap-3.5 px-6 pb-11">
                <span className="flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-white/75 uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-white/60" />
                  {t('about.dNumbersKicker')}
                </span>
                <h2 className="m-0 text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] text-white">
                  {t('about.inNumbers')}
                </h2>
              </div>
              <ul
                className="relative m-0 grid list-none p-0"
                style={{ gridTemplateColumns: `repeat(${a.facts.length}, minmax(0, 1fr))` }}
              >
                {a.facts.map((f, i) => {
                  const m = (f.value ?? '').match(/^(.*?)(\+?)$/)
                  return (
                    <li
                      key={f.id ?? i}
                      className={`flex flex-col gap-3 px-6 ${i > 0 ? 'border-l border-white/[.18]' : ''}`}
                    >
                      <span className="text-[clamp(38px,3vw,48px)] leading-none font-extrabold tracking-[-.035em] whitespace-nowrap tabular-nums">
                        <span data-countup>{m?.[1] ?? f.value}</span>
                        {m?.[2] && <span className="text-accent-light">{m[2]}</span>}
                      </span>
                      <span className="text-base leading-[1.4] text-white/80">{f.label}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>
        )}

        {/* Planshet: qizil blok — logo, raqam, izoh kartalarda */}
        {!!a.facts?.length && (
          <section className="wrap section lap:hidden">
            <div className="rounded-[28px] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--accent)_80%,#000)_0%,var(--accent)_55%,color-mix(in_srgb,var(--accent)_75%,#ff3b5c)_100%)] p-5 tab:p-8 lap:p-12">
              <h2 className="m-0 mb-6 text-2xl font-bold text-white tab:mb-8 tab:text-[32px]">
                {t('about.inNumbers')}
              </h2>
              <div className="grid grid-cols-2 gap-3 tab:grid-cols-3 tab:gap-5 lap:grid-cols-5">
                {a.facts.map((f, i) => (
                  <div
                    key={f.id ?? i}
                    data-reveal
                    className="flex flex-col items-center justify-center gap-3 rounded-3xl bg-[#fafafa] transition-transform duration-300 hover:-translate-y-1.5 motion-reduce:transition-none px-3 py-6 text-center last:odd:col-span-2 tab:px-5 tab:py-10 tab:last:odd:col-span-1 lap:px-3"
                  >
                    <Image
                      src={logo}
                      alt=""
                      unoptimized
                      className="mb-1 h-auto w-full max-w-[110px] tab:mb-2 tab:max-w-[170px]"
                    />
                    <span
                      data-countup
                      className="text-[34px] leading-none font-extrabold whitespace-nowrap text-accent tab:text-[52px] lap:text-[40px] min-[1280px]:text-[44px]"
                    >
                      {f.value}
                    </span>
                    <span className="text-base leading-snug text-body tab:text-xl">{f.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Kompyuter: qadriyatlar — shior sarlavha, kartasiz ustunlar (tepada chiziq) */}
        {values.length > 0 && (
          <section className="wrap section flex flex-col gap-12 max-lap:hidden">
            <div className="flex flex-col gap-3.5">
              {a.values && (
                <span className="flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {t('about.ourValues')}
                </span>
              )}
              <h2 className="m-0 text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] text-ink">
                {a.values || t('about.ourValues')}
              </h2>
            </div>
            <ul
              className="m-0 grid list-none gap-12 p-0"
              style={{
                gridTemplateColumns: `repeat(${Math.min(values.length, 4)}, minmax(0, 1fr))`,
              }}
            >
              {values.map((v, i) => (
                <li
                  key={v.id ?? i}
                  className="relative flex flex-col gap-3.5 border-t-2 border-line pt-7"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 left-0 h-0.5 w-12 bg-accent"
                  />
                  <h3 className="m-0 text-[26px] leading-[1.2] font-extrabold tracking-[-.015em] text-ink">
                    {v.title}
                  </h3>
                  {v.text && (
                    <p className="m-0 max-w-[36ch] text-[17px] leading-[1.65] text-muted">
                      {v.text}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Planshet: qadriyatlar — tartib raqami, nomi va izohi */}
        {values.length > 0 && (
          <section className="wrap section lap:hidden">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <h2 className="h2">{t('about.ourValues')}</h2>
              {a.values && (
                <span className="text-base font-semibold text-accent tab:text-lg">{a.values}</span>
              )}
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
              {values.map((v, i) => (
                <div
                  key={v.id ?? i}
                  data-reveal
                  className="relative flex flex-col gap-3 rounded-3xl bg-soft p-6 pt-16 tab:p-8 tab:pt-20"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-5 right-6 text-[40px] leading-none font-extrabold text-accent/15 tab:text-[48px]"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="m-0 text-xl font-bold">{v.title}</h3>
                  {v.text && (
                    <p className="m-0 text-lg leading-[1.65] text-body lap:text-xl">{v.text}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {leaders.docs.length > 0 && (
          <section id="rahbariyat" className="wrap section scroll-mt-6">
            {/* Kompyuter: rektor alohida katta kartada, qolganlar 2×2 ro'yxatda */}
            <div className="flex flex-col gap-10 max-lap:hidden">
              <div className="flex flex-col gap-3.5">
                <span className="flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {t('about.leadership')}
                </span>
                <h2 className="m-0 text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] text-ink">
                  {t('about.dLeadersTitle')}
                </h2>
              </div>
              <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-14">
                <Link
                  href={`/universitet/rahbariyat/${rector.slug}`}
                  className="group flex flex-col gap-[22px]"
                >
                  <CmsImage
                    media={rector.photo}
                    label={t('common.photo')}
                    className="aspect-[3/2] rounded-3xl"
                    sizes="(max-width: 1280px) 40vw, 520px"
                    zoom
                  />
                  <span className="flex flex-col gap-2.5">
                    <span className="text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
                      {rector.position}
                    </span>
                    <b className="text-[30px] leading-[1.2] font-extrabold tracking-[-.02em] text-ink transition-colors group-hover:text-accent">
                      {rector.name}
                    </b>
                    {rector.degree && (
                      <span className="text-base leading-[1.55] text-subtle">{rector.degree}</span>
                    )}
                    <span className="mt-1.5 flex items-center gap-2 text-[15px] font-bold text-accent">
                      {t('common.more')}
                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </span>
                </Link>
                {otherLeaders.length > 0 && (
                  <ul className="m-0 grid list-none grid-cols-1 gap-x-10 border-b border-line p-0 min-[1280px]:grid-cols-2">
                    {otherLeaders.map((l) => (
                      <li key={l.id} className="border-t border-line">
                        <Link
                          href={`/universitet/rahbariyat/${l.slug}`}
                          className="group grid grid-cols-[112px_minmax(0,1fr)] items-start gap-5 py-6"
                        >
                          <CmsImage
                            media={l.photo}
                            label={t('common.photo')}
                            className="h-[140px] w-28 rounded-2xl [&_img]:object-[50%_20%]"
                            sizes="112px"
                            zoom
                          />
                          <span className="flex min-w-0 flex-col gap-2">
                            <span className="text-[13px] leading-[1.45] font-bold text-accent">
                              {l.position}
                            </span>
                            <b className="text-[19px] leading-[1.3] font-extrabold text-ink transition-colors group-hover:text-accent">
                              {l.name}
                            </b>
                            {l.degree && (
                              <span className="text-sm leading-normal text-subtle">{l.degree}</span>
                            )}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            {/* Planshet: 5 ta teng karta */}
            <div className="lap:hidden">
              <h2 className="h2 mb-6">{t('about.leadership')}</h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 tab:grid-cols-3 lap:grid-cols-5 lap:gap-5">
                {leaders.docs.map((l) => (
                  <Link
                    key={l.id}
                    href={`/universitet/rahbariyat/${l.slug}`}
                    data-reveal
                    className="group flex flex-col gap-3"
                  >
                    <CmsImage
                      media={l.photo}
                      label={t('common.photo')}
                      className="aspect-[4/5] rounded-[20px]"
                      sizes="(max-width: 720px) 50vw, 20vw"
                      zoom
                    />
                    <div className="text-lg leading-snug font-bold transition-colors group-hover:text-accent">
                      {l.name}
                    </div>
                    <div className="text-base leading-normal font-semibold text-body tab:text-lg">
                      {l.position}
                    </div>
                    {l.degree && (
                      <div className="text-[15px] leading-normal text-muted tab:text-base">
                        {l.degree}
                      </div>
                    )}
                    <span className="mt-1 flex items-center gap-1.5 text-[15px] font-bold text-accent">
                      {t('common.more')}{' '}
                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Kompyuter: hujjatlar rasmiy reyestr (jadval) ko'rinishida — №, hujjat, sana, manba */}
        {docs.docs.length > 0 && (
          <section className="wrap section flex flex-col gap-9 max-lap:hidden">
            <div className="flex items-end justify-between gap-12">
              <div className="flex flex-col gap-3.5">
                <span className="flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {t('about.dDocsKicker')}
                </span>
                <h2 className="m-0 text-[40px] leading-[1.15] font-extrabold tracking-[-.02em] text-ink">
                  {t('about.documents')}
                </h2>
              </div>
              <Link
                href="/ochiq-malumotlar"
                className="group flex items-center gap-2 pb-1.5 text-[15px] font-bold text-accent"
              >
                {t('nav.openData')}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <table className="w-full border-collapse border-b border-line">
              <thead>
                <tr className="text-left text-xs font-extrabold tracking-[.1em] text-subtle uppercase">
                  <th scope="col" className="w-14 pb-3.5 font-extrabold">
                    №
                  </th>
                  <th scope="col" className="pb-3.5 font-extrabold">
                    {t('about.dDocTitle')}
                  </th>
                  <th scope="col" className="w-[150px] pb-3.5 font-extrabold">
                    {t('about.dDocDate')}
                  </th>
                  <th scope="col" className="w-[170px] pb-3.5 font-extrabold">
                    {t('about.dDocSource')}
                  </th>
                  <th scope="col" className="w-[190px] pb-3.5">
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
                        className={`py-[22px] align-top text-[15px] font-extrabold tabular-nums ${href ? 'text-accent' : 'text-subtle'}`}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </td>
                      <td className="py-[22px] pr-8 text-[17px] leading-[1.4] font-bold">
                        {href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-ink transition-colors group-hover:text-accent"
                          >
                            {d.title}
                          </a>
                        ) : (
                          <span className="text-muted">{d.title}</span>
                        )}
                      </td>
                      <td className="py-[22px] pr-6 text-[15px] whitespace-nowrap text-muted tabular-nums">
                        {date || '—'}
                      </td>
                      <td className="py-[22px] pr-6 text-[15px] whitespace-nowrap text-muted">
                        {source || '—'}
                      </td>
                      <td className="py-[22px] text-right whitespace-nowrap">
                        {href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${file ? t('openData.download') : t('about.dDocOpen')}: ${d.title}`}
                            className="inline-flex items-center gap-1.5 text-[15px] font-bold text-accent"
                          >
                            {file ? t('openData.download') : t('about.dDocOpen')}
                            <ArrowUpRight
                              size={16}
                              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </a>
                        ) : (
                          <span className="rounded-full bg-soft px-3 py-1.5 text-xs font-bold text-subtle">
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
        {/* Planshet: hujjatlar qatorlari */}
        {docs.docs.length > 0 && (
          <section className="wrap section lap:hidden">
            <h2 className="h2 mb-4">{t('about.documents')}</h2>
            <div>
              {docs.docs.map((d) => (
                <DocRow
                  key={d.id}
                  title={d.title}
                  meta={
                    d.publishedAt
                      ? t('openData.uploaded', { date: formatDate(d.publishedAt, locale) })
                      : undefined
                  }
                  href={mediaUrl(d.file) || d.url}
                  action={mediaUrl(d.file) ? t('about.downloadPdf') : t('openData.view')}
                />
              ))}
            </div>
          </section>
        )}
        {/* Qabul bosqichlari: kulrang blokda vertikal chiziq, qizil nuqta, sarlavha va izoh */}
        <AdmissionSteps
          steps={admission.steps ?? []}
          title={t('admission.steps')}
          lead={t('about.stepsLead')}
        />

        <ApplySection locale={locale} />
      </div>
    </>
  )
}
