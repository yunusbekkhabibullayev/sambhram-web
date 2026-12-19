import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ApplySection } from '@/components/ApplySection'
import {
  ArrowUpRight,
  ClockIcon,
  MailIcon,
  NavigationIcon,
  PhoneIcon,
  PinIcon,
} from '@/components/icons'
import { MobileContact } from '@/components/MobileContact'
import { SOCIAL_ITEMS, SocialLinks } from '@/components/SocialLinks'
import { PageHero } from '@/components/ui'
import type { Locale } from '@/i18n/locales'
import { getGlobal } from '@/lib/cms'
import { filled, mailHref, telHref } from '@/lib/format'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/aloqa'),
    title: t.raw('titles.contact').join(''),
    description: t('contact.lead'),
  }
}

type Office = { name: string; phone?: string | null; email?: string | null; hours?: string | null }

/**
 * Aloqa sahifasi (misol saytdagi "Aloqa" kabi):
 * 1) kulrang blokda bo'limlar — qizil doira ichida ikonka, nomi, telefon, email va ish vaqti, ostida ijtimoiy tarmoqlar;
 * 2) "Bizning manzilimiz" — chapda xarita, o'ngda manzil kartasi va Yandex/Google havolalari;
 * 3) ariza qoldirish bo'limi.
 */
// Kompyuter: aloqa jadvali ustunlari (Ta'lim katalogi kabi)
const ROW = 'grid grid-cols-[minmax(0,1fr)_220px_320px] items-center gap-7'

export default async function ContactPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, site, c] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('site', locale),
    getGlobal('contact', locale),
  ])

  const offices: Office[] = [
    { name: t('contact.general'), phone: site.phone, email: site.email, hours: site.workHours },
    ...(c.departments ?? []).map((d) => ({ name: d.name, phone: d.phone, email: d.email })),
  ]

  const [main, ...depts] = offices
  const socials = SOCIAL_ITEMS.filter((x) => site.socials?.[x.key])

  // Xarita: CMS'dagi embed bo'lmasa, manzil bo'yicha Google xaritasi
  const address = site.address?.trim() || null
  const q = address ? encodeURIComponent(`Sambhram University, ${address}`) : null
  const embed = c.mapEmbedUrl?.startsWith('https://')
    ? c.mapEmbedUrl
    : q
      ? `https://www.google.com/maps?q=${q}&output=embed`
      : null
  const googleUrl = c.mapUrl || (q ? `https://www.google.com/maps/search/?api=1&query=${q}` : null)
  const yandexUrl = q ? `https://yandex.uz/maps/?text=${q}` : null
  const directionsUrl = q ? `https://www.google.com/maps/dir/?api=1&destination=${q}` : null

  return (
    <>
      {/* Telefon (≤720px): alohida, ixcham ko'rinish */}
      <MobileContact
        t={t}
        // "Du–Sha, [09:00–18:00]" kabi namunali ish vaqti telefonda ko'rsatilmaydi
        main={{ ...offices[0], hours: filled(offices[0].hours) }}
        departments={offices.slice(1)}
        address={address}
        embed={embed}
        yandexUrl={yandexUrl}
        googleUrl={googleUrl}
        socials={site.socials}
      />
      <div className="max-tab:hidden">
        <PageHero
          crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.contact') }]}
          parts={t.raw('titles.contact')}
          lead={t('contact.lead')}
        />

        {/* Kompyuter (≥1101px): Ta'lim katalogi uslubida — tugmachalar qatori, kulrang sarlavha tasmasi, guruhlangan qatorlar */}
        <section className="wrap flex flex-col gap-9 pt-9 max-lap:hidden">
          <div className="flex items-center justify-between gap-6">
            <nav aria-label={t('program.onPage')} className="flex gap-2.5">
              {[
                { id: 'bolimlar', label: t('contact.mDeptsTitle'), n: depts.length },
                ...(address ? [{ id: 'manzil', label: t('contact.addressTitle'), n: 0 }] : []),
              ].map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  className="inline-flex h-11 items-center gap-2.5 rounded-full border border-line bg-white px-[18px] text-[15px] font-bold text-ink transition-colors duration-150 ease-out hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {c.label}
                  {c.n > 0 && (
                    <span className="min-w-[22px] rounded-full bg-soft px-[7px] py-0.5 text-center text-[13px] text-muted tabular-nums">
                      {c.n}
                    </span>
                  )}
                </a>
              ))}
            </nav>
            {socials.length > 0 && (
              <div className="flex gap-2.5">
                {socials.map((x) => (
                  <a
                    key={x.key}
                    href={site.socials![x.key]!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-[18px] text-[15px] font-bold text-ink transition-colors duration-150 ease-out hover:border-ink/40"
                  >
                    <x.Icon size={16} />
                    {x.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-10">
            <div
              aria-hidden="true"
              className={`${ROW} rounded-[14px] bg-soft px-7 py-3.5 text-[13px] font-bold tracking-[.04em] text-subtle uppercase`}
            >
              <span>{t('contact.colDept')}</span>
              <span>{t('contact.colPhone')}</span>
              <span>{t('contact.colEmail')}</span>
            </div>
            {[
              { id: 'asosiy', title: null, items: [main] },
              { id: 'bolimlar', title: t('contact.mDeptsTitle'), items: depts },
            ]
              .filter((g) => g.items.length > 0)
              .map((g) => (
                <section key={g.id} id={g.id} className="flex scroll-mt-6 flex-col">
                  {g.title && (
                    <div className="flex items-baseline gap-3.5 px-7 pb-3.5">
                      <h2 className="m-0 text-[28px] font-extrabold tracking-[-.015em] text-ink">
                        {g.title}
                      </h2>
                      <span className="text-[15px] font-semibold text-subtle">
                        {t('contact.mDepts', { count: g.items.length })}
                      </span>
                    </div>
                  )}
                  <ul className="m-0 list-none p-0">
                    {g.items.map((o, i) => (
                      <li key={i} className="border-t border-line">
                        <div
                          className={`${ROW} rounded-[18px] px-7 py-[26px] transition-colors duration-150 ease-out hover:bg-soft`}
                        >
                          <span className="flex min-w-0 flex-col gap-1.5">
                            <span className="text-[21px] leading-[1.25] font-extrabold text-ink">
                              {o === main ? t('contact.general') : o.name}
                            </span>
                            {o === main && filled(main.hours) && (
                              <span className="text-[15px] leading-[1.55] text-muted">
                                {t('contact.workHours')}: {main.hours}
                              </span>
                            )}
                          </span>
                          {o.phone ? (
                            <a
                              href={telHref(o.phone)}
                              className="justify-self-start text-base font-bold whitespace-nowrap text-ink tabular-nums transition-colors hover:text-accent"
                            >
                              {o.phone}
                            </a>
                          ) : (
                            <span className="text-base font-bold text-subtle">—</span>
                          )}
                          {o.email ? (
                            <a
                              href={mailHref(o.email)}
                              title={o.email}
                              className="min-w-0 justify-self-start truncate text-base font-bold text-ink transition-colors hover:text-accent"
                            >
                              {o.email}
                            </a>
                          ) : (
                            <span className="text-base font-bold text-subtle">—</span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
          </div>
        </section>

        <section className="wrap section lap:hidden">
          <div className="rounded-3xl bg-soft p-6 tab:p-10 tab:pb-[50px] lap:max-w-[920px]">
            <div className="grid gap-x-6 gap-y-8 tab:grid-cols-2">
              {offices.map((o, i) => (
                <div key={i} data-reveal className="flex gap-3">
                  <span className="flex size-10 flex-none items-center justify-center rounded-full bg-accent text-white">
                    <PhoneIcon size={18} />
                  </span>
                  <div className="flex min-w-0 flex-col text-lg">
                    <h2 className="m-0 mb-1 text-lg font-bold">{o.name}</h2>
                    {o.phone && (
                      <a
                        href={telHref(o.phone)}
                        className="inline-flex min-h-11 items-center self-start font-medium transition-colors hover:text-accent"
                      >
                        {o.phone}
                      </a>
                    )}
                    {o.email && (
                      <a
                        href={mailHref(o.email)}
                        className="flex min-h-11 items-center gap-2 self-start font-medium break-all transition-colors hover:text-accent"
                      >
                        <MailIcon size={16} className="flex-none text-subtle" />
                        {o.email}
                      </a>
                    )}
                    {o.hours && (
                      <span className="mt-1 flex items-center gap-2 text-[15px] font-medium text-subtle">
                        <ClockIcon size={16} className="flex-none" />
                        {t('contact.workHours')}: {o.hours}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <SocialLinks socials={site.socials ?? undefined} className="mt-8" />
          </div>
        </section>

        {/* Kompyuter (≥1101px): manzil — Ta'lim katalogi uslubida guruh sarlavhasi, chapda xarita, o'ngda manzil */}
        {address && (
          <section id="manzil" className="wrap flex scroll-mt-6 flex-col pt-[72px] max-lap:hidden">
            <div className="flex items-baseline gap-3.5 px-7 pb-3.5">
              <h2 className="m-0 text-[28px] font-extrabold tracking-[-.015em] text-ink">
                {t('contact.addressTitle')}
              </h2>
              <span className="text-[15px] font-semibold text-subtle">
                {t('contact.addressLead')}
              </span>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-x-7 border-t border-line pt-7">
              {embed ? (
                <iframe
                  src={embed}
                  title={t('contact.map')}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block h-[400px] w-full rounded-[18px] border-0 bg-soft"
                />
              ) : (
                <div className="h-[400px] rounded-[18px] bg-soft" />
              )}
              <div data-reveal className="flex flex-col gap-6 px-7 py-[26px]">
                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-bold tracking-[.04em] text-subtle uppercase">
                    {t('contact.address')}
                  </span>
                  <span className="text-[21px] leading-[1.35] font-extrabold text-pretty text-ink">
                    {address}
                  </span>
                </div>
                <div className="flex flex-col gap-2.5">
                  {directionsUrl && (
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-accent w-full"
                    >
                      <NavigationIcon size={18} />
                      {t('contact.directions')}
                    </a>
                  )}
                  <div className="flex gap-2">
                    {[
                      { href: yandexUrl, label: 'Yandex', aria: t('contact.yandex') },
                      { href: googleUrl, label: 'Google', aria: t('contact.google') },
                    ].map(
                      (l) =>
                        l.href && (
                          <a
                            key={l.label}
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={l.aria}
                            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-[18px] text-[15px] font-bold text-ink transition-colors duration-150 ease-out hover:border-ink/40"
                          >
                            {l.label}
                            <ArrowUpRight size={14} />
                          </a>
                        ),
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {address && (
          <section className="wrap section lap:hidden">
            <h2 className="h2 mb-2.5">{t('contact.addressTitle')}</h2>
            <p className="mt-0 mb-8 text-lg leading-[1.5] font-medium text-subtle lap:text-xl">
              {t('contact.addressLead')}
            </p>
            <div className="grid gap-5 lap:grid-cols-[1.4fr_1fr]">
              {embed ? (
                <iframe
                  src={embed}
                  title={t('contact.map')}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-[360px] w-full rounded-3xl border-0 bg-soft tab:h-[440px] lap:h-[520px]"
                />
              ) : null}
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                <li
                  data-reveal
                  className="flex flex-col gap-3 rounded-2xl border border-accent bg-white px-4 py-3.5"
                >
                  <div className="flex gap-2.5">
                    <span className="flex size-8 flex-none items-center justify-center rounded-full bg-accent text-white">
                      <PinIcon size={16} />
                    </span>
                    <div className="flex flex-col gap-1">
                      <span className="text-base font-bold tracking-[.04em] uppercase">
                        Sambhram University
                      </span>
                      <span className="text-lg leading-[1.5] lap:text-xl">{address}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pl-[42px]">
                    {[
                      { href: yandexUrl, label: t('contact.yandex') },
                      { href: googleUrl, label: t('contact.google') },
                    ].map(
                      (l) =>
                        l.href && (
                          <a
                            key={l.label}
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-bold transition-colors hover:border-accent hover:text-accent"
                          >
                            {l.label}
                            <ArrowUpRight size={14} />
                          </a>
                        ),
                    )}
                  </div>
                </li>
              </ul>
            </div>
          </section>
        )}

        <ApplySection locale={locale} />
      </div>
    </>
  )
}
