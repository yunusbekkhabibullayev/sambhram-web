import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import logo from '@/assets/sambhram-logo.png'
import roundLogo from '@/assets/sambhram-round.png'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal } from '@/lib/cms'
import { ContactValue } from './ui'

import { SocialLinks } from './SocialLinks'

// Telefon va planshetda (≤1100px) faqat logotip va aloqa qismi ko'rsatiladi
const col = 'max-lap:hidden flex flex-[0_1_200px] flex-col text-[15px] gap-0 lap:gap-2.5 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center lap:[&_a]:min-h-0'

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale })
  const site = await getGlobal('site', locale)
  const [brandFirst, ...brandRestWords] = t('header.brandName').split(' ')
  const brandRest = brandRestWords.join(' ')

  return (
    <footer className="mx-auto max-w-[1280px] px-4 pt-12 pb-4 text-white max-tab:px-0 max-tab:pt-8 max-tab:pb-0 tab:px-8 tab:pt-[72px] tab:pb-6">
      {/* Telefonda footer butun kenglikda, burchaksiz; telefon va planshetda pastda pastki menyu uchun joy */}
      <div className="box rounded-[28px] bg-accent max-tab:rounded-none max-lap:pb-[calc(24px+env(safe-area-inset-bottom))]!">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="flex flex-[1_1_280px] flex-col gap-3.5">
            <Link href="/" className="self-start rounded-2xl bg-white px-4 py-3 max-lap:hidden" aria-label={`SAMBHRAM ${t('header.brandSub')}`}>
              <Image src={logo} alt="" unoptimized className="h-12 w-auto" />
            </Link>
            {/* Telefon va planshetda sarlavhadagi kabi: dumaloq logotip, "JIZZAX" va ikki qatorda nom */}
            <Link href="/" className="flex items-center gap-3 self-start lap:hidden">
              <span className="size-[54px] flex-none rounded-full bg-white p-0.5 shadow-[0_2px_8px_rgba(0,0,0,.28)]">
                <Image src={roundLogo} alt="" unoptimized className="size-full rounded-full object-cover" />
              </span>
              <span className="flex flex-col gap-0.5 uppercase">
                <span className="text-xs leading-[14px] font-semibold tracking-[.06em] text-[#FFC9D1]">{t('header.brandCity')}</span>
                <span className="text-base leading-[19px] font-extrabold tracking-[-0.01em]">
                  {brandFirst} <br />
                  {brandRest}
                </span>
              </span>
            </Link>
            <ContactValue kind="tel" value={site.phone} className="flex min-h-11 items-center text-2xl font-bold" />
            <ContactValue kind="mail" value={site.email} className="flex min-h-11 items-center text-[15px]" />
            {site.address && <address className="text-sm leading-normal text-white/90 not-italic">{site.address}</address>}
            <SocialLinks socials={site.socials} light className="mt-1" />
          </div>

          <nav aria-label={t('footer.university')} className={col}>
            <div className="mb-1 text-xs font-bold tracking-[.08em] text-white/80">{t('footer.university')}</div>
            <Link href="/universitet">{t('footer.aboutUs')}</Link>
            <Link href="/universitet#rahbariyat">{t('footer.leadership')}</Link>
            <Link href="/ilm-fan">{t('nav.science')}</Link>
            <Link href="/xalqaro">{t('nav.international')}</Link>
            <Link href="/ochiq-malumotlar">{t('nav.openData')}</Link>
          </nav>
          <nav aria-label={t('footer.applicants')} className={col}>
            <div className="mb-1 text-xs font-bold tracking-[.08em] text-white/80">{t('footer.applicants')}</div>
            <Link href="/qabul">{t('nav.admission')}</Link>
            <Link href="/talim">{t('home.programsTitle')}</Link>
            <Link href="/talim#narxlar">{t('footer.tuition')}</Link>
            <Link href="/qabul#faq">{t('footer.faq')}</Link>
          </nav>
          <nav aria-label={t('footer.students')} className={col}>
            <div className="mb-1 text-xs font-bold tracking-[.08em] text-white/80">{t('footer.students')}</div>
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
        <div className="mt-10 flex flex-wrap justify-between max-lap:hidden gap-3 border-t border-white/25 pt-5 text-[13px] text-white/90">
          <span>{t('footer.rights', { year: new Date().getFullYear() })}</span>
        </div>
      </div>
    </footer>
  )
}
