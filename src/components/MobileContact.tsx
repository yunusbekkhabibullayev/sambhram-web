import type { ComponentType } from 'react'

import { Link } from '@/i18n/navigation'
import { mailHref, telHref } from '@/lib/format'

import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  ClockIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  TelegramIcon,
  YoutubeIcon,
} from './icons'
import type { Socials } from './SocialLinks'

type T = ((key: string, values?: Record<string, string | number>) => string) & {
  raw: (key: string) => string | string[]
}

export type Office = {
  name: string
  phone?: string | null
  email?: string | null
  hours?: string | null
}

const EYEBROW = 'text-xs font-bold tracking-[.12em] text-accent uppercase'
const H2 = 'm-0 text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]'
const BOX = 'rounded-[18px] border border-[#EEF0F3] bg-white'

const SOCIALS: {
  key: keyof Socials
  label: string
  Icon: ComponentType<{ size?: number }>
  bg: string
}[] = [
  { key: 'telegram', label: 'Telegram', Icon: TelegramIcon, bg: 'bg-[#229ED9]' },
  {
    key: 'instagram',
    label: 'Instagram',
    Icon: InstagramIcon,
    bg: 'bg-[linear-gradient(135deg,#F58529,#DD2A7B_55%,#8134AF)]',
  },
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon, bg: 'bg-[#1877F2]' },
  { key: 'youtube', label: 'YouTube', Icon: YoutubeIcon, bg: 'bg-[#FF0000]' },
]

// Havoladan foydalanuvchi nomi: https://t.me/Name → @Name
const handle = (url: string) => {
  try {
    const seg = new URL(url).pathname.split('/').filter(Boolean)[0]
    return seg ? `@${seg}` : url
  } catch {
    return url
  }
}

function Row({
  href,
  Icon,
  label,
  first,
}: {
  href?: string
  Icon: typeof PhoneIcon
  label: string
  first?: boolean
}) {
  return (
    <a
      href={href}
      data-reveal
      className={`press flex min-h-[52px] items-center gap-3 ${first ? '' : 'border-t border-[#F0F1F4]'}`}
    >
      <span className="flex size-9 flex-none items-center justify-center rounded-[10px] bg-[#FDF0F2] text-accent">
        <Icon size={17} />
      </span>
      <span className="min-w-0 flex-1 text-[15px] font-bold break-all tabular-nums">{label}</span>
      <ChevronRight size={16} className="flex-none text-[#D1D5DB]" />
    </a>
  )
}

/** Telefondagi "Aloqa" sahifasi (≤720px). Planshet va kompyuterda ko'rsatilmaydi. */
export function MobileContact({
  t,
  main,
  departments,
  address,
  embed,
  yandexUrl,
  googleUrl,
  socials,
}: {
  t: T
  main: Office
  departments: Office[]
  address: string | null
  embed: string | null
  yandexUrl: string | null
  googleUrl: string | null
  socials?: Socials | null
}) {
  const social = SOCIALS.filter((s) => socials?.[s.key])

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      {/* Sarlavha: oq fonda, bannersiz */}
      <section className="flex flex-col gap-3 px-4 pt-7">
        <nav
          data-reveal
          aria-label={t('common.home')}
          className="flex items-center gap-1.5 text-xs font-semibold text-[#9CA3AF]"
        >
          <Link href="/">{t('common.home')}</Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#111827]">{t('nav.contact')}</span>
        </nav>
        <h1 data-reveal className="m-0 text-[34px] leading-[1.05] font-black tracking-[-0.03em]">
          {(t.raw('titles.contact') as string[]).join('')}
        </h1>
        <p data-reveal className="m-0 text-[15px] leading-[1.6] text-[#4B5563]">
          {t('contact.lead')}
        </p>
      </section>

      {/* Universitet: asosiy telefon, email va ish vaqti */}
      <section className="px-4 pt-5">
        <div
          data-reveal
          className="flex flex-col gap-3.5 rounded-[20px] border border-l-4 border-[#EEF0F3] border-l-accent bg-white px-[18px] py-5 shadow-[0_12px_32px_rgba(17,24,39,.06)]"
        >
          <span className="flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-lg font-extrabold">{main.name}</span>
            {main.hours && (
              <span className="flex items-center gap-1.5 rounded-full bg-[#ECFDF3] px-2.5 py-[5px] text-xs font-bold text-[#067647]">
                <ClockIcon size={13} />
                {main.hours}
              </span>
            )}
          </span>
          {main.phone && (
            <a
              href={telHref(main.phone)}
              className="press flex h-[52px] items-center justify-center gap-2.5 rounded-xl bg-accent text-[17px] font-extrabold text-white tabular-nums"
            >
              <PhoneIcon size={18} />
              {main.phone}
            </a>
          )}
          {main.email && (
            <a
              href={mailHref(main.email)}
              className="press flex h-12 items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#E5E7EB] text-[15px] font-bold"
            >
              <MailIcon size={17} className="text-accent" />
              {main.email}
            </a>
          )}
        </div>
      </section>

      {/* Bo'limlar: har biri alohida kartada, telefon va email qatorlari */}
      {departments.length > 0 && (
        <section className="flex flex-col gap-5 px-4 pt-10">
          <div className="flex flex-col gap-2">
            <span data-reveal className={EYEBROW}>
              {t('contact.mDepts', { count: departments.length })}
            </span>
            <h2 data-reveal className={H2}>
              {t('contact.mDeptsTitle')}
            </h2>
          </div>
          <div className="flex flex-col gap-2.5">
            {departments.map((d, i) => (
              <div key={i} data-reveal className={`px-4 py-2 ${BOX}`}>
                <h3 className="m-0 pt-2.5 pb-1.5 text-base leading-[1.3] font-extrabold">
                  {d.name}
                </h3>
                {d.phone && <Row href={telHref(d.phone)} Icon={PhoneIcon} label={d.phone} first />}
                {d.email && (
                  <Row href={mailHref(d.email)} Icon={MailIcon} label={d.email} first={!d.phone} />
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Manzil: xarita, manzil va Yandex/Google tugmalari */}
      {address && (
        <section className="flex flex-col gap-5 px-4 pt-10">
          <div className="flex flex-col gap-2">
            <span data-reveal className={EYEBROW}>
              {t('contact.address')}
            </span>
            <h2 data-reveal className={H2}>
              {t('contact.addressTitle')}
            </h2>
            <p className="m-0 mt-0.5 text-sm leading-normal text-[#6B7280]">
              {t('contact.addressLead')}
            </p>
          </div>
          <div data-reveal className={`overflow-hidden rounded-[20px] ${BOX}`}>
            {embed && (
              <iframe
                src={embed}
                title={t('contact.map')}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-60 w-full border-0 bg-[#F3F4F6]"
              />
            )}
            <div className="flex flex-col gap-3.5 p-4">
              <span className="flex gap-3">
                <span className="flex size-9 flex-none items-center justify-center rounded-full bg-accent text-white">
                  <PinIcon size={17} />
                </span>
                <span className="flex flex-col gap-[3px]">
                  <span className="text-xs font-extrabold tracking-[.08em] uppercase">
                    Sambhram University
                  </span>
                  <span className="text-[15px] leading-[1.45] font-semibold">{address}</span>
                </span>
              </span>
              <div className="grid grid-cols-2 gap-2">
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
                        className="press flex h-[46px] items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-[#E5E7EB] text-[13px] font-bold"
                      >
                        {l.label}
                        <ArrowUpRight size={14} />
                      </a>
                    ),
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Ijtimoiy tarmoqlar: CMS'da manzili kiritilganlari */}
      {social.length > 0 && (
        <section className="flex flex-col gap-5 px-4 pt-10">
          <div className="flex flex-col gap-2">
            <span data-reveal className={EYEBROW}>
              {t('contact.mSocialEyebrow')}
            </span>
            <h2 data-reveal className={H2}>
              {t('contact.mSocialTitle')}
            </h2>
          </div>
          <div className="flex flex-col gap-2.5">
            {social.map(({ key, label, Icon, bg }) => {
              const href = socials![key]!
              return (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-reveal
                  className={`press flex items-center gap-3.5 px-4 py-3.5 ${BOX}`}
                >
                  <span
                    className={`flex size-11 flex-none items-center justify-center rounded-xl text-white ${bg}`}
                  >
                    <Icon size={20} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[15px] font-extrabold">{label}</span>
                    <span className="truncate text-[13px] text-[#6B7280]">{handle(href)}</span>
                  </span>
                  <ArrowUpRight size={14} className="flex-none text-[#9CA3AF]" />
                </a>
              )
            })}
          </div>
        </section>
      )}

      {/* Oxirida: qizil ariza kartasi */}
      <section className="px-4 pt-10">
        <div
          data-reveal
          className="flex flex-col gap-3.5 rounded-[20px] bg-accent px-5 py-[22px] text-white"
        >
          <span className="text-xl leading-[1.25] font-extrabold tracking-[-0.01em]">
            {t('about.applyTitle')}
          </span>
          <span className="text-sm leading-[1.55] text-white/85">{t('about.applyLead')}</span>
          <Link
            href="/qabul#ariza"
            className="press flex h-[50px] items-center justify-center gap-2 rounded-xl bg-white text-[15px] font-extrabold text-accent"
          >
            {t('home.applyNow')}
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  )
}
