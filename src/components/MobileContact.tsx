import Image from 'next/image'
import type { ComponentType } from 'react'

import roundLogo from '@/assets/sambhram-round.webp'
import { Link } from '@/i18n/navigation'
import { mailHref, telHref } from '@/lib/format'

import {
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
import { TabHead } from './MobileAdmission'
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

type Icon = ComponentType<{ size?: number; className?: string }>

const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'
const SECTION = 'flex flex-col gap-3.5 px-4 pt-8'
const TILE =
  'flex size-11 flex-none items-center justify-center rounded-xl bg-[#FDF0F2] text-accent'

const SOCIALS: { key: keyof Socials; label: string; Icon: Icon }[] = [
  { key: 'telegram', label: 'Telegram', Icon: TelegramIcon },
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  { key: 'youtube', label: 'YouTube', Icon: YoutubeIcon },
]

const MapIcon = () => (
  <svg
    aria-hidden="true"
    width={18}
    height={18}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14" />
  </svg>
)

/** "Aloqa va manzil" kartasidagi qator: pushti katakda belgi, kichik yozuv, qalin qiymat */
function Info({
  Icon,
  caption,
  value,
  href,
}: {
  Icon: Icon
  caption: string
  value: string
  href?: string
}) {
  const body = (
    <>
      <span className={TILE}>
        <Icon size={20} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-xs font-bold tracking-[.06em] text-[#6B7280] uppercase">
          {caption}
        </span>
        <span className="text-base leading-[1.4] font-bold break-words tabular-nums">{value}</span>
      </span>
      {href && <ChevronRight size={18} className="flex-none text-[#D1D5DB]" />}
    </>
  )
  const cls = 'flex items-center gap-3.5 border-t border-[#E9EBEF] py-3.5 first:border-t-0'
  return href ? (
    <a href={href} className={`press ${cls}`}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  )
}

/** Bo'lim kartasidagi telefon yoki pochta tugmasi */
function Chip({ Icon, value, href }: { Icon: Icon; value: string; href?: string }) {
  // Namunali ("[Telefon]") qiymat bo'lsa havola yo'q — tugma ko'rsatilmaydi
  if (!href) return null
  return (
    <a
      href={href}
      className="press flex h-[46px] min-w-0 items-center gap-2.5 rounded-xl border border-[#E9EBEF] bg-[#F9FAFB] px-3"
    >
      <Icon size={18} className="flex-none text-accent" />
      <span className="truncate text-[15px] font-semibold tracking-[-0.01em] tabular-nums">
        {value}
      </span>
    </a>
  )
}

/**
 * Telefondagi "Aloqa" sahifasi (≤720px), Universitet sahifasi uslubida: yo'l qatori va bosh karta,
 * "Aloqa va manzil" bitta oq kartada belgili qatorlar va ijtimoiy tarmoqlar, bo'limlar raqamli oq
 * kartalarda telefon/pochta tugmalari bilan, xarita kartasi (Yandex va Google tugmalari), qizil ariza
 * kartasi. Planshet va kompyuterda ko'rsatilmaydi.
 */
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
  const title = t.raw('titles.contact') as string[]

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      <div className="px-4 pt-3">
        <nav
          data-reveal
          aria-label={t('common.home')}
          className="flex items-center gap-2 rounded-xl border border-[#E9EBEF] bg-white px-3.5 py-3 text-sm font-medium"
        >
          <Link href="/" className="text-accent">
            {t('common.home')}
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            /
          </span>
          <span className="text-[#6B7280]">{t('nav.contact')}</span>
        </nav>
      </div>

      <section className="px-4 pt-3">
        <div data-reveal className={`flex flex-col gap-3 px-4 pt-5 pb-[18px] ${CARD}`}>
          <div data-reveal className="flex items-center gap-3">
            <Image
              src={roundLogo}
              alt=""
              width={56}
              height={56}
              priority
              className="size-14 rounded-full border border-[#E9EBEF]"
            />
            <span className="text-[13px] font-semibold tracking-[.08em] text-accent uppercase">
              {t('nav.contact')}
            </span>
          </div>
          <div
            role="heading"
            aria-level={1}
            data-reveal
            className="m-0 text-[27px] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
          >
            {title[0]}
            <span className="text-accent">{title[1]}</span>
          </div>
          <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
            {t('contact.lead')}
          </p>
        </div>
      </section>

      {/* Aloqa va manzil */}
      <section className={SECTION}>
        <TabHead>{t('contact.mInfoTitle')}</TabHead>
        <div data-reveal className={`px-4 pt-0.5 pb-4 ${CARD}`}>
          {address && <Info Icon={PinIcon} caption={t('contact.address')} value={address} />}
          {main.phone && (
            <Info
              Icon={PhoneIcon}
              caption={main.name}
              value={main.phone}
              href={telHref(main.phone)}
            />
          )}
          {main.email && (
            <Info
              Icon={MailIcon}
              caption={t('contact.email')}
              value={main.email}
              href={mailHref(main.email)}
            />
          )}
          {main.hours && (
            <Info Icon={ClockIcon} caption={t('contact.workHours')} value={main.hours} />
          )}
          {social.length > 0 && (
            <div className="flex flex-col gap-2.5 border-t border-[#E9EBEF] pt-3.5">
              <span className="text-xs font-bold tracking-[.06em] text-[#6B7280] uppercase">
                {t('contact.mSocialEyebrow')}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {social.map(({ key, label, Icon }) => (
                  <a
                    key={key}
                    href={socials![key]!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="press flex h-[46px] items-center justify-center gap-2 rounded-xl bg-[#FDF0F2] text-sm font-bold text-accent"
                  >
                    <Icon size={19} />
                    {label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bo'limlar: raqamli oq kartalar, ostida telefon va pochta tugmalari */}
      {departments.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('contact.mDeptsTitle')}</TabHead>
          <div className="flex flex-col gap-2.5">
            {departments.map((d, i) => (
              <div key={i} data-reveal className={`flex flex-col gap-2.5 p-4 ${CARD}`}>
                <span className="flex items-start gap-3">
                  <span className="flex size-7 flex-none items-center justify-center rounded-lg bg-accent text-[13px] font-extrabold text-white tabular-nums">
                    {i + 1}
                  </span>
                  <h3 className="m-0 pt-[3px] text-base leading-[1.35] font-bold">{d.name}</h3>
                </span>
                {d.phone && <Chip Icon={PhoneIcon} value={d.phone} href={telHref(d.phone)} />}
                {d.email && <Chip Icon={MailIcon} value={d.email} href={mailHref(d.email)} />}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Joylashuv: xarita, manzil, izoh, Yandex va Google tugmalari */}
      {address && (
        <section className={SECTION}>
          <TabHead>{t('contact.mMapTitle')}</TabHead>
          <div data-reveal className={`overflow-hidden ${CARD}`}>
            {embed && (
              <iframe
                src={embed}
                title={t('contact.map')}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-[220px] w-full border-0 bg-[#EEF1F4]"
              />
            )}
            <div className="flex flex-col gap-3 p-4">
              <span className="flex items-start gap-2.5 text-[15px] leading-normal font-semibold">
                <PinIcon size={20} className="mt-px flex-none text-accent" />
                {address}
              </span>
              <p className="m-0 text-[15px] leading-[1.55] text-[#6B7280]">
                {t('contact.addressLead')}
              </p>
              {yandexUrl && (
                <a
                  href={yandexUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press flex h-[50px] items-center justify-center gap-2 rounded-xl bg-accent text-[15px] font-semibold text-white"
                >
                  <MapIcon />
                  {t('contact.yandex')}
                </a>
              )}
              {googleUrl && (
                <a
                  href={googleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press flex h-[50px] items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-accent text-[15px] font-semibold text-accent"
                >
                  {t('contact.mMapGoogle')}
                  <ChevronRight size={16} />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Oxirida: qizil ariza kartasi */}
      <section className="px-4 pt-8">
        <div
          data-reveal
          className="relative flex flex-col gap-2.5 overflow-hidden rounded-[18px] bg-accent px-5 py-[22px] text-white"
        >
          <span
            aria-hidden="true"
            className="absolute -top-10 -right-10 size-40 rounded-full bg-white/[.07]"
          />
          <span className="relative text-xl leading-[1.3] font-bold">{t('about.applyTitle')}</span>
          <span className="relative text-[15px] leading-[1.55] text-white/[.88] text-justify hyphens-auto">
            {t('about.applyLead')}
          </span>
          <Link
            href="/qabul#ariza"
            className="press relative mt-1.5 flex h-[50px] items-center justify-center gap-1.5 rounded-xl bg-white text-[15px] font-semibold text-accent"
          >
            {t('home.applyNow')}
            <ChevronRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  )
}
