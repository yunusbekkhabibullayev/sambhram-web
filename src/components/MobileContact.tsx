import type { ComponentType, ReactNode } from 'react'

import { Link } from '@/i18n/navigation'
import { mailHref, telHref } from '@/lib/format'

import {
  ArrowRight,
  ArrowUpRight,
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

type Icon = ComponentType<{ size?: number; className?: string }>

const BOX = 'rounded-[18px] border border-[#EEF0F3] bg-white'
const H2 = 'm-0 text-[28px] leading-[1.1] font-black tracking-[-0.02em]'
const CAPTION = 'text-[11px] font-bold tracking-[.06em] text-[#9CA3AF] uppercase'
const TILE = 'flex flex-none items-center justify-center bg-[#FDF0F2] text-accent'

const SOCIALS: { key: keyof Socials; label: string; Icon: Icon }[] = [
  { key: 'telegram', label: 'Telegram', Icon: TelegramIcon },
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  { key: 'youtube', label: 'YouTube', Icon: YoutubeIcon },
]

/** karsu.uz'dagi kabi pushti yorliq: belgi va qisqa matn */
function Badge({ Icon, children }: { Icon: Icon; children: ReactNode }) {
  return (
    <span
      data-reveal
      className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#F6CDD4] bg-[#FDF0F2] px-3 py-1.5 text-xs font-bold text-accent"
    >
      <Icon size={13} />
      {children}
    </span>
  )
}

/** "Aloqa va manzil" kartasidagi qator: belgi katagi, kichik yozuv va qalin qiymat */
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
      <span className={`size-10 rounded-[10px] border-[1.5px] border-[#F6CDD4] ${TILE}`}>
        <Icon size={18} />
      </span>
      <span className="flex min-w-0 flex-col gap-[3px]">
        <span className={CAPTION}>{caption}</span>
        <span className="text-base leading-[1.4] font-extrabold break-words tabular-nums">
          {value}
        </span>
      </span>
    </>
  )
  const cls = 'flex gap-3 border-t border-[#F0F1F4] py-3'
  return href ? (
    <a href={href} className={`press ${cls}`}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  )
}

/** Telefondagi "Aloqa" sahifasi (≤720px), karsu.uz uslubida. Planshet va kompyuterda ko'rsatilmaydi. */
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
      {/* Sarlavha: yo'l, pushti yorliq, sarlavha va qisqa matn */}
      <section className="flex flex-col gap-3 px-4 pt-8 pb-5">
        <nav
          data-reveal
          aria-label={t('common.home')}
          className="flex items-center gap-1.5 text-xs font-semibold text-[#9CA3AF]"
        >
          <Link href="/">{t('common.home')}</Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#111827]">{t('nav.contact')}</span>
        </nav>
        <Badge Icon={PhoneIcon}>{t('nav.contact')}</Badge>
        <h1 data-reveal className="m-0 text-[34px] leading-[1.05] font-black tracking-[-0.03em]">
          {(t.raw('titles.contact') as string[]).join('')}
        </h1>
        <p data-reveal className="m-0 text-[15px] leading-[1.6] text-[#4B5563]">
          {t('contact.lead')}
        </p>
      </section>

      {/* Aloqa va manzil: oq karta, yuqori cheti qizil */}
      <section className="px-4">
        <div
          data-reveal
          className="flex flex-col gap-3.5 rounded-[20px] border border-t-4 border-[#EEF0F3] border-t-accent bg-white px-[18px] pt-5 pb-[18px] shadow-[0_12px_32px_rgba(17,24,39,.06)]"
        >
          <span className="text-[13px] font-extrabold tracking-[.1em] text-accent uppercase">
            {t('contact.mInfoTitle')}
          </span>
          <div>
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
          </div>
          {social.length > 0 && (
            <div className="flex flex-col gap-2.5 border-t border-[#F0F1F4] pt-3.5">
              <span className="text-xs font-extrabold tracking-[.1em] text-[#6B7280] uppercase">
                {t('contact.mSocialEyebrow')}:
              </span>
              <div className="flex gap-2">
                {social.map(({ key, label, Icon }) => (
                  <a
                    key={key}
                    href={socials![key]!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`press size-11 rounded-[10px] border border-[#F6CDD4] ${TILE}`}
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bo'limlar: karsu'dagi xizmat kartalari kabi */}
      {departments.length > 0 && (
        <section className="flex flex-col gap-5 px-4 pt-10">
          <div className="flex flex-col gap-2.5">
            <Badge Icon={MailIcon}>{t('contact.mDepts', { count: departments.length })}</Badge>
            <h2 data-reveal className={H2}>
              {t('contact.mDeptsTitle')}
            </h2>
          </div>
          <div className="flex flex-col gap-2.5">
            {departments.map((d, i) => {
              const DIcon = d.phone ? PhoneIcon : MailIcon
              const link = d.phone ? telHref(d.phone) : d.email ? mailHref(d.email) : undefined
              return (
                <div
                  key={i}
                  data-reveal
                  className={`relative flex flex-col gap-3.5 p-[18px] ${BOX}`}
                >
                  <span className="flex items-center gap-3 pr-9">
                    <span className={`size-12 rounded-xl ${TILE}`}>
                      <DIcon size={20} />
                    </span>
                    <h3 className="m-0 text-base leading-[1.3] font-extrabold">{d.name}</h3>
                  </span>
                  {link && (
                    <a
                      href={link}
                      aria-label={d.name}
                      className="press absolute top-3.5 right-3.5 flex size-[30px] items-center justify-center rounded-lg border border-[#EEF0F3] text-[#9CA3AF]"
                    >
                      <ArrowUpRight size={14} />
                    </a>
                  )}
                  <div className="flex flex-col gap-2.5 border-t border-dashed border-[#E5E7EB] pt-3">
                    {d.phone && (
                      <span className="flex flex-col gap-0.5">
                        <span className={CAPTION}>{t('contact.colPhone')}</span>
                        <a
                          href={telHref(d.phone)}
                          className="text-[15px] font-extrabold tabular-nums"
                        >
                          {d.phone}
                        </a>
                      </span>
                    )}
                    {d.email && (
                      <span className="flex flex-col gap-0.5">
                        <span className={CAPTION}>{t('contact.colEmail')}</span>
                        <a
                          href={mailHref(d.email)}
                          className="text-[15px] font-extrabold break-all text-accent"
                        >
                          {d.email}
                        </a>
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Joylashuv: katta xarita, ustida Yandex tugmasi va pastda Google tugmasi */}
      {address && (
        <section className="flex flex-col gap-4 px-4 pt-10">
          <div className="flex flex-col gap-2.5">
            <Badge Icon={PinIcon}>{t('contact.address')}</Badge>
            <h2 data-reveal className={H2}>
              {t('contact.mMapTitle')}
            </h2>
            <p className="m-0 text-sm leading-[1.55] text-[#6B7280]">{t('contact.addressLead')}</p>
          </div>
          <div
            data-reveal
            className="relative overflow-hidden rounded-[20px] border border-[#EEF0F3] bg-[#F3F4F6]"
          >
            {embed && (
              <iframe
                src={embed}
                title={t('contact.map')}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-[300px] w-full border-0"
              />
            )}
            {yandexUrl && (
              <a
                href={yandexUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="press absolute top-3 left-3 flex h-[34px] items-center gap-1.5 rounded-lg bg-white px-3 text-[13px] font-bold text-accent shadow-[0_2px_8px_rgba(0,0,0,.15)]"
              >
                {t('contact.yandex')}
                <ArrowUpRight size={14} />
              </a>
            )}
            {googleUrl && (
              <a
                href={googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`press flex h-[46px] items-center justify-center gap-2 rounded-xl bg-accent text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(179,19,43,.35)] ${embed ? 'absolute inset-x-3 bottom-3' : 'm-3'}`}
              >
                <PinIcon size={16} />
                {t('contact.mMapGoogle')}
                <ArrowRight size={15} />
              </a>
            )}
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
