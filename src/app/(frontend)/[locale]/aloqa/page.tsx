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
import { alternates, metaDesc } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/aloqa'),
    title: t.raw('titles.contact').join(''),
    description: metaDesc(t('contact.lead')),
  }
}

type Office = { name: string; phone?: string | null; email?: string | null; hours?: string | null }

/**
 * Aloqa sahifasi (misol saytdagi "Aloqa" kabi):
 * 1) kulrang blokda bo'limlar — qizil doira ichida ikonka, nomi, telefon, email va ish vaqti, ostida ijtimoiy tarmoqlar;
 * 2) "Bizning manzilimiz" — chapda xarita, o'ngda manzil kartasi va Yandex/Google havolalari;
 * 3) ariza qoldirish bo'limi.
 */
// Kompyuter: bo'limlar ro'yxati ustunlari (1280px dan tor ekranda telefon va email bitta ustunda)
const ROW =
  'grid lap:grid-cols-[minmax(0,1fr)_312px] items-center gap-x-7 min-[1280px]:grid-cols-[minmax(0,1fr)_180px_312px]'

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

        {/* Kompyuter (≥1101px): sarlavha; chapda asosiy aloqa, o'ngda bo'limlar ro'yxati — ustun nomlari bir marta, belgisiz */}
        <section className="wrap section flex flex-col gap-10 max-tab:hidden">
          <div className="flex flex-col gap-2.5">
            <h2 className="h2">{t('contact.listTitle')}</h2>
            <p className="m-0 text-xl leading-[1.5] font-medium text-subtle">
              {t('contact.listLead')}
            </p>
          </div>
          <div className="grid lap:grid-cols-[340px_minmax(0,1fr)] items-start gap-16">
            <div data-reveal className="flex flex-col gap-[18px]">
              <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                {main.name}
              </span>
              {main.phone && (
                <a
                  href={telHref(main.phone)}
                  className="self-start text-[32px] leading-[1.1] font-extrabold tracking-[-.01em] whitespace-nowrap transition-colors hover:text-accent"
                >
                  {main.phone}
                </a>
              )}
              <div className="flex flex-col gap-3 text-[17px]">
                {main.email && (
                  <a
                    href={mailHref(main.email)}
                    className="flex items-center gap-2.5 self-start font-semibold transition-colors hover:text-accent"
                  >
                    <MailIcon size={16} className="flex-none text-subtle" />
                    {main.email}
                  </a>
                )}
                {filled(main.hours) && (
                  <span className="flex items-center gap-2.5 font-medium whitespace-nowrap text-muted">
                    <ClockIcon size={16} className="flex-none text-subtle" />
                    <span className="sr-only">{t('contact.workHours')}: </span>
                    {main.hours}
                  </span>
                )}
                {address && (
                  <span className="flex items-start gap-2.5 font-medium text-muted">
                    <PinIcon size={16} className="mt-1 flex-none text-subtle" />
                    {address}
                  </span>
                )}
              </div>
              {socials.length > 0 && (
                <div className="flex flex-wrap gap-2">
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
            {depts.length > 0 && (
              <div className="flex flex-col">
                <div
                  aria-hidden="true"
                  className={`${ROW} pb-3 text-xs font-bold tracking-[.12em] text-subtle uppercase`}
                >
                  <span>{t('contact.colDept')}</span>
                  <span className="min-[1280px]:hidden">
                    {t('contact.colPhone')} · {t('contact.colEmail')}
                  </span>
                  <span className="max-[1279px]:hidden">{t('contact.colPhone')}</span>
                  <span className="max-[1279px]:hidden">{t('contact.colEmail')}</span>
                </div>
                <ul className="m-0 list-none border-b border-line p-0">
                  {depts.map((o, i) => (
                    <li
                      key={i}
                      className={`${ROW} group relative border-t border-line py-5 before:absolute before:inset-y-0 before:-inset-x-3 before:rounded-xl before:bg-soft before:opacity-0 before:transition-opacity before:duration-150 before:ease-out hover:before:opacity-100`}
                    >
                      <span className="relative text-lg leading-[1.35] font-bold">{o.name}</span>
                      {/* 1280px dan tor ekranda telefon va email bitta ustunda, ustma-ust */}
                      <div className="relative flex min-w-0 flex-col gap-1.5 min-[1280px]:contents">
                        {o.phone ? (
                          <a
                            href={telHref(o.phone)}
                            className="relative self-start text-base font-semibold whitespace-nowrap tabular-nums transition-colors group-hover:text-accent min-[1280px]:self-center"
                          >
                            {o.phone}
                          </a>
                        ) : (
                          <span className="relative text-base text-subtle max-[1279px]:hidden">
                            —
                          </span>
                        )}
                        {o.email && (
                          <a
                            href={mailHref(o.email)}
                            title={o.email}
                            className="relative min-w-0 truncate text-base font-semibold transition-colors hover:text-accent"
                          >
                            {o.email}
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        <section className="wrap section tab:hidden">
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
          <section id="manzil" className="wrap flex scroll-mt-6 flex-col pt-[72px] max-tab:hidden">
            <div className="flex items-baseline gap-3.5 pb-3.5">
              <h2 className="m-0 text-[28px] font-extrabold tracking-[-.015em] text-ink">
                {t('contact.addressTitle')}
              </h2>
              <span className="text-[15px] font-semibold text-subtle">
                {t('contact.addressLead')}
              </span>
            </div>
            <div className="grid lap:grid-cols-[minmax(0,1fr)_340px] gap-x-7 border-t border-line pt-7">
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
          <section className="wrap section tab:hidden">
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
