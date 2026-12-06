'use client'

import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'

import logo from '@/assets/sambhram-logo.png'

import { Link, usePathname } from '@/i18n/navigation'
import { localeLabels, locales } from '@/i18n/locales'
import { telHref } from '@/lib/format'

import { CloseIcon, EyeIcon, MenuIcon, SearchIcon, UserIcon, ChevronRight } from './icons'
import { SocialLinks, type Socials } from './SocialLinks'

/** Desktop asosiy menyu (misoldagi tartib: Qabul yangiliklardan oldin). "Ochiq ma'lumotlar" yuqori panelda turadi. */
const NAV = [
  { key: 'about', href: '/universitet' },
  { key: 'programs', href: '/talim' },
  { key: 'science', href: '/ilm-fan' },
  { key: 'international', href: '/xalqaro' },
  { key: 'life', href: '/talabalar-hayoti' },
  { key: 'admissionShort', href: '/qabul' },
  { key: 'news', href: '/yangiliklar' },
  { key: 'contact', href: '/aloqa' },
] as const

/** Mobil menyu: barcha bo'limlar. */
const MOBILE_NAV = [
  { key: 'about', href: '/universitet' },
  { key: 'programs', href: '/talim' },
  { key: 'science', href: '/ilm-fan' },
  { key: 'international', href: '/xalqaro' },
  { key: 'life', href: '/talabalar-hayoti' },
  { key: 'admissionShort', href: '/qabul' },
  { key: 'openData', href: '/ochiq-malumotlar' },
  { key: 'news', href: '/yangiliklar' },
  { key: 'contact', href: '/aloqa' },
] as const

const Divider = () => <span aria-hidden="true" className="h-5 w-px bg-line" />

type Props = { phone?: string | null; hemisUrl?: string | null; socials?: Socials }

const A11Y_MODES = ['large', 'contrast', ''] as const

const setA11y = (mode: string) => {
  if (mode) document.documentElement.dataset.a11y = mode
  else delete document.documentElement.dataset.a11y
  try {
    if (mode) localStorage.setItem('a11y', mode)
    else localStorage.removeItem('a11y')
  } catch {
    /* localStorage yopiq bo'lishi mumkin */
  }
}

export function Header({ phone, hemisUrl, socials }: Props) {
  const t = useTranslations()
  const locale = useLocale()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [a11yOpen, setA11yOpen] = useState(false)

  // Sahifa almashganda menyu va qidiruvni yopamiz (render paytida, effect'siz).
  const [prevPath, setPrevPath] = useState(pathname)
  if (prevPath !== pathname) {
    setPrevPath(pathname)
    setMenuOpen(false)
    setSearchOpen(false)
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')
  const searchAction = `/${locale}/qidiruv`

  const langSwitch = (cls: string) =>
    locales.map((l) => (
      <Link
        key={l}
        href={pathname}
        locale={l}
        hrefLang={l}
        aria-current={l === locale ? 'true' : undefined}
        className={`${cls} ${l === locale ? 'font-extrabold text-accent' : ''}`}
      >
        {localeLabels[l]}
      </Link>
    ))

  return (
    <div className="bg-white">
      {/* Yuqori panel — desktop */}
      {/* Chiziq kontent kengligida (hero bilan bir xil), padding'ga chiqmaydi */}
      <div className="wrap hidden nav:block">
        <div className="flex min-h-[52px] items-center justify-between gap-4 border-b border-line2 text-sm font-medium">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-expanded={searchOpen}
              className="flex min-h-11 cursor-pointer items-center gap-2 transition-colors hover:text-accent"
            >
              <SearchIcon size={18} />
              {t('header.search')}
            </button>
            <Divider />
            <div className="flex gap-4" role="group" aria-label={t('header.language')}>
              {langSwitch('transition-colors hover:text-accent')}
            </div>
            <Divider />
            <Link
              href="/ochiq-malumotlar"
              aria-current={isActive('/ochiq-malumotlar') ? 'page' : undefined}
              className={`transition-colors hover:text-accent ${isActive('/ochiq-malumotlar') ? 'text-accent' : ''}`}
            >
              {t('nav.openData')}
            </Link>
            <div className="relative">
              <button
                type="button"
                onClick={() => setA11yOpen((v) => !v)}
                aria-expanded={a11yOpen}
                className="flex min-h-11 cursor-pointer items-center gap-2 transition-colors hover:text-accent"
              >
                <EyeIcon size={18} />
                {t('header.a11y')}
              </button>
              {a11yOpen && (
                <div className="absolute top-full left-0 z-30 mt-1 flex w-56 flex-col gap-1 rounded-2xl border border-line bg-white p-2 shadow-lg">
                  {A11Y_MODES.map((m) => (
                    <button
                      key={m || 'reset'}
                      type="button"
                      onClick={() => {
                        setA11y(m)
                        setA11yOpen(false)
                      }}
                      className="min-h-11 cursor-pointer rounded-xl px-3 text-left text-sm font-semibold hover:bg-soft"
                    >
                      {m === 'large'
                        ? t('header.a11yLarge')
                        : m === 'contrast'
                          ? t('header.a11yContrast')
                          : t('header.a11yReset')}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {hemisUrl && (
              <a
                href={hemisUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 transition-colors hover:text-accent"
              >
                <UserIcon size={18} />
                {t('header.cabinet')}
              </a>
            )}
          </div>
          <div className="flex items-center gap-6">
            <SocialLinks socials={socials} size={34} showAll />
            {phone && (
              <a
                href={telHref(phone)}
                className="text-lg font-semibold whitespace-nowrap transition-colors hover:text-accent"
              >
                {phone}
              </a>
            )}
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="hidden border-b border-line2 bg-soft nav:block">
          <form role="search" action={searchAction} className="wrap flex items-center gap-3 py-4">
            <input
              type="search"
              name="q"
              autoFocus
              aria-label={t('header.searchLabel')}
              placeholder={t('header.searchPlaceholder')}
              className="input h-[52px] min-w-0 flex-1 rounded-full px-[22px]"
            />
            <button type="submit" className="btn btn-accent cursor-pointer">
              {t('header.searchButton')}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label={t('header.closeSearch')}
              className="flex size-[52px] flex-none cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line bg-white"
            >
              <CloseIcon />
            </button>
          </form>
        </div>
      )}

      {/* Asosiy sarlavha — desktop */}
      <header className="hidden nav:block">
        <div
          className={`wrap flex min-h-[92px] items-center justify-between gap-5 py-3 ${locale === 'ru' ? '' : 'min-[1440px]:gap-8'}`}
        >
          <Brand />
          <nav
            aria-label={t('header.mainMenu')}
            // 16px, yarim qalin (600), bandlar orasida teng qat'iy oraliq,
            // menyu logotip va tugma o'rtasida joylashadi; ruscha yorliqlar uzun — 14px
            className={`flex min-w-0 flex-1 items-center justify-center font-semibold whitespace-nowrap text-ink ${locale === 'ru' ? 'gap-x-3 text-sm' : 'gap-x-5 text-base'}`}
          >
            {NAV.map((n) => (
              <Link
                key={n.key}
                href={n.href}
                aria-current={isActive(n.href) ? 'page' : undefined}
                className={`nav-line flex min-h-11 items-center transition-colors hover:text-accent ${isActive(n.href) ? 'text-accent' : ''}`}
              >
                {t(`nav.${n.key}`)}
              </Link>
            ))}
          </nav>
          <Link
            href="/qabul#ariza"
            className={`sweep sweep-dark inline-flex h-[46px] flex-none items-center justify-center rounded-[14px] border border-accent font-bold whitespace-nowrap text-accent transition-colors hover:bg-accent hover:text-white ${locale === 'ru' ? 'px-4 text-sm' : 'px-[19px] text-[15px]'}`}
          >
            {t('nav.apply')}
          </Link>
        </div>
      </header>

      {/* Mobil va planshet sarlavhasi */}
      <header className="border-b border-line2 nav:hidden">
        <div className="flex min-h-[68px] items-center justify-between gap-3 px-4 py-2.5 tab:px-8">
          <Brand compact />
          <div className="flex items-center gap-2">
            <Link href="/qabul#ariza" className="btn btn-accent h-11 px-4 text-[13px]">
              {t('nav.applyShort')}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t('header.menuClose') : t('header.menuOpen')}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line"
            >
              {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="mobile-menu"
            aria-label={t('header.mobileMenu')}
            className="flex flex-col gap-1 border-t border-line2 px-4 pt-2 pb-6 tab:px-8"
          >
            <form
              role="search"
              action={searchAction}
              className="my-2 flex h-12 items-center gap-2.5 rounded-full bg-soft px-[18px]"
            >
              <SearchIcon className="text-subtle" />
              <input
                type="search"
                name="q"
                aria-label={t('header.searchLabel')}
                placeholder={t('header.search')}
                className="min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none"
              />
            </form>
            {MOBILE_NAV.map((n) => (
              <Link
                key={n.key}
                href={n.href}
                aria-current={isActive(n.href) ? 'page' : undefined}
                className={`flex min-h-[52px] items-center justify-between border-b border-[#F0F1F4] text-[17px] ${isActive(n.href) ? 'font-extrabold text-accent' : 'font-bold'}`}
              >
                {t(`nav.${n.key}`)}
                <ChevronRight size={16} className="text-subtle" />
              </Link>
            ))}
            <Link href="/qabul#ariza" className="btn btn-outline mt-4">
              {t('nav.apply')}
            </Link>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
              <div className="flex gap-1" role="group" aria-label={t('header.language')}>
                {langSwitch('flex min-h-11 min-w-11 items-center justify-center')}
              </div>
              {phone && (
                <a href={telHref(phone)} className="flex min-h-11 items-center font-bold">
                  {phone}
                </a>
              )}
            </div>
            {hemisUrl && (
              <a
                href={hemisUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center text-sm font-semibold text-muted"
              >
                {t('header.cabinet')}
              </a>
            )}
            <div className="flex flex-wrap gap-2 text-sm font-semibold text-muted">
              {A11Y_MODES.map((m) => (
                <button
                  key={m || 'reset'}
                  type="button"
                  onClick={() => setA11y(m)}
                  className="min-h-11 cursor-pointer rounded-full border border-line px-3"
                >
                  {m === 'large'
                    ? t('header.a11yLarge')
                    : m === 'contrast'
                      ? t('header.a11yContrast')
                      : t('header.a11yReset')}
                </button>
              ))}
            </div>
            <SocialLinks socials={socials} size={44} showAll className="mt-2" />
          </nav>
        )}
      </header>
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  const t = useTranslations('header')
  return (
    <Link href="/" className="flex flex-none items-center" aria-label={`SAMBHRAM ${t('brandSub')}`}>
      {/* unoptimized: PNG qayta siqilmaydi, harflar tiniq qoladi */}
      <Image
        src={logo}
        alt=""
        priority
        unoptimized
        className={compact ? 'h-10 w-auto tab:h-11' : 'h-[50px] w-auto'}
      />
    </Link>
  )
}
