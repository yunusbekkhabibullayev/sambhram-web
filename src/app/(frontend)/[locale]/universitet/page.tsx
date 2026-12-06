import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Image from 'next/image'

import logo from '@/assets/sambhram-logo.png'
import { DocRow } from '@/components/cards'
import { AdmissionForm, type ProgramOption } from '@/components/client/forms'
import { ArrowRight, PhoneIcon } from '@/components/icons'
import { CmsImage, PageBanner } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaUrl } from '@/lib/cms'
import { formatDate, telHref } from '@/lib/format'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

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
  const [t, a, leaders, docs, admission, site, programs] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('about', locale),
    list('leaders', locale, { sort: 'order' }),
    list('documents', locale, { where: { showOnAbout: { equals: true } }, sort: 'order' }),
    getGlobal('admission', locale),
    getGlobal('site', locale),
    list('programs', locale, { sort: 'order', depth: 0 }),
  ])
  const options: ProgramOption[] = programs.docs.map((p) => ({
    id: p.id,
    label: `${p.title} (${p.degree})`,
    level: p.level,
  }))
  const paragraphs = (a.intro ?? '')
    .split(/\n\s*\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  const values = a.valuesList ?? []

  return (
    <>
      {/* Bo'limlar tartibi misol saytdagi "About" sahifasidek:
          banner → missiya → universitet haqida → tarix → raqamlar → qadriyatlar → ... */}
      <PageBanner
        crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.about') }]}
        parts={t.raw('titles.about')}
        media={a.image}
      />

      {/* Missiya: chapda rasm, o'ngda matn */}
      {a.mission && (
        <section className="wrap section grid items-center gap-6 lap:grid-cols-2 lap:gap-12">
          <CmsImage
            media={a.missionImage}
            label={t('common.photo')}
            className="aspect-[4/3] rounded-[28px]"
            sizes="(max-width: 1100px) 100vw, 620px"
          />
          <div className="flex flex-col gap-4">
            <h2 className="h2">{t('about.ourMission')}</h2>
            <p className="m-0 text-[17px] leading-[1.75] text-body tab:text-xl">{a.mission}</p>
          </div>
        </section>
      )}

      {/* Universitet haqida: chapda sarlavha, o'ngda matn */}
      {paragraphs.length > 0 && (
        <section className="wrap section grid gap-5 lap:grid-cols-[5fr_7fr] lap:gap-12">
          <h2 className="h2s">{t('about.aboutTitle')}</h2>
          <div className="flex flex-col gap-4">
            {paragraphs.map((x, i) => (
              <p key={i} className="m-0 text-[17px] leading-[1.75] text-body tab:text-xl">
                {x}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* Tarix: kulrang blokda yil (katta), nuqta va voqea */}
      {!!a.history?.length && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('about.history')}</h2>
          <ol className="m-0 flex list-none flex-col rounded-3xl bg-soft p-6 tab:p-10 lap:p-12">
            {a.history.map((h, i) => (
              <li
                key={h.id ?? i}
                className="grid grid-cols-[72px_24px_1fr] gap-x-3 tab:grid-cols-[120px_32px_1fr] tab:gap-x-6"
              >
                <span className="text-[22px] leading-[1.2] font-extrabold text-ink tab:text-[28px]">
                  {h.year || '[...]'}
                </span>
                <span aria-hidden="true" className="relative flex justify-center">
                  <span className="relative z-10 mt-2 size-3.5 rounded-full bg-accent tab:mt-2.5 tab:size-4" />
                  {i < a.history!.length - 1 && (
                    <span className="absolute top-4 bottom-0 w-0.5 bg-accent/40" />
                  )}
                </span>
                <p className="m-0 pb-9 text-[17px] leading-[1.6] text-body tab:pt-0.5 tab:text-xl">
                  {h.text}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Qizil blok: universitet raqamlarda (misoldagi "Thompson in numbers" kabi): logo, raqam, izoh */}
      {!!a.facts?.length && (
        <section className="wrap section">
          <div className="rounded-[28px] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--accent)_80%,#000)_0%,var(--accent)_55%,color-mix(in_srgb,var(--accent)_75%,#ff3b5c)_100%)] p-5 tab:p-8 lap:p-12">
            <h2 className="m-0 mb-6 text-2xl font-bold text-white tab:mb-8 tab:text-[32px]">
              {t('about.inNumbers')}
            </h2>
            <div className="grid grid-cols-1 gap-4 tab:grid-cols-3 lap:grid-cols-5 tab:gap-5">
              {a.facts.map((f, i) => (
                <div
                  key={f.id ?? i}
                  className="flex flex-col items-center justify-center gap-3 rounded-3xl bg-[#fafafa] px-5 py-8 text-center tab:py-10"
                >
                  <Image
                    src={logo}
                    alt=""
                    unoptimized
                    className="mb-2 h-auto w-full max-w-[170px]"
                  />
                  <span
                    data-countup
                    className="text-[48px] leading-none font-extrabold text-accent tab:text-[56px]"
                  >
                    {f.value}
                  </span>
                  <span className="text-[17px] leading-snug text-body tab:text-xl">{f.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Qadriyatlar: 3D ikonka, tartib raqami, nomi va izohi */}
      {values.length > 0 && (
        <section className="wrap section">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 className="h2">{t('about.ourValues')}</h2>
            {a.values && <span className="text-base font-semibold text-accent tab:text-lg">{a.values}</span>}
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
                {v.text && <p className="m-0 text-base leading-[1.65] text-body tab:text-lg">{v.text}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {leaders.docs.length > 0 && (
        <section id="rahbariyat" className="wrap section scroll-mt-6">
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
                />
                <div className="text-lg leading-snug font-bold transition-colors group-hover:text-accent">
                  {l.name}
                </div>
                <div className="text-[15px] leading-normal font-semibold text-body tab:text-base">{l.position}</div>
                {l.degree && (
                  <div className="text-sm leading-normal text-muted tab:text-[15px]">{l.degree}</div>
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
        </section>
      )}

      {docs.docs.length > 0 && (
        <section className="wrap section">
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
      {!!admission.steps?.length && (
        <section className="wrap section">
          <div className="rounded-[28px] bg-soft p-6 tab:p-10 lap:p-12">
            <h2 className="h2 mb-4">{t('admission.steps')}</h2>
            <p className="m-0 mb-8 text-base leading-[1.6] text-body tab:text-lg">
              {t('about.stepsLead')}
            </p>
            <ol className="m-0 flex list-none flex-col p-0">
              {admission.steps.map((s, i) => (
                <li key={s.id ?? i} className="grid grid-cols-[20px_1fr] gap-x-5">
                  <span aria-hidden="true" className="relative flex justify-center">
                    <span className="relative z-10 mt-1 size-4 rounded-full bg-accent" />
                    {i < admission.steps!.length - 1 && (
                      <span className="absolute top-6 bottom-1 w-px bg-ink/40" />
                    )}
                  </span>
                  <div className="flex flex-col gap-2 pb-7">
                    <span className="text-base leading-snug font-bold text-ink tab:text-lg">
                      {s.title}
                    </span>
                    {s.text && (
                      <span className="text-base leading-[1.6] text-body tab:text-lg">
                        {s.text}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Ariza qoldirish: chapda izoh va telefon, o'ngda forma */}
      <section id="ariza" className="wrap section scroll-mt-6">
        <h2 className="h2 mb-6">{t('about.applyTitle')}</h2>
        <div className="flex flex-wrap gap-10 rounded-[28px] border-[1.5px] border-line px-5 py-7 tab:p-12">
          <div className="flex flex-[1_1_260px] flex-col gap-6">
            <p className="m-0 max-w-[440px] text-lg leading-[1.6] text-ink tab:text-[22px]">
              {t('about.applyLead')}
            </p>
            {site.phone && (
              <a
                href={telHref(site.phone)}
                className="flex max-w-[300px] items-center gap-3 border-t border-line pt-6 text-[22px] font-extrabold text-accent tab:text-[26px]"
              >
                <PhoneIcon size={20} className="flex-none text-ink" />
                {site.phone}
              </a>
            )}
          </div>
          <AdmissionForm programs={options} />
        </div>
      </section>
    </>
  )
}
