import type { Metadata } from 'next'
import Image from 'next/image'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import roundLogo from '@/assets/sambhram-round.webp'
import { ApplySection } from '@/components/ApplySection'
import { ArrowUpRight, ClockIcon, MailIcon, NavigationIcon, PinIcon } from '@/components/icons'

import { SOCIAL_ITEMS } from '@/components/SocialLinks'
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
  'grid tab:grid-cols-[minmax(0,1fr)_300px] lap:grid-cols-[minmax(0,1fr)_312px] items-center gap-x-7 min-[1280px]:grid-cols-[minmax(0,1fr)_180px_312px]'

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

  // Manzilning so'nggi qismlari (ko'cha, uy) qizil rangda ajratiladi
  const addrParts = (address ?? '').split(', ')
  const addressHead = addrParts.length > 2 ? addrParts.slice(0, -2).join(', ') + ', ' : ''
  const addressTail = addrParts.length > 2 ? addrParts.slice(-2).join(', ') : (address ?? '')

  return (
    <>
      {/* contact-page: telefonda oq fon va yengil qalinlik (globals.css) */}
      <div className="contact-page">
        <PageHero
          crumbs={[{ label: t('common.home'), href: '/' }, { label: t('nav.contact') }]}
          parts={t.raw('titles.contact')}
          lead={t('contact.lead')}
          flat
        />

        {/* Kompyuter (≥1101px): sarlavha; chapda asosiy aloqa, o'ngda bo'limlar ro'yxati — ustun nomlari bir marta, belgisiz */}
        <section className="wrap section flex flex-col gap-10">
          <div className="flex flex-col gap-2.5">
            <h2 className="h2">{t('contact.listTitle')}</h2>
            <p className="m-0 text-xl leading-[1.5] font-medium text-subtle max-tab:text-base max-tab:font-normal">
              {t('contact.listLead')}
            </p>
          </div>
          <div className="grid mid:grid-cols-[300px_minmax(0,1fr)] mid:gap-10 lap:grid-cols-[340px_minmax(0,1fr)] lap:gap-16 items-start gap-16">
            <div data-reveal className="flex flex-col gap-[18px]">
              <span className="text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                {main.name}
              </span>
              {main.phone && (
                <a
                  href={telHref(main.phone)}
                  className="self-start text-[32px] leading-[1.1] font-extrabold tracking-[-.01em] whitespace-nowrap transition-colors hover:text-grad max-tab:inline-flex max-tab:min-h-11 max-tab:items-center max-tab:text-[28px] max-tab:font-bold"
                >
                  {main.phone}
                </a>
              )}
              <div className="flex flex-col gap-3 text-[17px] max-tab:gap-1 max-tab:text-[15px]">
                {main.email && (
                  <a
                    href={mailHref(main.email)}
                    className="flex items-center gap-2.5 self-start font-semibold transition-colors hover:text-grad max-tab:min-h-11"
                  >
                    <MailIcon size={16} className="flex-none text-subtle" />
                    {main.email}
                  </a>
                )}
                {filled(main.hours) && (
                  <span className="flex items-center gap-2.5 font-medium whitespace-nowrap text-muted max-tab:min-h-11 max-tab:font-normal">
                    <ClockIcon size={16} className="flex-none text-subtle" />
                    <span className="sr-only">{t('contact.workHours')}: </span>
                    {main.hours}
                  </span>
                )}
                {address && (
                  // Telefonda manzil pastdagi "Manzil" bo'limida katta qilib bor
                  <span className="flex items-start gap-2.5 font-medium text-muted max-tab:hidden">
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
                      className="sweep sweep-dark inline-flex h-11 items-center gap-2 rounded-[10px] bg-soft px-4 text-[15px] font-bold text-ink transition-colors duration-150 ease-out hover:bg-tint hover:text-accent"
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
                  className={`${ROW} pb-3 text-[13px] font-semibold tracking-[.12em] text-subtle uppercase max-tab:hidden`}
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
                      className={`${ROW} group relative border-t border-line py-5 max-tab:border-x-0! max-tab:border-b-0! max-tab:py-4 before:absolute before:inset-y-0 before:-inset-x-3 before:rounded-xl before:bg-soft before:opacity-0 before:transition-opacity before:duration-150 before:ease-out hover:before:opacity-100`}
                    >
                      <span className="relative text-lg leading-[1.35] font-bold max-tab:text-base">
                        {o.name}
                      </span>
                      {/* 1280px dan tor ekranda telefon va email bitta ustunda, ustma-ust */}
                      <div className="relative flex min-w-0 flex-col gap-1.5 max-tab:gap-0 min-[1280px]:contents">
                        {o.phone ? (
                          <a
                            href={telHref(o.phone)}
                            className="relative self-start text-base font-semibold whitespace-nowrap tabular-nums transition-colors group-hover:text-grad max-tab:inline-flex max-tab:min-h-11 max-tab:items-center max-tab:text-[15px] min-[1280px]:self-center"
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
                            className="relative min-w-0 truncate text-base font-semibold tab:max-lap:text-[15px] transition-colors hover:text-grad max-tab:flex max-tab:min-h-11 max-tab:items-center max-tab:self-start max-tab:text-[15px]"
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

        {/* Manzil: sarlavha (yorliq, nom, izoh); kulrang blokda chapda xarita, o'ngda oq kartada
            manzil, ish vaqti va telefon, pastda "Yo'l ko'rsatish" va Yandex/Google havolalari */}
        {address && (
          <section
            id="manzil"
            className="wrap section grid scroll-mt-6 items-stretch gap-10 mid:grid-cols-[minmax(0,470px)_minmax(0,1fr)] lap:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lap:gap-16"
          >
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-2.5">
                <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  {t('nav.contact')}
                </span>
                <h2 className="m-0 text-[28px] leading-[1.12] font-extrabold tracking-[-.02em] tab:text-[40px] max-tab:font-bold">
                  {t('contact.addressTitle')}
                </h2>
                <p className="m-0 mt-1 text-[17px] leading-[1.6] text-muted max-tab:text-base">
                  {t('contact.addressLead')}
                </p>
              </div>
              {/* Manzil katta harfda: ko'cha va uy qizil */}
              <p className="m-0 text-left text-[24px] leading-[1.3] font-extrabold tracking-[-.015em] text-pretty text-ink [hyphens:none] tab:text-[30px] max-tab:text-left! max-tab:text-xl max-tab:font-bold">
                <span className="sr-only">{t('contact.address')}: </span>
                {addressHead}
                <span className="text-grad">{addressTail}</span>
              </p>
              {/* Telefonda yashirin: ish vaqti, telefon va email yuqoridagi "Aloqa" blokida bor */}
              <dl className="m-0 flex flex-col border-t border-line max-tab:hidden">
                {[
                  main.hours && { label: t('contact.workHours'), value: main.hours },
                  main.phone && {
                    label: t('contact.colPhone'),
                    value: main.phone,
                    href: telHref(main.phone),
                  },
                  main.email && {
                    label: t('contact.colEmail'),
                    value: main.email,
                    href: mailHref(main.email),
                  },
                ]
                  .filter((r): r is { label: string; value: string; href?: string } => !!r)
                  .map((r) => (
                    <div
                      key={r.label}
                      className="grid grid-cols-[120px_minmax(0,1fr)] items-center gap-4 border-b border-line py-[18px] tab:grid-cols-[160px_minmax(0,1fr)]"
                    >
                      <dt className="text-[15px] font-semibold text-subtle">{r.label}</dt>
                      <dd className="m-0 text-[17px] font-bold text-ink tabular-nums [overflow-wrap:anywhere] tab:text-lg">
                        {r.href ? (
                          <a href={r.href} className="transition-colors hover:text-grad">
                            {r.value}
                          </a>
                        ) : (
                          r.value
                        )}
                      </dd>
                    </div>
                  ))}
              </dl>
              <div className="mt-auto flex flex-wrap gap-2.5">
                {directionsUrl && (
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-accent max-tab:w-full"
                  >
                    <NavigationIcon size={18} />
                    {t('contact.directions')}
                  </a>
                )}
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
                        className="btn btn-line max-tab:flex-1"
                      >
                        {l.label}
                        <ArrowUpRight size={16} />
                      </a>
                    ),
                )}
              </div>
            </div>
            <div className="relative min-h-[360px] bg-soft tab:min-h-[480px] lap:min-h-[600px]">
              {embed && (
                <iframe
                  src={embed}
                  title={t('contact.map')}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 block size-full border-0"
                />
              )}
              {/* Xarita ustida universitet belgisi — o'ng yuqorida, Google belgisini yopmaydi */}
              <div className="pointer-events-none absolute top-4 right-4 flex items-center gap-3 bg-paper py-3 pr-5 pl-3 shadow-[0_12px_32px_-16px_rgba(10,10,11,.4)] max-tab:hidden tab:top-6 tab:right-6">
                <Image
                  src={roundLogo}
                  alt=""
                  unoptimized
                  className="size-11 flex-none rounded-full object-cover"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-bold text-ink">{t('header.brandName')}</span>
                  <span className="text-[13px] font-semibold text-subtle">{t('contact.city')}</span>
                </span>
              </div>
            </div>
          </section>
        )}

        <ApplySection locale={locale} />
      </div>
    </>
  )
}
