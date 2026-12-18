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

        {/* Kompyuter (≥1101px): chapda asosiy aloqa (ramkasiz), o'ngda bo'limlar ro'yxati (kulrang qutisiz) */}
        <section className="wrap section grid grid-cols-[minmax(0,300px)_minmax(0,1fr)] items-start gap-14 min-[1280px]:gap-16 max-lap:hidden">
          <div data-reveal className="flex flex-col gap-5">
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
                <span className="flex items-center gap-2.5 font-medium text-muted">
                  <ClockIcon size={16} className="flex-none text-subtle" />
                  {t('contact.workHours')}: {main.hours}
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
              <div className="mt-1 flex flex-wrap gap-2">
                {socials.map((x) => (
                  <a
                    key={x.key}
                    href={site.socials![x.key]!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chip gap-2 font-bold"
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
              <h2 className="m-0 pb-3.5 text-xs font-bold tracking-[.12em] text-accent uppercase">
                {t('contact.mDeptsTitle')}
              </h2>
              <ul className="m-0 list-none border-b border-line p-0 min-[1280px]:grid min-[1280px]:grid-cols-[minmax(0,1fr)_auto_auto]">
                {depts.map((o, i) => (
                  <li
                    key={i}
                    className="group -mx-3 grid grid-cols-[minmax(0,1fr)_minmax(0,355px)] items-center gap-x-8 gap-y-4 min-[1280px]:col-span-3 min-[1280px]:grid-cols-subgrid min-[1280px]:gap-x-10 rounded-xl border-t border-line px-3 py-[18px] transition-colors duration-150 ease-out hover:border-transparent hover:bg-soft hover:[&+li]:border-transparent"
                  >
                    <span className="text-lg leading-[1.4] font-bold">{o.name}</span>
                    {/* 1280px dan tor ekranda telefon va email bitta ustunda, ustma-ust */}
                    <div className="flex min-w-0 flex-col gap-1.5 min-[1280px]:contents">
                      {o.phone ? (
                        <a
                          href={telHref(o.phone)}
                          className="flex items-center gap-2.5 self-start text-[17px] font-semibold whitespace-nowrap min-[1280px]:self-center transition-colors group-hover:text-accent hover:text-accent"
                        >
                          <PhoneIcon size={16} className="flex-none text-subtle" />
                          {o.phone}
                        </a>
                      ) : (
                        <span aria-hidden="true" className="text-[#9CA3AF] max-[1279px]:hidden">
                          —
                        </span>
                      )}
                      {o.email ? (
                        <a
                          href={mailHref(o.email)}
                          className="flex min-w-0 items-center gap-2.5 text-[17px] font-semibold transition-colors hover:text-accent"
                        >
                          <MailIcon size={16} className="flex-none text-subtle" />
                          <span className="truncate" title={o.email}>
                            {o.email}
                          </span>
                        </a>
                      ) : (
                        <span aria-hidden="true" className="text-[#9CA3AF]">
                          —
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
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

        {/* Kompyuter (≥1101px): xarita to'liq kenglikda, o'ng yuqorida manzil kartasi */}
        {address && (
          <section className="wrap section flex flex-col gap-8 max-lap:hidden">
            <div className="flex flex-col gap-2.5">
              <h2 className="h2">{t('contact.addressTitle')}</h2>
              <p className="m-0 text-xl leading-[1.5] font-medium text-subtle">
                {t('contact.addressLead')}
              </p>
            </div>
            <div className="relative">
              {embed ? (
                <iframe
                  src={embed}
                  title={t('contact.map')}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block h-[480px] w-full rounded-2xl border-0 bg-soft"
                />
              ) : (
                <div className="h-[480px] rounded-2xl bg-soft" />
              )}
              <div
                data-reveal
                className="absolute top-6 right-6 flex w-[340px] flex-col gap-4 rounded-2xl bg-white p-7 shadow-[0_1px_2px_rgba(10,10,11,.06),0_16px_40px_-16px_rgba(10,10,11,.3)]"
              >
                <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
                  {t('contact.address')}
                </span>
                <span className="text-xl leading-[1.4] font-bold text-pretty">{address}</span>
                <div className="flex flex-col gap-2.5 text-base">
                  {filled(main.hours) && (
                    <span className="flex items-center gap-2.5 font-medium text-muted">
                      <ClockIcon size={16} className="flex-none text-subtle" />
                      {main.hours}
                    </span>
                  )}
                  {main.phone && (
                    <a
                      href={telHref(main.phone)}
                      className="flex items-center gap-2.5 self-start font-semibold whitespace-nowrap transition-colors hover:text-accent"
                    >
                      <PhoneIcon size={16} className="flex-none text-subtle" />
                      {main.phone}
                    </a>
                  )}
                </div>
                <div className="mt-1 flex flex-col gap-2.5">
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
                      { href: yandexUrl, label: 'Yandex' },
                      { href: googleUrl, label: 'Google' },
                    ].map(
                      (l) =>
                        l.href && (
                          <a
                            key={l.label}
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t(
                              l.label === 'Yandex' ? 'contact.yandex' : 'contact.google',
                            )}
                            className="chip flex-1 justify-center gap-1.5 font-bold"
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
