import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { getGlobal } from '@/lib/cms'
import { telHref } from '@/lib/format'

import { SocialLinks } from './SocialLinks'

const col = 'flex flex-[0_1_200px] flex-col text-[15px] gap-0 lap:gap-2.5 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center lap:[&_a]:min-h-0'

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale })
  const site = await getGlobal('site', locale)

  return (
    <footer className="mx-auto max-w-[1280px] px-4 pt-12 pb-4 text-white tab:px-8 tab:pt-[72px] tab:pb-6">
      <div className="box rounded-[28px] bg-accent">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="flex flex-[1_1_280px] flex-col gap-3.5">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-xl bg-white text-xl font-extrabold text-accent" aria-hidden="true">
                S
              </span>
              <span className="text-[17px] leading-[1.2] font-extrabold">
                SAMBHRAM
                <br />
                <span className="text-xs font-semibold">{t('header.brandSub')}</span>
              </span>
            </div>
            {site.phone && (
              <a href={telHref(site.phone)} className="flex min-h-11 items-center text-2xl font-bold">
                {site.phone}
              </a>
            )}
            {site.email && (
              <a href={`mailto:${site.email}`} className="flex min-h-11 items-center text-[15px]">
                {site.email}
              </a>
            )}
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
        <div className="mt-10 flex flex-wrap justify-between gap-3 border-t border-white/25 pt-5 text-[13px] text-white/90">
          <span>{t('footer.rights', { year: new Date().getFullYear() })}</span>
        </div>
      </div>
    </footer>
  )
}
