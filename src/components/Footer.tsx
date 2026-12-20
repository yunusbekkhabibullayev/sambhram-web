import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import logo from '@/assets/sambhram-logo.png'
import roundLogo from '@/assets/sambhram-round.webp'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal } from '@/lib/cms'
import { ContactValue } from './ui'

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
import { SocialLinks } from './SocialLinks'
import { telHref } from '@/lib/format'

// Telefon va planshetda (≤1100px) faqat logotip va aloqa qismi ko'rsatiladi
// Oddiy apostrofni to'g'ri belgiga: o‘/g‘ dan keyin ‘, qolganida ’ (Ta’lim, yo‘nalish)
const q = (s: string) =>
  s.replace(/(?<=\p{L})'(?=\p{L})/gu, (_m, i: number) => (/[oOgG]/.test(s[i - 1]) ? '‘' : '’'))

const dLink =
  'text-[15px] leading-[1.4] text-white/85 underline-offset-4 decoration-white/60 transition-colors duration-150 ease-out hover:text-white hover:underline focus-visible:text-white focus-visible:underline'
const dHead = 'text-xs font-bold tracking-[.1em] text-white/80 uppercase'
const dIcon =
  'flex size-10 flex-none items-center justify-center rounded-[10px] bg-white/12 text-white'

const col =
  'max-tab:hidden flex flex-[0_1_200px] flex-col text-[15px] gap-0 lap:gap-2.5 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center lap:[&_a]:min-h-0'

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
      <div className="rounded-3xl bg-accent px-10 pt-10 max-tab:hidden lap:px-14 lap:pt-14">
        <div className="grid grid-cols-3 gap-x-8 gap-y-10 lap:grid-cols-[340px_repeat(3,minmax(0,1fr))] lap:gap-12 nav:grid-cols-[400px_repeat(3,minmax(0,1fr))]">
          {/* Planshetda logotip va aloqa butun qatorni egallaydi, uch menyu ostida yonma-yon */}
          <div className="col-span-3 flex flex-col gap-7 lap:col-span-1">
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
                <span className="text-[19px] leading-[22px] font-extrabold tracking-[-0.01em]">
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
                    <span className="text-xs text-white/80">{t('footer.phoneLabel')}</span>
                    <a
                      href={telHref(site.phone)}
                      className="self-start text-xl leading-snug font-extrabold tabular-nums underline-offset-4 hover:underline"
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
                    <span className="text-xs text-white/80">{t('footer.emailLabel')}</span>
                    <a
                      href={`mailto:${site.email}`}
                      className="self-start text-[15px] leading-snug font-semibold underline-offset-4 hover:underline"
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
                    <span className="text-xs text-white/80">{t('footer.addressLabel')}</span>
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
                    <span className="text-xs text-white/80">{t('footer.hoursLabel')}</span>
                    <span className="text-[15px] leading-snug font-semibold">{site.workHours}</span>
                  </span>
                </li>
              )}
            </ul>
          </div>
          <nav aria-label={t('footer.university')} className="flex flex-col gap-5">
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
                <Link className={dLink} href="/ilm-fan">
                  {q(t('nav.science'))}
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
          <nav aria-label={t('footer.applicants')} className="flex flex-col gap-5">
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
          <nav aria-label={t('footer.students')} className="flex flex-col gap-5">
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
        <div className="mt-12 flex h-20 items-center justify-between gap-6 border-t border-white/20">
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
                  className="flex size-10 items-center justify-center rounded-[10px] bg-white/12 text-white transition-colors duration-150 ease-out hover:bg-white hover:text-accent"
                >
                  <Icon size={18} />
                </a>
              ) : null,
            )}
            <a
              href="#"
              className="ml-2 flex h-10 items-center gap-2 rounded-[10px] border border-white/35 px-4 text-sm font-semibold transition-colors duration-150 ease-out hover:bg-white hover:text-accent"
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
      <div className="box rounded-[28px] bg-accent max-tab:rounded-none max-lap:pb-[calc(24px+env(safe-area-inset-bottom))]! tab:hidden">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="flex flex-[1_1_280px] flex-col gap-3.5">
            <Link
              href="/"
              className="self-start rounded-2xl bg-white px-4 py-3 max-tab:hidden"
              aria-label={`SAMBHRAM ${t('header.brandSub')}`}
            >
              <Image src={logo} alt="" unoptimized className="h-12 w-auto" />
            </Link>
            {/* Telefon va planshetda sarlavhadagi kabi: dumaloq logotip, "JIZZAX" va ikki qatorda nom */}
            <Link href="/" className="flex items-center gap-3 self-start tab:hidden">
              <span className="size-[54px] flex-none rounded-full bg-white p-0.5 shadow-[0_2px_8px_rgba(0,0,0,.28)]">
                <Image
                  src={roundLogo}
                  alt=""
                  unoptimized
                  className="size-full rounded-full object-cover"
                />
              </span>
              <span className="flex flex-col gap-0.5 uppercase">
                <span className="text-xs leading-[14px] font-semibold tracking-[.06em] text-[#FFC9D1]">
                  {t('header.brandCity')}
                </span>
                <span className="text-base leading-[19px] font-extrabold tracking-[-0.01em]">
                  {brandFirst} <br />
                  {brandRest}
                </span>
              </span>
            </Link>
            <ContactValue
              kind="tel"
              value={site.phone}
              className="flex min-h-11 items-center text-2xl font-bold"
            />
            <ContactValue
              kind="mail"
              value={site.email}
              className="flex min-h-11 items-center text-[15px]"
            />
            {site.address && (
              <address className="text-sm leading-normal text-white/90 not-italic">
                {site.address}
              </address>
            )}
            <SocialLinks socials={site.socials} light className="mt-1" />
          </div>

          <nav aria-label={t('footer.university')} className={col}>
            <div className="mb-1 text-xs font-bold tracking-[.08em] text-white/80">
              {t('footer.university')}
            </div>
            <Link href="/universitet">{t('footer.aboutUs')}</Link>
            <Link href="/universitet#rahbariyat">{t('footer.leadership')}</Link>
            <Link href="/ilm-fan">{t('nav.science')}</Link>
            <Link href="/xalqaro">{t('nav.international')}</Link>
            <Link href="/ochiq-malumotlar">{t('nav.openData')}</Link>
          </nav>
          <nav aria-label={t('footer.applicants')} className={col}>
            <div className="mb-1 text-xs font-bold tracking-[.08em] text-white/80">
              {t('footer.applicants')}
            </div>
            <Link href="/qabul">{t('nav.admission')}</Link>
            <Link href="/talim">{t('home.programsTitle')}</Link>
            <Link href="/talim#narxlar">{t('footer.tuition')}</Link>
            <Link href="/qabul#faq">{t('footer.faq')}</Link>
          </nav>
          <nav aria-label={t('footer.students')} className={col}>
            <div className="mb-1 text-xs font-bold tracking-[.08em] text-white/80">
              {t('footer.students')}
            </div>
            {site.hemisUrl && (
              <a href={site.hemisUrl} target="_blank" rel="noopener noreferrer">
                HEMIS
              </a>
            )}
            {site.scheduleUrl && (
              <a href={site.scheduleUrl} target="_blank" rel="noopener noreferrer">
                {t('footer.schedule')}
              </a>
            )}
            <Link href="/talabalar-hayoti">{t('nav.life')}</Link>
            <Link href="/yangiliklar">{t('nav.news')}</Link>
            <Link href="/aloqa">{t('nav.contact')}</Link>
          </nav>
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-3 border-t border-white/25 pt-5 text-[13px] text-white/90">
          <span>{t('footer.rights', { year: new Date().getFullYear() })}</span>
        </div>
      </div>
    </footer>
  )
}
