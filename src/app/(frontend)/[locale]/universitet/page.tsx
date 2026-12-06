import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Image from 'next/image'

import { DocRow } from '@/components/cards'
import { ArrowRight } from '@/components/icons'
import { CmsImage, PageBanner } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list, mediaUrl } from '@/lib/cms'
import { formatDate } from '@/lib/format'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

/** 3D ikonkalar (Microsoft Fluent Emoji, MIT): raqamlar va qadriyatlar tartibida. */
const FACT_ICONS = ['/icons/3d/graduation-cap.png', '/icons/3d/teacher.png', '/icons/3d/classical-building.png', '/icons/3d/books.png', '/icons/3d/globe.png']
const VALUE_ICONS = ['/icons/3d/gem.png', '/icons/3d/light-bulb.png', '/icons/3d/rocket.png']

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
  const [t, a, leaders, docs] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('about', locale),
    list('leaders', locale, { sort: 'order' }),
    list('documents', locale, { where: { showOnAbout: { equals: true } }, sort: 'order' }),
  ])
  const paragraphs = (a.intro ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)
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
            <p className="m-0 text-base leading-[1.7] text-body tab:text-lg">{a.mission}</p>
          </div>
        </section>
      )}

      {/* Universitet haqida: chapda sarlavha, o'ngda matn */}
      {paragraphs.length > 0 && (
        <section className="wrap section grid gap-5 lap:grid-cols-[5fr_7fr] lap:gap-12">
          <h2 className="h2s">{t('about.aboutTitle')}</h2>
          <div className="flex flex-col gap-4">
            {paragraphs.map((x, i) => (
              <p key={i} className="m-0 text-base leading-[1.7] text-body tab:text-[17px]">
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
                <span className="text-[22px] leading-[1.2] font-extrabold text-ink tab:text-[28px]">{h.year || '[...]'}</span>
                <span aria-hidden="true" className="relative flex justify-center">
                  <span className="relative z-10 mt-2 size-3.5 rounded-full bg-accent tab:mt-2.5 tab:size-4" />
                  {i < a.history!.length - 1 && <span className="absolute top-4 bottom-0 w-0.5 bg-accent/40" />}
                </span>
                <p className="m-0 pb-9 text-base leading-[1.6] text-body tab:pt-0.5 tab:text-lg">{h.text}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Qizil blok: universitet raqamlarda (misoldagi "ekotizim" bloki kabi), har kartada 3D ikonka */}
      {!!a.facts?.length && (
        <section className="wrap section">
          <div className="rounded-[28px] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--accent)_80%,#000)_0%,var(--accent)_55%,color-mix(in_srgb,var(--accent)_75%,#ff3b5c)_100%)] p-5 tab:p-8">
            <h2 className="m-0 mb-5 text-xl font-bold text-white tab:text-2xl">{t('about.inNumbers')}</h2>
            <div className="grid grid-cols-2 gap-3 tab:grid-cols-3 lap:grid-cols-5 tab:gap-4">
              {a.facts.map((f, i) => (
                <div
                  key={f.id ?? i}
                  className={`flex flex-col items-center justify-center gap-2 rounded-[20px] bg-white px-4 py-6 text-center tab:py-8 ${i === a.facts!.length - 1 && a.facts!.length % 2 === 1 ? 'col-span-2 tab:col-span-1' : ''}`}
                >
                  <Image src={FACT_ICONS[i % FACT_ICONS.length]} alt="" width={72} height={72} className="mb-1 size-14 tab:size-[72px]" />
                  <span data-countup className="text-[36px] leading-none font-extrabold text-accent tab:text-[44px]">
                    {f.value}
                  </span>
                  <span className="text-[13px] leading-snug font-medium text-muted tab:text-sm">{f.label}</span>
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
            {a.values && <span className="text-[15px] font-semibold text-accent">{a.values}</span>}
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
            {values.map((v, i) => (
              <div key={v.id ?? i} data-reveal className="relative flex flex-col gap-3 rounded-3xl bg-soft p-6 tab:p-8">
                <span aria-hidden="true" className="absolute top-5 right-6 text-[40px] leading-none font-extrabold text-accent/15 tab:text-[48px]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <Image src={VALUE_ICONS[i % VALUE_ICONS.length]} alt="" width={64} height={64} className="size-14 tab:size-16" />
                <h3 className="m-0 text-xl font-bold">{v.title}</h3>
                {v.text && <p className="m-0 text-[15px] leading-[1.6] text-muted">{v.text}</p>}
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
              <Link key={l.id} href={`/universitet/rahbariyat/${l.slug}`} data-reveal className="group flex flex-col gap-3">
                <CmsImage
                  media={l.photo}
                  label={t('common.photo')}
                  className="aspect-[4/5] rounded-[20px]"
                  sizes="(max-width: 720px) 50vw, 20vw"
                />
                <div className="text-lg leading-snug font-bold transition-colors group-hover:text-accent">{l.name}</div>
                <div className="text-sm leading-normal font-semibold text-body">{l.position}</div>
                {l.degree && <div className="text-[13px] leading-normal text-muted">{l.degree}</div>}
                <span className="mt-1 flex items-center gap-1.5 text-sm font-bold text-accent">
                  {t('common.more')} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {(!!a.faculties?.length || !!a.departments?.length) && (
        <section className="wrap section">
          <h2 className="h2 mb-6">{t('about.structure')}</h2>
          <div className="flex flex-wrap items-start gap-4">
            {[
              { title: t('about.faculties'), items: a.faculties },
              { title: t('about.departments'), items: a.departments },
            ]
              .filter((g) => g.items?.length)
              .map((g) => (
                <div key={g.title} className="flex-[1_1_320px] rounded-3xl bg-soft p-6 tab:p-8">
                  <h3 className="m-0 mb-4 text-lg font-extrabold">{g.title}</h3>
                  <ul className="m-0 flex list-none flex-col gap-3 p-0">
                    {g.items!.map((x, i) => (
                      <li
                        key={x.id ?? i}
                        className="border-b border-line pb-3 text-[15px] font-semibold last:border-0 last:pb-0"
                      >
                        {x.name}
                      </li>
                    ))}
                  </ul>
                </div>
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
      {/* Qabulga chaqiruv */}
      <section className="wrap section">
        <div className="box flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-soft">
          <div className="flex max-w-[640px] flex-col gap-3">
            <h2 className="h2s">{t('about.ctaTitle')}</h2>
            <p className="m-0 text-base leading-[1.6] text-muted">{t('about.ctaText')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/qabul#ariza" className="btn btn-accent">
              {t('home.applyNow')}
            </Link>
            <Link href="/talim" className="btn btn-line">
              {t('home.heroCta')}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
