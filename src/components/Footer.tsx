import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import roundLogo from '@/assets/sambhram-round.webp'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal } from '@/lib/cms'

import {
  ClockIcon,
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  TelegramIcon,
  FacebookIcon,
  YoutubeIcon,
} from './icons'

import { telHref } from '@/lib/format'

// Telefonda faqat logotip, aloqa va pastki qator (©, ijtimoiy tarmoqlar, "Yuqoriga"); menyular yashiriladi
// Oddiy apostrofni to'g'ri belgiga: o‘/g‘ dan keyin ‘, qolganida ’ (Ta’lim, yo‘nalish)
const q = (s: string) =>
  s.replace(/(?<=\p{L})'(?=\p{L})/gu, (_m, i: number) => (/[oOgG]/.test(s[i - 1]) ? '‘' : '’'))

const dLink =
  'text-[15px] leading-[1.4] text-white/85 underline-offset-4 decoration-white/60 transition-colors duration-150 ease-out hover:text-white hover:underline focus-visible:text-white focus-visible:underline'
const dHead = 'text-[13px] font-semibold tracking-[.1em] text-white/80 uppercase'
const dIcon =
  'flex size-10 flex-none items-center justify-center rounded-[10px] bg-white/12 text-white'

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale })
  const site = await getGlobal('site', locale)
  const [brandFirst, ...brandRestWords] = t('header.brandName').split(' ')
  const brandRest = brandRestWords.join(' ')

  return (
    <footer className="mx-auto max-w-[1280px] px-4 pt-12 pb-4 text-white max-tab:px-0 max-tab:pt-8 max-tab:pb-0 tab:px-8 tab:pt-[72px] tab:pb-6">
      {/* Telefonda footer butun kenglikda, burchaksiz; telefon va planshetda pastda pastki menyu uchun joy */}
      {/* Kompyuter: header'dagi logotip, yorliqli aloqa (ikonka + yorliq + qiymat), teng to'rli uch menyu,
        pastki qatorda © , ijtimoiy tarmoqlar va "Yuqoriga" */}
      <div className="rounded-[10px] bg-grad px-5 pt-8 max-tab:rounded-none max-tab:px-4 tab:px-10 tab:pt-10 lap:px-14 lap:pt-14">
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 min-[400px]:grid-cols-2 tab:grid-cols-3 tab:gap-x-8 tab:gap-y-10 lap:grid-cols-[340px_repeat(3,minmax(0,1fr))] lap:gap-12 nav:grid-cols-[400px_repeat(3,minmax(0,1fr))]">
          {/* Planshetda logotip va aloqa butun qatorni egallaydi, uch menyu ostida yonma-yon */}
          <div className="flex flex-col gap-7 min-[400px]:col-span-2 tab:col-span-3 lap:col-span-1">
            <Link
              href="/"
              className="flex items-center gap-4 self-start"
              aria-label={t('header.brandName')}
            >
              <span className="size-16 flex-none rounded-full bg-white p-0.5 shadow-[0_2px_8px_rgba(0,0,0,.28)]">
                <Image
                  src={roundLogo}
                  alt=""
                  unoptimized
                  className="size-full rounded-full object-cover"
                />
              </span>
              <span className="flex flex-col gap-[3px] uppercase">
                <span className="text-[13px] leading-[15px] font-semibold tracking-[.06em] text-[#FFC9D1]">
                  {t('header.brandCity')}
                </span>
                <span className="text-[19px] leading-[22px] font-bold tracking-[-0.01em]">
                  {brandFirst} <br />
                  {brandRest}
                </span>
              </span>
            </Link>
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {site.phone && (
                <li className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3.5">
                  <span className={dIcon}>
                    <PhoneIcon size={18} />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[13px] text-white/80">{t('footer.phoneLabel')}</span>
                    <a
                      href={telHref(site.phone)}
                      className="-my-2 self-start py-2 text-xl leading-snug font-bold tabular-nums underline-offset-4 hover:underline"
                    >
                      {site.phone}
                    </a>
                  </span>
                </li>
              )}
              {site.email && (
                <li className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3.5">
                  <span className={dIcon}>
                    <MailIcon size={18} />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[13px] text-white/80">{t('footer.emailLabel')}</span>
                    <a
                      href={`mailto:${site.email}`}
                      className="-my-3 self-start py-3 text-[15px] leading-snug font-semibold underline-offset-4 hover:underline"
                    >
                      {site.email}
                    </a>
                  </span>
                </li>
              )}
              {site.address && (
                <li className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3.5">
                  <span className={dIcon}>
                    <PinIcon size={18} />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[13px] text-white/80">{t('footer.addressLabel')}</span>
                    <address className="text-[15px] leading-snug font-semibold not-italic">
                      {site.address}
                    </address>
                  </span>
                </li>
              )}
              {site.workHours && (
                <li className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3.5">
                  <span className={dIcon}>
                    <ClockIcon size={18} />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[13px] text-white/80">{t('footer.hoursLabel')}</span>
                    <span className="text-[15px] leading-snug font-semibold">{site.workHours}</span>
                  </span>
                </li>
              )}
            </ul>
          </div>
          <nav aria-label={t('footer.university')} className="flex flex-col gap-5 max-tab:hidden">
            <span className={dHead}>{t('footer.university')}</span>
            <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
              <li>
                <Link className={dLink} href="/universitet">
                  {q(t('footer.aboutUs'))}
                </Link>
              </li>
              <li>
                <Link className={dLink} href="/universitet#rahbariyat">
                  {q(t('footer.leadership'))}
                </Link>
              </li>
              <li>
                <Link className={dLink} href="/universitet/xodimlar">
                  {q(t('nav.staff'))}
                </Link>
              </li>
              <li>
                <Link className={dLink} href="/xalqaro">
                  {q(t('nav.international'))}
                </Link>
              </li>
              <li>
                <Link className={dLink} href="/ochiq-malumotlar">
                  {q(t('nav.openData'))}
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label={t('footer.applicants')} className="flex flex-col gap-5 max-tab:hidden">
            <span className={dHead}>{t('footer.applicants')}</span>
            <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
              <li>
                <Link className={dLink} href="/qabul">
                  {q(t('nav.admission'))}
                </Link>
              </li>
              <li>
                <Link className={dLink} href="/talim">
                  {q(t('home.programsTitle'))}
                </Link>
              </li>
              <li>
                <Link className={dLink} href="/talim#narxlar">
                  {q(t('footer.tuition'))}
                </Link>
              </li>
              <li>
                <Link className={dLink} href="/qabul#faq">
                  {q(t('footer.faq'))}
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label={t('footer.students')} className="flex flex-col gap-5 max-tab:hidden">
            <span className={dHead}>{t('footer.students')}</span>
            <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
              {site.hemisUrl && (
                <li>
                  <a
                    className={dLink}
                    href={site.hemisUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    HEMIS
                  </a>
                </li>
              )}
              {site.scheduleUrl && (
                <li>
                  <a
                    className={dLink}
                    href={site.scheduleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {q(t('footer.schedule'))}
                  </a>
                </li>
              )}
              <li>
                <Link className={dLink} href="/talabalar-hayoti">
                  {q(t('nav.life'))}
                </Link>
              </li>
              <li>
                <Link className={dLink} href="/yangiliklar">
                  {q(t('nav.news'))}
                </Link>
              </li>
              <li>
                <Link className={dLink} href="/aloqa">
                  {q(t('nav.contact'))}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex h-20 items-center justify-between gap-6 border-t border-white/20 max-tab:mt-8 max-tab:h-auto max-tab:flex-col max-tab:items-start max-tab:gap-4 max-tab:py-5">
          <span className="text-[13px] text-white/80">
            {t('footer.rights', { year: new Date().getFullYear() })}
          </span>
          <div className="flex items-center gap-2">
            {(
              [
                ['telegram', 'Telegram', TelegramIcon],
                ['instagram', 'Instagram', InstagramIcon],
                ['facebook', 'Facebook', FacebookIcon],
                ['youtube', 'YouTube', YoutubeIcon],
              ] as const
            ).map(([k, label, Icon]) =>
              site.socials?.[k] ? (
                <a
                  key={k}
                  href={site.socials[k]!}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-10 items-center justify-center rounded-[10px] bg-white/12 text-white transition-colors duration-150 ease-out hover:bg-white hover:text-[#b3132b]"
                >
                  <Icon size={18} />
                </a>
              ) : null,
            )}
            <a
              href="#"
              className="sweep ml-2 flex h-10 items-center gap-2 rounded-[10px] bg-white/12 px-4 text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-white hover:text-[#b3132b]"
            >
              {t('footer.toTop')}
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
