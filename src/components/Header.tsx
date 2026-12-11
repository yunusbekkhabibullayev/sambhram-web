'use client'

import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'

import emblem from '@/assets/sambhram-emblem.png'
import logo from '@/assets/sambhram-logo.png'

import { Link, usePathname } from '@/i18n/navigation'
import { localeLabels, locales } from '@/i18n/locales'
import { telHref } from '@/lib/format'

import {
  A11yIcon,
  ApplyIcon,
  CheckIcon,
  ChevronRight,
  CloseIcon,
  ContrastIcon,
  EyeIcon,
  GlobeIcon,
  InfoIcon,
  InstagramIcon,
  MailIcon,
  MenuIcon,
  PhoneIcon,
  PinIcon,
  SearchIcon,
  TabIcon,
  TelegramIcon,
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

/** Telefon va planshetdagi yon menyu: bo'limlar; ba'zilari ichki ro'yxat bilan ochiladi */
const DRAWER_NAV: { key: string; href: string; sub?: 'about' | 'programs' | 'news' }[] = [
  { key: 'about', href: '/universitet', sub: 'about' },
  { key: 'programs', href: '/talim', sub: 'programs' },
  { key: 'science', href: '/ilm-fan' },
  { key: 'international', href: '/xalqaro' },
  { key: 'life', href: '/talabalar-hayoti' },
  { key: 'admissionShort', href: '/qabul' },
  { key: 'openData', href: '/ochiq-malumotlar' },
  { key: 'news', href: '/yangiliklar', sub: 'news' },
  { key: 'contact', href: '/aloqa' },
]

const NEWS_TOPICS = ['universitet', 'ilm-fan', 'sport', 'qabul', 'xalqaro'] as const

/** Telefondagi yuqori panel tugmasi (32px) va ochiladigan oyna */
const TOP_BTN =
  'flex size-8 flex-none cursor-pointer items-center justify-center rounded-lg text-white/90 transition-colors'
const POPUP =
  'absolute top-[46px] z-30 rounded-[14px] bg-white p-2 text-ink shadow-[0_12px_32px_rgba(17,24,39,.18),0_0_0_1px_rgba(17,24,39,.04)] transition-[opacity,scale] duration-150 ease-out starting:scale-95 starting:opacity-0'

/** Tillar o'z nomi bilan */
const LANG_NAMES = { uz: 'O‘zbekcha', en: 'English', ru: 'Русский' } as const

/** Telefondagi pastki menyu: chapda ikki band, o'rtada "Qabul", o'ngda yangiliklar va menyu */
const TABS_LEFT = [
  { key: 'home', href: '/', icon: 'home' },
  { key: 'programs', href: '/talim', icon: 'study' },
] as const

const Divider = () => <span aria-hidden="true" className="h-5 w-px bg-line" />

type Props = {
  phone?: string | null
  email?: string | null
  address?: string | null
  hemisUrl?: string | null
  socials?: Socials
  programs?: { slug: string; title: string; degree?: string | null }[]
}

const A11Y_MODES = ['large', 'contrast', ''] as const

/** Bir nechta rejim birga yoqilishi mumkin: data-a11y="large contrast" */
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

export function Header({ phone, email, address, hemisUrl, socials, programs = [] }: Props) {
  const t = useTranslations()
  const locale = useLocale()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [a11yOpen, setA11yOpen] = useState(false)
  // Telefondagi yuqori panel oynalari: aloqa, til, maxsus imkoniyatlar
  const [pop, setPop] = useState<'info' | 'lang' | 'a11y' | null>(null)
  const [a11y, setA11yList] = useState<string[]>([])
  // Yon menyuda ochiq guruh (null — joriy sahifa guruhi)
  const [openGroup, setOpenGroup] = useState<string | null>(null)

  // Sahifa almashganda menyu va qidiruvni yopamiz (render paytida, effect'siz).
  const [prevPath, setPrevPath] = useState(pathname)
  if (prevPath !== pathname) {
    setPrevPath(pathname)
    setMenuOpen(false)
    setSearchOpen(false)
    setPop(null)
    setOpenGroup(null)
  }

  const togglePop = (p: 'info' | 'lang' | 'a11y') => {
    if (p === 'a11y')
      setA11yList((document.documentElement.dataset.a11y ?? '').split(' ').filter(Boolean))
    setSearchOpen(false)
    setPop((v) => (v === p ? null : p))
  }

  const toggleA11y = (m: string) => {
    const next = !m ? [] : a11y.includes(m) ? a11y.filter((x) => x !== m) : [...a11y, m]
    setA11yList(next)
    setA11y(next.join(' '))
  }

  useEffect(() => {
    if (!pop) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPop(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pop])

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

  const subItems: Record<'about' | 'programs' | 'news', { href: string; label: string }[]> = {
    about: [
      { href: '/universitet', label: t('footer.aboutUs') },
      { href: '/universitet/rahbariyat', label: t('footer.leadership') },
    ],
    programs: programs.map((p) => ({
      href: `/talim/${p.slug}`,
      label: p.degree ? `${p.title} (${p.degree})` : p.title,
    })),
    news: NEWS_TOPICS.map((c) => ({
      href: `/yangiliklar?turkum=${c}`,
      label: t(`news.categories.${c}`),
    })),
  }
  // Menyu ochilganda joriy sahifa guruhi ochiq turadi
  const activeGroup = DRAWER_NAV.find((n) => n.sub && isActive(n.href))?.key ?? ''
  const currentGroup = openGroup ?? activeGroup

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
    // Telefonda logotip qatori yuqorida qotib turadi; 41px yuqori panel esa suriladi
    <div className="bg-white max-lap:sticky max-lap:-top-[41px] max-lap:z-40 max-lap:bg-accent">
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

      {/* 1101–1339px sarlavhasi: logotip, ariza va menyu tugmasi */}
      <header className="hidden border-b border-line2 lap:block nav:hidden">
        <div className="flex min-h-[68px] items-center justify-between gap-3 px-8 py-2.5">
          <Brand compact />
          <div className="flex items-center gap-2">
            <Link href="/qabul#ariza" className="btn btn-accent h-11 px-4 text-[13px]">
              {t('nav.applyShort')}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="compact-menu"
              aria-label={menuOpen ? t('header.menuClose') : t('header.menuOpen')}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line"
            >
              {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Telefon va planshet sarlavhasi (karsu.uz uslubida): yuqori panel 41px va logotip qatori 72px */}
      <div className="relative bg-accent text-white lap:hidden">
        <div className="flex h-[41px] items-center gap-2 border-b border-white/15 px-3 tab:px-8">
          <button
            type="button"
            onClick={() => togglePop('info')}
            aria-expanded={pop === 'info'}
            aria-label={t('header.contactInfo')}
            className={`${TOP_BTN} rounded-full text-[#FBBF24] ${pop === 'info' ? 'bg-white/15' : ''}`}
          >
            <InfoIcon size={22} />
          </button>
          {searchOpen ? (
            <form
              role="search"
              action={searchAction}
              className="flex h-8 min-w-0 flex-1 items-center gap-0.5 rounded-lg border-[1.5px] border-white/70 bg-white/10 pr-0.5 pl-2.5"
            >
              <input
                type="search"
                name="q"
                autoFocus
                aria-label={t('header.searchLabel')}
                placeholder={`${t('header.searchLabel')}...`}
                className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-white/75"
              />
              <button
                type="submit"
                aria-label={t('header.searchButton')}
                className={`${TOP_BTN} size-[26px]`}
              >
                <SearchIcon size={16} />
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={t('header.closeSearch')}
                className={`${TOP_BTN} size-[26px]`}
              >
                <CloseIcon size={15} />
              </button>
            </form>
          ) : (
            <>
              <span className="flex-1" />
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(true)
                  setPop(null)
                }}
                aria-label={t('header.search')}
                className={TOP_BTN}
              >
                <SearchIcon size={19} />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => togglePop('a11y')}
            aria-expanded={pop === 'a11y'}
            aria-label={t('header.a11y')}
            className={`${TOP_BTN} ${pop === 'a11y' ? 'bg-white/15' : ''}`}
          >
            <A11yIcon size={20} />
          </button>
          {!searchOpen && (
            <button
              type="button"
              onClick={() => togglePop('lang')}
              aria-expanded={pop === 'lang'}
              aria-label={t('header.language')}
              className={`flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors ${pop === 'lang' ? 'bg-white/15' : ''}`}
            >
              <GlobeIcon size={17} />
              {LANG_NAMES[locale as keyof typeof LANG_NAMES]}
            </button>
          )}
        </div>

        <header className="flex h-[72px] items-center gap-2 py-2.5 pr-2 pl-3.5 tab:px-8">
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-3.5">
            <span className="flex size-[52px] flex-none items-center justify-center rounded-full bg-white p-1.5 shadow-[0_2px_6px_rgba(0,0,0,.25)]">
              <Image src={emblem} alt="" priority unoptimized className="h-10 w-auto" />
            </span>
            <span className="flex min-w-0 flex-col gap-px uppercase">
              <span className="text-xs leading-[14px] font-semibold tracking-[.3px] text-[#FFC9D1]">
                {t('header.brandCity')}
              </span>
              <span className="text-[15px] leading-[18px] font-extrabold tracking-[-0.15px]">
                {t('header.brandName')}
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(true)
              setPop(null)
            }}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={t('header.menuOpen')}
            className="press flex size-11 flex-none cursor-pointer items-center justify-center"
          >
            <MenuIcon size={26} />
          </button>
        </header>

        {/* Ochiladigan oynalar: tashqariga bosilsa yopiladi */}
        {pop && (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => setPop(null)}
            className="fixed inset-0 z-20 cursor-default"
          />
        )}
        {pop === 'info' && (
          <div className={`${POPUP} left-3 w-[270px] origin-top-left tab:left-8`}>
            {[
              phone && { href: telHref(phone), label: phone, Icon: PhoneIcon },
              email && { href: `mailto:${email}`, label: email, Icon: MailIcon },
              hemisUrl && { href: hemisUrl, label: t('header.cabinet'), Icon: UserIcon, ext: true },
              socials?.telegram && {
                href: socials.telegram,
                label: 'Telegram',
                Icon: TelegramIcon,
                ext: true,
              },
              socials?.instagram && {
                href: socials.instagram,
                label: 'Instagram',
                Icon: InstagramIcon,
                ext: true,
              },
            ]
              .filter((x) => !!x)
              .map(({ href, label, Icon, ext }) => (
                <a
                  key={href}
                  href={href}
                  {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="flex min-h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-medium text-[#1F2937] transition-colors active:bg-soft"
                >
                  <Icon size={18} className="flex-none text-accent" />
                  {label}
                </a>
              ))}
            {address && (
              <Link
                href="/aloqa"
                className="flex min-h-10 items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-[#1F2937] transition-colors active:bg-soft"
              >
                <PinIcon size={18} className="flex-none text-accent" />
                {address}
              </Link>
            )}
          </div>
        )}
        {pop === 'lang' && (
          <div
            role="group"
            aria-label={t('header.language')}
            className={`${POPUP} right-3 w-[220px] origin-top-right tab:right-8`}
          >
            {locales.map((l) => {
              const on = l === locale
              return (
                <Link
                  key={l}
                  href={pathname}
                  locale={l}
                  hrefLang={l}
                  aria-current={on ? 'true' : undefined}
                  onClick={() => setPop(null)}
                  className={`flex h-[42px] items-center gap-3 rounded-[10px] px-2.5 text-sm ${on ? 'bg-[#FDF0F2] font-bold text-[#8F0F22]' : 'font-medium text-[#1F2937]'}`}
                >
                  <LangFlag locale={l} />
                  <span className="flex-1">{LANG_NAMES[l]}</span>
                  {on && <CheckIcon size={18} className="text-accent" />}
                </Link>
              )
            })}
          </div>
        )}
        {pop === 'a11y' && (
          <div
            className={`${POPUP} right-3 flex w-[286px] origin-top-right flex-col gap-1.5 p-4 tab:right-8`}
          >
            <span className="mb-1.5 text-[15px] font-extrabold text-[#8F0F22]">
              {t('header.a11y')}
            </span>
            {(['large', 'contrast'] as const).map((m) => {
              const on = a11y.includes(m)
              return (
                <button
                  key={m}
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => toggleA11y(m)}
                  className="flex min-h-12 w-full cursor-pointer items-center gap-3 border-b border-[#F3F4F6] px-1 text-left"
                >
                  <span className="flex size-[34px] flex-none items-center justify-center rounded-[10px] bg-[#FDF0F2] font-extrabold text-accent">
                    {m === 'large' ? (
                      <span className="text-[13px]">A+</span>
                    ) : (
                      <ContrastIcon size={18} />
                    )}
                  </span>
                  <span className="flex-1 text-sm font-semibold text-[#1F2937]">
                    {m === 'large' ? t('header.a11yLarge') : t('header.a11yContrast')}
                  </span>
                  <span
                    className={`flex h-6 w-10 flex-none rounded-full p-[3px] transition-colors duration-200 ${on ? 'justify-end bg-accent' : 'justify-start bg-[#D1D5DB]'}`}
                  >
                    <span className="size-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.2)]" />
                  </span>
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => toggleA11y('')}
              className="press mt-2 h-[42px] cursor-pointer rounded-[10px] bg-[#F3F4F6] text-sm font-bold text-[#374151]"
            >
              {t('header.a11yReset')}
            </button>
          </div>
        )}
      </div>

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

      {/* Telefon va planshetda: chap tomondan chiqadigan yon menyu (karsu.uz uslubida) */}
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
            className="fixed inset-y-0 left-0 z-50 w-[315px] max-w-[88vw] overflow-y-auto overscroll-contain bg-white px-5 pb-[calc(28px+env(safe-area-inset-bottom))] shadow-[12px_0_32px_rgba(20,4,8,.22)] [scrollbar-width:none] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] lap:hidden starting:-translate-x-full motion-reduce:transition-none"
          >
            <div className="flex h-[76px] items-center gap-2.5 pt-[env(safe-area-inset-top)]">
              <span className="flex size-10 flex-none items-center justify-center rounded-full border border-[#EEF0F3]">
                <Image src={emblem} alt="" unoptimized className="h-[34px] w-auto" />
              </span>
              <Link
                href="/"
                className="flex-1 text-sm leading-tight font-bold text-[#8F0F22] uppercase"
              >
                {t('header.brandName')}
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t('header.menuClose')}
                className="press -mr-2 flex size-10 flex-none cursor-pointer items-center justify-center text-[#374151]"
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <form
              role="search"
              action={searchAction}
              className="flex h-[42px] items-center gap-2 rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB] pr-1.5 pl-3"
            >
              <input
                type="search"
                name="q"
                aria-label={t('header.searchLabel')}
                placeholder={`${t('header.searchLabel')}...`}
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-[#9CA3AF]"
              />
              <button
                type="submit"
                aria-label={t('header.searchButton')}
                className="flex size-8 cursor-pointer items-center justify-center text-[#8F0F22]"
              >
                <SearchIcon size={17} />
              </button>
            </form>

            <ul className="mt-4">
              {DRAWER_NAV.map(({ key, href, sub }) => {
                const items = sub ? subItems[sub] : []
                const expanded = items.length > 0 && currentGroup === key
                const rowCls = `flex min-h-11 w-full items-center justify-between gap-2 border-b border-[#F3F4F6] px-1 py-3 text-left text-sm leading-[1.3] font-semibold uppercase transition-colors ${expanded || isActive(href) ? 'text-accent' : 'text-[#8F0F22]'}`
                const chevron = (
                  <ChevronRight
                    size={14}
                    className={`flex-none text-[#9CA3AF] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${expanded ? 'rotate-90' : ''}`}
                  />
                )
                return (
                  <li key={key}>
                    {items.length ? (
                      <button
                        type="button"
                        onClick={() => setOpenGroup(expanded ? '' : key)}
                        aria-expanded={expanded}
                        className={`${rowCls} cursor-pointer`}
                      >
                        {t(`nav.${key}`)}
                        {chevron}
                      </button>
                    ) : (
                      <Link
                        href={href}
                        aria-current={isActive(href) ? 'page' : undefined}
                        className={rowCls}
                      >
                        {t(`nav.${key}`)}
                        {chevron}
                      </Link>
                    )}
                    {expanded && (
                      <ul className="mt-1 mb-1.5 rounded-md bg-[#F9FAFB] py-[5px] pl-3">
                        {items.map((it) => (
                          <li key={it.href}>
                            <Link
                              href={it.href}
                              className={`block py-2 pr-2.5 text-xs leading-4 ${pathname === it.href ? 'font-semibold text-accent' : 'text-[#4B5563]'}`}
                            >
                              {it.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>

            {phone && (
              <div className="mt-5 flex flex-col gap-1 border-t border-[#F3F4F6] pt-4">
                <span className="text-[13px] font-semibold text-[#6B7280]">
                  {t('contact.departments.admission')}:
                </span>
                <a
                  href={telHref(phone)}
                  className="text-[13px] leading-5 font-semibold tracking-[.02em] text-accent"
                >
                  {phone}
                </a>
              </div>
            )}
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

/** Til bayrog'i (24×16) */
function LangFlag({ locale }: { locale: string }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="16"
      viewBox="0 0 24 16"
      className="flex-none rounded-[3px] shadow-[0_0_0_1px_rgba(17,24,39,.1)]"
    >
      {locale === 'uz' && (
        <>
          <rect width="24" height="16" fill="#1EB53A" />
          <rect width="24" height="10.67" fill="#fff" />
          <rect width="24" height="5.33" fill="#0099B5" />
          <path d="M0 5.33h24M0 10.67h24" stroke="#CE1126" strokeWidth=".8" />
        </>
      )}
      {locale === 'en' && (
        <>
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0l24 16M24 0L0 16" stroke="#fff" strokeWidth="3" />
          <path d="M0 0l24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1" />
          <path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth="5" />
          <path d="M12 0v16M0 8h24" stroke="#C8102E" strokeWidth="3" />
        </>
      )}
      {locale === 'ru' && (
        <>
          <rect width="24" height="16" fill="#D52B1E" />
          <rect width="24" height="10.67" fill="#0039A6" />
          <rect width="24" height="5.33" fill="#fff" />
        </>
      )}
    </svg>
  )
}
