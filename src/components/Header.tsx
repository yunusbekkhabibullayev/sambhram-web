'use client'

import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'

import logo from '@/assets/sambhram-logo.png'

import { Link, usePathname } from '@/i18n/navigation'
import { localeLabels, locales } from '@/i18n/locales'
import { telHref } from '@/lib/format'

import {
  ApplyIcon,
  BookIcon,
  BuildingIcon,
  ChevronRight,
  ClipboardIcon,
  CloseIcon,
  DocIcon,
  EyeIcon,
  FlaskIcon,
  GlobeIcon,
  MenuIcon,
  NewsIcon,
  PeopleIcon,
  PhoneIcon,
  PinIcon,
  SearchIcon,
  TabIcon,
  UserIcon,
} from './icons'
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

/** 1101–1339px dagi ochiladigan menyu: barcha bo'limlar. */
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

/** Belgi rangi: och fon va rangli chiziq */
const TONES = {
  red: 'bg-[#fbeaed] text-accent',
  ink: 'bg-[#f0f0f3] text-ink',
  blue: 'bg-[#e8f0fb] text-[#1f5fbf]',
  teal: 'bg-[#e3f4f1] text-[#0e7c6b]',
  amber: 'bg-[#fcf0e4] text-[#a8520c]',
} as const

/** Telefon va planshetdagi yon menyu: bo'limlar guruhlarda */
const DRAWER_GROUPS = [
  {
    title: 'footer.applicants',
    items: [
      { key: 'programs', href: '/talim', Icon: BookIcon, tone: 'red' },
      { key: 'admission', href: '/qabul', Icon: ClipboardIcon, tone: 'red' },
      { key: 'openData', href: '/ochiq-malumotlar', Icon: DocIcon, tone: 'red' },
    ],
  },
  {
    title: 'footer.university',
    items: [
      { key: 'about', href: '/universitet', Icon: BuildingIcon, tone: 'ink' },
      { key: 'science', href: '/ilm-fan', Icon: FlaskIcon, tone: 'blue' },
      { key: 'international', href: '/xalqaro', Icon: GlobeIcon, tone: 'teal' },
      { key: 'life', href: '/talabalar-hayoti', Icon: PeopleIcon, tone: 'amber' },
    ],
  },
  {
    title: 'header.groupInfo',
    items: [
      { key: 'news', href: '/yangiliklar', Icon: NewsIcon, tone: 'ink' },
      { key: 'contact', href: '/aloqa', Icon: PinIcon, tone: 'ink' },
    ],
  },
] as const

/** Tillar o'z nomi bilan */
const LANG_NAMES = { uz: 'O‘zbekcha', en: 'English', ru: 'Русский' } as const

/** Telefondagi pastki menyu: chapda ikki band, o'rtada "Qabul", o'ngda yangiliklar va menyu */
const TABS_LEFT = [
  { key: 'home', href: '/', icon: 'home' },
  { key: 'programs', href: '/talim', icon: 'study' },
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
  const [langOpen, setLangOpen] = useState(false)

  // Sahifa almashganda menyu va qidiruvni yopamiz (render paytida, effect'siz).
  const [prevPath, setPrevPath] = useState(pathname)
  if (prevPath !== pathname) {
    setPrevPath(pathname)
    setMenuOpen(false)
    setSearchOpen(false)
    setLangOpen(false)
  }

  // Telefon va planshetda menyu chapdan chiqadigan yon panel: ochiqligida sahifa aylanmaydi, Esc yopadi
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    const prev = document.body.style.overflow
    if (window.matchMedia('(max-width: 1100px)').matches) document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')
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
    // Telefonda sarlavha yuqorida qotib turadi (ilovadagidek)
    <div className="bg-white max-lap:sticky max-lap:top-0 max-lap:z-40 max-lap:bg-transparent">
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
      {/* Telefon va planshetda: logotip, til va qidiruv; menyu pastki paneldan ochiladi */}
      <header className="border-b border-line2 nav:hidden max-lap:bg-white/90 max-lap:backdrop-blur-md">
        <div className="flex min-h-[68px] items-center justify-between gap-3 px-4 py-2.5 tab:px-8">
          <Brand compact />
          <div className="flex items-center gap-2">
            <Link
              href="/qabul#ariza"
              className="btn btn-accent h-11 px-4 text-[13px] max-lap:hidden"
            >
              {t('nav.applyShort')}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="compact-menu"
              aria-label={menuOpen ? t('header.menuClose') : t('header.menuOpen')}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line max-lap:hidden"
            >
              {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
            <div className="relative lap:hidden">
              <button
                type="button"
                onClick={() => {
                  setLangOpen((v) => !v)
                  setSearchOpen(false)
                }}
                aria-expanded={langOpen}
                aria-label={t('header.language')}
                className="press flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full bg-soft px-3.5 text-[13px] font-bold uppercase"
              >
                {locale}
              </button>
              {langOpen && (
                <div
                  role="group"
                  aria-label={t('header.language')}
                  className="absolute top-full right-0 z-10 mt-2 flex w-40 flex-col rounded-2xl border border-line bg-white p-1.5 shadow-lg"
                >
                  {langSwitch('flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold')}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v)
                setLangOpen(false)
              }}
              aria-expanded={searchOpen}
              aria-label={searchOpen ? t('header.closeSearch') : t('header.search')}
              className="press flex size-11 cursor-pointer items-center justify-center rounded-full bg-soft lap:hidden"
            >
              {searchOpen ? <CloseIcon size={20} /> : <SearchIcon size={20} />}
            </button>
          </div>
        </div>
        {searchOpen && (
          <form role="search" action={searchAction} className="flex gap-2 px-4 pb-3 lap:hidden">
            <input
              type="search"
              name="q"
              autoFocus
              aria-label={t('header.searchLabel')}
              placeholder={t('header.searchPlaceholder')}
              className="h-12 min-w-0 flex-1 rounded-full bg-soft px-[18px] text-base font-medium outline-none"
            />
            <button type="submit" className="press btn btn-accent h-12 px-5 text-sm">
              {t('header.searchButton')}
            </button>
          </form>
        )}
      </header>

      {/* 1101–1339px: menyu sarlavha ostida ochiladi */}
      {menuOpen && (
        <nav
          id="compact-menu"
          aria-label={t('header.mobileMenu')}
          className="hidden flex-col gap-1 border-y border-line2 px-8 pt-2 pb-6 lap:flex nav:hidden"
        >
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
        </nav>
      )}

      {/* Telefon va planshetda: chap tomondan chiqadigan yon menyu */}
      {menuOpen && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-50 cursor-default bg-black/50 transition-opacity duration-300 lap:hidden starting:opacity-0"
          />
          <nav
            id="mobile-menu"
            aria-label={t('header.mobileMenu')}
            className="fixed inset-y-0 left-0 z-50 flex w-[min(336px,88vw)] flex-col overflow-hidden rounded-r-[28px] bg-[#f4f4f6] shadow-[12px_0_40px_rgba(0,0,0,.18)] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] tab:w-[380px] lap:hidden starting:-translate-x-full motion-reduce:transition-none"
          >
            {/* Sarlavha: logotip va yopish */}
            <div className="flex flex-none items-center justify-between gap-3 pt-[calc(16px+env(safe-area-inset-top))] pr-3 pb-3 pl-4">
              <Brand compact />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t('header.menuClose')}
                className="press flex size-11 flex-none cursor-pointer items-center justify-center rounded-full bg-white"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            {/* Suriladigan qism */}
            <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto overscroll-contain px-4 pt-1 pb-5 [&>*]:flex-none">
              <form
                role="search"
                action={searchAction}
                className="flex h-12 items-center gap-2.5 rounded-2xl bg-white px-4"
              >
                <SearchIcon className="text-subtle" />
                <input
                  type="search"
                  name="q"
                  aria-label={t('header.searchLabel')}
                  placeholder={t('header.searchLabel')}
                  className="min-w-0 flex-1 bg-transparent text-base font-medium outline-none"
                />
              </form>

              {DRAWER_GROUPS.map((g) => (
                <div key={g.title} className="flex flex-col gap-2">
                  <span className="px-1.5 text-xs font-extrabold tracking-[.08em] text-muted uppercase">
                    {t(g.title)}
                  </span>
                  <div className="overflow-hidden rounded-[20px] bg-white">
                    {g.items.map(({ key, href, Icon, tone }, i) => {
                      const active = isActive(href)
                      return (
                        <Link
                          key={key}
                          href={href}
                          aria-current={active ? 'page' : undefined}
                          className={`flex min-h-[54px] items-center gap-3 pr-3 pl-2.5 transition-colors active:bg-soft ${i ? 'border-t border-[#eeeef1]' : ''} ${active ? 'bg-[#fbeaed] text-accent' : ''}`}
                        >
                          <span
                            className={`flex size-9 flex-none items-center justify-center rounded-[11px] ${TONES[tone]}`}
                          >
                            <Icon size={20} />
                          </span>
                          <span className="flex-1 text-base font-bold">{t(`nav.${key}`)}</span>
                          <ChevronRight size={18} className="text-[#a0a0a8]" />
                        </Link>
                      )
                    })}
                  </div>
                </div>
              ))}

              {/* Aloqa, kabinet va maxsus imkoniyatlar */}
              <div className="overflow-hidden rounded-[20px] bg-white">
                {phone && (
                  <a
                    href={telHref(phone)}
                    className="flex min-h-[54px] items-center gap-3 pr-3 pl-2.5 transition-colors active:bg-soft"
                  >
                    <span
                      className={`flex size-9 flex-none items-center justify-center rounded-[11px] ${TONES.red}`}
                    >
                      <PhoneIcon size={18} />
                    </span>
                    <span className="flex-1 text-base font-bold">{phone}</span>
                  </a>
                )}
                {hemisUrl && (
                  <a
                    href={hemisUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[54px] items-center gap-3 pr-3 pl-2.5 transition-colors active:bg-soft border-t border-[#eeeef1]"
                  >
                    <span
                      className={`flex size-9 flex-none items-center justify-center rounded-[11px] ${TONES.ink}`}
                    >
                      <UserIcon size={20} />
                    </span>
                    <span className="flex-1 text-base font-bold">{t('header.cabinet')}</span>
                    <ChevronRight size={18} className="text-[#a0a0a8]" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setA11yOpen((v) => !v)}
                  aria-expanded={a11yOpen}
                  className="flex min-h-[54px] items-center gap-3 pr-3 pl-2.5 transition-colors active:bg-soft w-full cursor-pointer border-t border-[#eeeef1] text-left"
                >
                  <span
                    className={`flex size-9 flex-none items-center justify-center rounded-[11px] ${TONES.ink}`}
                  >
                    <EyeIcon size={20} />
                  </span>
                  <span className="flex-1 text-base font-bold">{t('header.a11y')}</span>
                  <ChevronRight
                    size={18}
                    className={`text-[#a0a0a8] transition-transform duration-200 ${a11yOpen ? 'rotate-90' : ''}`}
                  />
                </button>
                {a11yOpen && (
                  <div className="flex flex-wrap gap-2 px-3 pb-3">
                    {A11Y_MODES.map((m) => (
                      <button
                        key={m || 'reset'}
                        type="button"
                        onClick={() => setA11y(m)}
                        className="min-h-11 cursor-pointer rounded-full bg-soft px-3.5 text-sm font-semibold"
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

              <SocialLinks socials={socials} size={44} showAll />
            </div>

            {/* Pastda qotib turadi: til va hujjat topshirish */}
            <div className="flex flex-none flex-col gap-2.5 border-t border-[#e6e6ea] px-4 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))]">
              <div
                role="group"
                aria-label={t('header.language')}
                className="grid grid-cols-3 rounded-2xl bg-[#e8e8ec] p-1"
              >
                {locales.map((l) => (
                  <Link
                    key={l}
                    href={pathname}
                    locale={l}
                    hrefLang={l}
                    aria-current={l === locale ? 'true' : undefined}
                    className={`flex h-11 items-center justify-center rounded-xl text-sm font-bold ${l === locale ? 'bg-white shadow-[0_1px_3px_rgba(0,0,0,.1)]' : ''}`}
                  >
                    {LANG_NAMES[l]}
                  </Link>
                ))}
              </div>
              <Link
                href="/qabul#ariza"
                className="press flex h-[54px] items-center justify-center gap-2.5 rounded-2xl bg-accent text-[17px] font-extrabold text-white"
              >
                {t('nav.apply')}
                <ChevronRight size={20} />
              </Link>
            </div>
          </nav>
        </>
      )}

      {/* Telefon va planshetda pastki menyu: o'rtada ko'tarilgan qizil "Qabul" tugmasi */}
      <nav
        aria-label={t('header.mainMenu')}
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-end rounded-t-3xl bg-white px-1.5 pt-1.5 pb-[calc(8px+env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(20,20,22,.08)] lap:hidden"
      >
        {TABS_LEFT.map(({ key, href, icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={key}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`press flex min-h-14 flex-col items-center justify-end gap-[5px] text-xs transition-colors ${active ? 'font-extrabold text-accent' : 'font-semibold text-subtle'}`}
            >
              <TabIcon name={icon} active={active} />
              {key === 'home' ? t('common.home') : t(`nav.${key}`)}
            </Link>
          )
        })}
        <Link
          href="/qabul"
          aria-current={isActive('/qabul') ? 'page' : undefined}
          className="press -mt-[34px] flex flex-col items-center gap-[5px] text-xs font-extrabold text-accent"
        >
          <span className="flex size-16 items-center justify-center rounded-full border-[5px] border-white bg-accent text-white shadow-[0_8px_18px_rgba(179,19,43,.35)]">
            <ApplyIcon size={26} />
          </span>
          {t('nav.admissionShort')}
        </Link>
        <Link
          href="/yangiliklar"
          aria-current={isActive('/yangiliklar') ? 'page' : undefined}
          className={`press flex min-h-14 flex-col items-center justify-end gap-[5px] text-xs transition-colors ${isActive('/yangiliklar') ? 'font-extrabold text-accent' : 'font-semibold text-subtle'}`}
        >
          <TabIcon name="news" active={isActive('/yangiliklar')} />
          {t('nav.news')}
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className={`press flex min-h-14 flex-col items-center justify-end gap-[5px] text-xs transition-colors cursor-pointer ${menuOpen ? 'font-extrabold text-accent' : 'font-semibold text-subtle'}`}
        >
          <TabIcon name="menu" active={menuOpen} />
          {t('header.menuTab')}
        </button>
      </nav>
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
