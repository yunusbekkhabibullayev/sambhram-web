'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'

import { Link, usePathname } from '@/i18n/navigation'
import { localeLabels, locales } from '@/i18n/locales'
import { telHref } from '@/lib/format'

import { CloseIcon, EyeIcon, MenuIcon, SearchIcon, UserIcon, ChevronRight } from './icons'
import { SocialLinks, type Socials } from './SocialLinks'

export const NAV = [
  { key: 'about', href: '/universitet' },
  { key: 'programs', href: '/talim' },
  { key: 'science', href: '/ilm-fan' },
  { key: 'international', href: '/xalqaro' },
  { key: 'life', href: '/talabalar-hayoti' },
  { key: 'openData', href: '/ochiq-malumotlar' },
  { key: 'news', href: '/yangiliklar' },
] as const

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
      <div className="hidden border-b border-line2 text-[13px] font-medium nav:block">
        <div className="wrap flex min-h-11 max-w-[1376px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-expanded={searchOpen}
              className="flex min-h-11 cursor-pointer items-center gap-1.5"
            >
              <SearchIcon size={16} />
              {t('header.search')}
            </button>
            <div className="flex gap-3" role="group" aria-label={t('header.language')}>
              {langSwitch('')}
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setA11yOpen((v) => !v)}
                aria-expanded={a11yOpen}
                className="flex min-h-11 cursor-pointer items-center gap-1.5"
              >
                <EyeIcon size={16} />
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
                      {m === 'large' ? t('header.a11yLarge') : m === 'contrast' ? t('header.a11yContrast') : t('header.a11yReset')}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {hemisUrl && (
              <a href={hemisUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5">
                <UserIcon size={16} />
                {t('header.cabinet')}
              </a>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/aloqa" className="font-semibold">
              {t('nav.contact')}
            </Link>
            {phone && (
              <a href={telHref(phone)} className="font-bold">
                {phone}
              </a>
            )}
            <SocialLinks socials={socials} size={32} />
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
      <header className="hidden border-b border-line2 nav:block">
        <div className="wrap flex min-h-[84px] max-w-[1376px] items-center justify-between gap-4 py-3">
          <Brand />
          <nav aria-label={t('header.mainMenu')} className="flex gap-x-[18px] text-sm font-semibold whitespace-nowrap">
            {NAV.map((n) => (
              <Link
                key={n.key}
                href={n.href}
                aria-current={isActive(n.href) ? 'page' : undefined}
                className={`border-b-2 py-1.5 ${isActive(n.href) ? 'border-accent text-accent' : 'border-transparent'}`}
              >
                {t(`nav.${n.key}`)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/qabul" className="btn btn-outline h-12 px-[22px] text-[15px]">
              {t('nav.admission')}
            </Link>
            <Link href="/qabul#ariza" className="btn btn-accent h-12 px-[22px] text-[15px]">
              {t('nav.apply')}
            </Link>
          </div>
        </div>
      </header>

      {/* Mobil va planshet sarlavhasi */}
      <header className="border-b border-line2 nav:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 tab:px-8">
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
          <nav id="mobile-menu" aria-label={t('header.mobileMenu')} className="flex flex-col gap-1 border-t border-line2 px-4 pt-2 pb-6 tab:px-8">
            <form role="search" action={searchAction} className="my-2 flex h-12 items-center gap-2.5 rounded-full bg-soft px-[18px]">
              <SearchIcon className="text-subtle" />
              <input
                type="search"
                name="q"
                aria-label={t('header.searchLabel')}
                placeholder={t('header.search')}
                className="min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none"
              />
            </form>
            {NAV.map((n) => (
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
            <Link href="/qabul" className="btn btn-outline mt-4">
              {t('nav.admission')}
            </Link>
            <Link href="/aloqa" className="btn btn-line mt-2">
              {t('nav.contact')}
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
              <a href={hemisUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center text-sm font-semibold text-muted">
                {t('header.cabinet')}
              </a>
            )}
            <div className="flex flex-wrap gap-2 text-sm font-semibold text-muted">
              {A11Y_MODES.map((m) => (
                <button key={m || 'reset'} type="button" onClick={() => setA11y(m)} className="min-h-11 cursor-pointer rounded-full border border-line px-3">
                  {m === 'large' ? t('header.a11yLarge') : m === 'contrast' ? t('header.a11yContrast') : t('header.a11yReset')}
                </button>
              ))}
            </div>
            <SocialLinks socials={socials} size={44} className="mt-2" />
          </nav>
        )}
      </header>
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  const t = useTranslations('header')
  return (
    <Link href="/" className="flex items-center gap-2.5 tab:gap-3">
      <span
        className={`flex items-center justify-center bg-accent font-extrabold text-white ${compact ? 'size-11 rounded-xl text-[19px]' : 'size-[52px] rounded-[14px] text-[22px]'}`}
        aria-hidden="true"
      >
        S
      </span>
      <span className="leading-[1.15]">
        <span className={`block font-extrabold tracking-[.02em] ${compact ? 'text-[15px]' : 'text-[17px]'}`}>SAMBHRAM</span>
        <span className={`block font-semibold text-muted ${compact ? 'text-xs' : 'text-xs'}`}>{t('brandSub')}</span>
      </span>
    </Link>
  )
}
