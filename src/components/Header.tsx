'use client'

import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

import roundLogo from '@/assets/sambhram-round.webp'

import { Link, usePathname } from '@/i18n/navigation'
import { localeLabels, locales } from '@/i18n/locales'
import { startNewAlphabet } from '@/lib/alphabet'
import { telHref } from '@/lib/format'

import {
  A11yIcon,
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
  TelegramIcon,
  UserIcon,
} from './icons'
import type { Socials } from './SocialLinks'

/** Desktop asosiy menyu (misoldagi tartib: Qabul yangiliklardan oldin). "Ochiq ma'lumotlar" yuqori panelda turadi. */
const NAV = [
  { key: 'about', href: '/universitet' },
  { key: 'programs', href: '/talim' },
  { key: 'admissionShort', href: '/qabul' },
  { key: 'life', href: '/talabalar-hayoti' },
  { key: 'international', href: '/xalqaro' },
  { key: 'staff', href: '/universitet/xodimlar' },
  { key: 'news', href: '/yangiliklar' },
  { key: 'contact', href: '/aloqa' },
] as const

/** 1101–1339px dagi ochiladigan menyu: barcha bo'limlar. */
const MOBILE_NAV = [
  { key: 'about', href: '/universitet' },
  { key: 'programs', href: '/talim' },
  { key: 'admissionShort', href: '/qabul' },
  { key: 'life', href: '/talabalar-hayoti' },
  { key: 'international', href: '/xalqaro' },
  { key: 'staff', href: '/universitet/xodimlar' },
  { key: 'openData', href: '/ochiq-malumotlar' },
  { key: 'news', href: '/yangiliklar' },
  { key: 'contact', href: '/aloqa' },
] as const

/** Telefondagi yuqori panel tugmasi (32px belgi, bosiladigan maydon ::before bilan 44px) va ochiladigan oyna */
const TOP_BTN =
  "relative flex size-8 flex-none cursor-pointer items-center justify-center rounded-lg text-white/90 transition-colors before:absolute before:-inset-1.5 before:content-['']"
const POPUP =
  'absolute top-[46px] z-30 rounded-[10px] bg-paper p-2 text-ink shadow-[0_12px_32px_rgba(17,24,39,.18),0_0_0_1px_rgba(17,24,39,.04)] transition-[opacity,scale] duration-150 ease-out starting:scale-95 starting:opacity-0'

/** Tillar o'z nomi bilan */
const LANG_NAMES = { uz: 'O‘zbekcha', en: 'English', ru: 'Русский' } as const

const Divider = () => <span aria-hidden="true" className="h-5 w-px bg-line" />

type Props = {
  phone?: string | null
  email?: string | null
  address?: string | null
  hemisUrl?: string | null
  socials?: Socials
}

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

export function Header({ phone, email, address, hemisUrl, socials }: Props) {
  const t = useTranslations()
  // Universitet nomi ikki qatorda: birinchi so'z va qolgani
  const [brandFirst, ...brandRestWords] = t('header.brandName').split(' ')
  const brandRest = brandRestWords.join(' ')
  const locale = useLocale()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [a11yOpen, setA11yOpen] = useState(false)
  // Telefondagi yuqori panel oynalari: aloqa, til, maxsus imkoniyatlar
  const [pop, setPop] = useState<'info' | 'lang' | 'a11y' | null>(null)
  const [a11y, setA11yList] = useState<string[]>([])
  // O'zbekcha sahifa doim yangi lotin alifbosida (oʻ→ö, gʻ→ğ, sh→ş, ch→ç).
  // Til almashganda asl matn qaytadi
  useEffect(() => {
    if (locale !== 'uz') return
    document.documentElement.dataset.alpha = 'new'
    const stop = startNewAlphabet()
    return () => {
      stop()
      delete document.documentElement.dataset.alpha
    }
  }, [locale])

  // Sahifa almashganda menyu va qidiruvni yopamiz (render paytida, effect'siz).
  const [prevPath, setPrevPath] = useState(pathname)
  if (prevPath !== pathname) {
    setPrevPath(pathname)
    setMenuOpen(false)
    setSearchOpen(false)
    setPop(null)
  }

  // Oyna ochilganda joriy holat o'qiladi (qorong'i rejim va maxsus imkoniyatlar)
  const readA11y = () => {
    setA11yList((document.documentElement.dataset.a11y ?? '').split(' ').filter(Boolean))
  }

  const togglePop = (p: 'info' | 'lang' | 'a11y') => {
    if (p === 'a11y') readA11y()
    setSearchOpen(false)
    setPop((v) => (v === p ? null : p))
  }

  const toggleA11y = (m: string) => {
    const next = !m ? [] : a11y.includes(m) ? a11y.filter((x) => x !== m) : [...a11y, m]
    setA11yList(next)
    // Sahifa birdan sakrab o'zgarmasin: brauzer qo'llasa eski va yangi ko'rinish yumshoq almashadi
    const apply = () => setA11y(next.join(' '))
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    if (doc.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      doc.startViewTransition(apply)
    } else apply()
  }

  // Maxsus imkoniyatlar: katta shrift, kontrast — bir xil tugmali qatorlar
  // (telefon yuqori paneli va kompyuter menyusida bir xil)
  const a11yRows = (
    <>
      {(['large', 'contrast', 'default'] as const).map((m, n) => {
        // "Odatiy ko'rinish" hech qaysi rejim yoqilmaganda yoniq; bosilsa hammasi o'chadi
        const on = m === 'default' ? a11y.length === 0 : a11y.includes(m)
        return (
          <button
            key={m}
            type="button"
            role="switch"
            aria-checked={on}
            // Odatiy ko'rinish allaqachon yoniq bo'lsa, uni o'chirib bo'lmaydi — ekran o'quvchiga ham aytiladi
            aria-disabled={(m === 'default' && on) || undefined}
            onClick={() => (m === 'default' ? !on && toggleA11y('') : toggleA11y(m))}
            className={`flex min-h-12 w-full items-center ${m === 'default' && on ? 'cursor-default' : 'cursor-pointer'} gap-3 px-1 text-left ${n < 2 ? 'border-b border-line2' : ''}`}
          >
            <span className="flex size-[34px] flex-none items-center justify-center rounded-[10px] bg-tint font-bold text-accent">
              {m === 'large' ? (
                <span className="text-grad text-[13px]">A+</span>
              ) : m === 'contrast' ? (
                <ContrastIcon size={18} />
              ) : (
                <EyeIcon size={18} />
              )}
            </span>
            <span className="flex-1 text-sm font-semibold text-ink">
              {m === 'large'
                ? t('header.a11yLarge')
                : m === 'contrast'
                  ? t('header.a11yContrast')
                  : t('header.a11yReset')}
            </span>
            {/* O'lchamlar px da: brauzer shrifti kichik bo'lsa ham doiracha izdan chiqmaydi.
              Doiracha suriladi, qizil fon asta paydo bo'ladi */}
            <span className="relative h-[24px] w-[40px] flex-none overflow-hidden rounded-full bg-subtle/45">
              <span
                className={`absolute inset-0 bg-grad transition-opacity duration-200 ease-out ${on ? 'opacity-100' : 'opacity-0'}`}
              />
              <span
                className={`absolute top-[3px] left-[3px] size-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.25)] transition-transform duration-200 ease-out ${on ? 'translate-x-[16px]' : 'translate-x-0'}`}
              />
            </span>
          </button>
        )
      })}
    </>
  )

  // Qidiruv: Esc yopadi va fokus qidiruv tugmasiga qaytadi (telefonda tugma qayta chiziladi)
  // Maxsus imkoniyatlar oynasi: tashqariga bosilsa yoki Esc bosilsa yopiladi (Esc'da fokus tugmaga qaytadi)
  const a11yBox = useRef<HTMLDivElement>(null)
  const a11yBtn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!a11yOpen) return
    const onDown = (e: PointerEvent) => {
      if (!a11yBox.current?.contains(e.target as Node)) setA11yOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setA11yOpen(false)
      a11yBtn.current?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [a11yOpen])
  const searchBtnDesk = useRef<HTMLButtonElement>(null)
  const searchBtnMob = useRef<HTMLButtonElement>(null)
  const refocusSearch = useRef(false)
  useEffect(() => {
    if (!searchOpen) {
      if (refocusSearch.current) {
        refocusSearch.current = false
        ;[searchBtnMob.current, searchBtnDesk.current].find((b) => b?.offsetParent)?.focus()
      }
      return
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      refocusSearch.current = true
      setSearchOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [searchOpen])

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

  const matches = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')
  // Ichki bo'lim o'z menyu bandiga ega bo'lsa (/universitet/xodimlar), faqat o'sha band faol
  const isActive = (href: string) =>
    matches(href) &&
    !MOBILE_NAV.some(
      (n) => n.href.length > href.length && n.href.startsWith(href + '/') && matches(n.href),
    )
  const searchAction = `/${locale}/qidiruv`

  const langSwitch = (cls: string) =>
    locales.map((l) => (
      <Link
        key={l}
        href={pathname}
        locale={l}
        hrefLang={l}
        aria-current={l === locale ? 'true' : undefined}
        className={`${cls} ${l === locale ? 'font-bold' : ''}`}
      >
        {/* Gradient rang faqat yozuvda: tugma foni va ramkasi saqlanadi */}
        <span className={l === locale ? 'text-grad' : ''}>{localeLabels[l]}</span>
      </Link>
    ))

  return (
    // Telefonda logotip qatori yuqorida qotib turadi; 41px yuqori panel esa suriladi
    <div className="bg-paper max-lap:sticky max-lap:-top-[41px] max-lap:z-40 max-lap:bg-grad">
      {/* Yuqori panel — desktop */}
      {/* Chiziq kontent kengligida (hero bilan bir xil), padding'ga chiqmaydi */}
      <div className="wrap hidden nav:block">
        {/* 52px: 32px ijtimoiy tugmalar tepadan va pastki chiziqdan 10px uzoqda (yopishib qolmaydi) */}
        <div className="flex min-h-[52px] items-center justify-between gap-4 border-b border-line2 text-[13px] font-medium">
          <div className="flex items-center gap-5">
            <button
              ref={searchBtnDesk}
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-expanded={searchOpen}
              className="flex h-11 cursor-pointer items-center gap-2 transition-colors hover:text-grad"
            >
              <SearchIcon size={16} />
              {t('header.search')}
            </button>
            <Divider />
            <div className="flex gap-4" role="group" aria-label={t('header.language')}>
              {langSwitch('transition-colors hover:text-grad')}
            </div>
            <Divider />
            <Link
              href="/ochiq-malumotlar"
              aria-current={isActive('/ochiq-malumotlar') ? 'page' : undefined}
              className={`transition-colors hover:text-grad ${isActive('/ochiq-malumotlar') ? 'text-grad' : ''}`}
            >
              {t('nav.openData')}
            </Link>
            <div ref={a11yBox} className="relative">
              <button
                ref={a11yBtn}
                type="button"
                onClick={() => {
                  readA11y()
                  setA11yOpen((v) => !v)
                }}
                aria-expanded={a11yOpen}
                aria-controls="a11y-panel"
                className="flex h-11 cursor-pointer items-center gap-2 transition-colors hover:text-grad"
              >
                <EyeIcon size={16} />
                {t('header.a11y')}
              </button>
              {a11yOpen && (
                <div
                  id="a11y-panel"
                  className="absolute top-full left-0 z-30 mt-1 flex w-[286px] flex-col gap-1.5 rounded-[10px] border border-line bg-paper p-4 shadow-lg"
                >
                  {a11yRows}
                </div>
              )}
            </div>
            {hemisUrl && (
              <a
                href={hemisUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 transition-colors hover:text-grad"
              >
                <UserIcon size={16} />
                {t('header.cabinet')}
              </a>
            )}
          </div>
          <div className="flex items-center gap-5">
            {phone && (
              <a
                href={telHref(phone)}
                className="text-[15px] font-bold whitespace-nowrap tabular-nums transition-colors hover:text-grad"
              >
                {phone}
              </a>
            )}
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="hidden border-b border-line2 bg-soft nav:block">
          <form role="search" action={searchAction} className="wrap flex items-center gap-3 py-3">
            <input
              type="search"
              name="q"
              autoFocus
              aria-label={t('header.searchLabel')}
              placeholder={t('header.searchPlaceholder')}
              className="input h-12 min-w-0 flex-1 rounded-xl px-5 text-base outline-none focus:border-accent"
            />
            <button
              type="submit"
              className="sweep press h-12 flex-none cursor-pointer rounded-xl bg-grad px-6 text-[15px] font-bold text-white transition-colors duration-150 ease-out hover:bg-grad-dark"
            >
              {t('header.searchButton')}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label={t('header.closeSearch')}
              className="press flex size-12 flex-none cursor-pointer items-center justify-center rounded-xl border border-line bg-paper transition-colors duration-150 ease-out hover:border-ink/30"
            >
              <CloseIcon />
            </button>
          </form>
        </div>
      )}

      {/* Asosiy sarlavha — desktop */}
      <header className="hidden nav:block">
        <div className="wrap flex h-[72px] items-center justify-between gap-5">
          <Brand />
          <nav
            aria-label={t('header.mainMenu')}
            // Yarim qalin (600), bandlar orasida teng qat'iy oraliq, menyu logotip va tugma o'rtasida.
            // Yorliqlar uzunligiga qarab: en 15px/20px, uz 14.5px/16px ("Professor-o‘qituvchilar"), ru 13px/10px
            className={`flex min-w-0 flex-1 items-center justify-center font-semibold whitespace-nowrap text-ink ${locale === 'ru' ? 'gap-x-2.5 text-[13px]' : locale === 'en' ? 'gap-x-5 text-[15px]' : 'gap-x-4 text-[14.5px]'}`}
          >
            {NAV.map((n) => (
              <Link
                key={n.key}
                href={n.href}
                aria-current={isActive(n.href) ? 'page' : undefined}
                className={`nav-line flex min-h-11 items-center transition-colors hover:text-grad ${isActive(n.href) ? 'text-grad' : ''}`}
              >
                {t(`nav.${n.key}`)}
              </Link>
            ))}
          </nav>
          <Link
            href="/qabul#ariza"
            // Sahifadagi asosiy harakat — to'liq qizil
            className={`sweep press inline-flex h-12 flex-none items-center justify-center rounded-xl bg-grad font-bold whitespace-nowrap text-white shadow-[0_6px_16px_-8px_rgba(179,19,43,.6)] transition-colors duration-150 ease-out hover:bg-grad-dark ${locale === 'ru' ? 'px-3.5 text-[13px]' : 'px-5 text-[15px]'}`}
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
      <div className="relative bg-grad text-white lap:hidden">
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
                ref={searchBtnMob}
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
              className={`relative flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-[13px] font-semibold transition-colors before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] ${pop === 'lang' ? 'bg-white/15' : ''}`}
            >
              <GlobeIcon size={17} />
              {LANG_NAMES[locale as keyof typeof LANG_NAMES]}
            </button>
          )}
        </div>

        <header className="flex h-[72px] items-center gap-2 py-2.5 pr-2 pl-3.5 tab:px-8">
          {/* Dumaloq logotip oq doirada, yonida "JIZZAX" va ikki qatorda universitet nomi */}
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-3">
            <span className="size-[54px] flex-none rounded-full bg-white p-0.5 shadow-[0_2px_8px_rgba(0,0,0,.28)]">
              <Image
                src={roundLogo}
                alt=""
                priority
                unoptimized
                className="size-full rounded-full object-cover"
              />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5 uppercase">
              <span className="text-[13px] leading-[14px] font-semibold tracking-[.06em] text-[#FFC9D1]">
                {t('header.brandCity')}
              </span>
              <span className="text-base leading-[19px] font-bold tracking-[-0.01em]">
                {brandFirst} <br />
                {brandRest}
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
                  className="flex min-h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-medium text-ink transition-colors active:bg-soft"
                >
                  <Icon size={18} className="flex-none text-accent" />
                  {label}
                </a>
              ))}
            {address && (
              <Link
                href="/aloqa"
                className="flex min-h-10 items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-ink transition-colors active:bg-soft"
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
                  className={`flex h-[42px] items-center gap-3 rounded-[10px] px-2.5 text-sm ${on ? 'bg-tint font-bold text-accent-ink' : 'font-medium text-ink'}`}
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
            <span className="mb-1.5 text-[15px] font-bold text-accent-ink">{t('header.a11y')}</span>
            {a11yRows}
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
              className={`flex min-h-[52px] items-center justify-between border-b border-line2 text-[17px] font-bold`}
            >
              <span className={isActive(n.href) ? 'text-grad' : ''}>{t(`nav.${n.key}`)}</span>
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
            className="fixed inset-y-0 left-0 z-50 w-[315px] max-w-[88vw] overflow-y-auto overscroll-contain bg-paper px-5 pb-[calc(28px+env(safe-area-inset-bottom))] shadow-[12px_0_32px_rgba(20,4,8,.22)] [scrollbar-width:none] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] lap:hidden starting:-translate-x-full motion-reduce:transition-none"
          >
            {/* Tepasi qizil fonda: oq doiradagi gerb va ikki qatorda universitet nomi */}
            <div className="-mx-5 flex h-[76px] items-center gap-2.5 bg-grad pt-[env(safe-area-inset-top)] pr-3 pl-5 text-white">
              <Link href="/" className="flex min-w-0 flex-1 items-center gap-3">
                <span className="size-12 flex-none rounded-full bg-white p-0.5 shadow-[0_2px_8px_rgba(0,0,0,.28)]">
                  <Image
                    src={roundLogo}
                    alt=""
                    unoptimized
                    className="size-full rounded-full object-cover"
                  />
                </span>
                <span className="text-[15px] leading-[18px] font-bold tracking-[-0.01em] uppercase">
                  {brandFirst} <br />
                  {brandRest}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t('header.menuClose')}
                className="press flex size-11 flex-none cursor-pointer items-center justify-center text-white"
              >
                <CloseIcon size={20} />
              </button>
            </div>

            {/* Qidiruv yangiliklar va xodimlar sahifalaridagi maydon kabi: 52px, belgi chapda kulrang */}
            <form
              role="search"
              action={searchAction}
              className="mt-4 flex h-[52px] items-center gap-2.5 rounded-xl bg-soft px-4"
            >
              <SearchIcon size={18} className="flex-none text-subtle" />
              <input
                type="search"
                name="q"
                enterKeyHint="search"
                aria-label={t('header.searchLabel')}
                placeholder={t('header.searchLabel')}
                className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-subtle"
              />
            </form>

            {/* Har band o'z sahifasini ochadi (">" belgisi); faol band qizil matn va pushti fonda */}
            <ul className="mt-4 flex flex-col gap-0.5">
              {MOBILE_NAV.map(({ key, href }) => {
                const on = isActive(href)
                return (
                  <li key={key}>
                    <Link
                      href={href}
                      aria-current={on ? 'page' : undefined}
                      className={`press flex min-h-12 w-full items-center justify-between gap-2 rounded-xl px-3 py-3 text-left text-[15px] leading-[1.3] transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${on ? 'bg-tint font-bold' : 'font-semibold text-ink'}`}
                    >
                      <span className={on ? 'text-grad' : ''}>{t(`nav.${key}`)}</span>
                      <ChevronRight
                        size={16}
                        className={`flex-none ${on ? 'text-accent' : 'text-subtle'}`}
                      />
                    </Link>
                  </li>
                )
              })}
            </ul>

            {phone && (
              <div className="mt-6 flex flex-col gap-1 border-t border-line pt-5">
                <span className="text-[13px] font-semibold text-subtle">
                  {t('contact.departments.admission')}
                </span>
                <a
                  href={telHref(phone)}
                  className="flex min-h-11 items-center gap-2.5 text-base font-semibold text-ink"
                >
                  <PhoneIcon size={18} className="flex-none text-accent" />
                  {phone}
                </a>
              </div>
            )}
          </nav>
        </>
      )}
    </div>
  )
}

/** Desktop logotipi: oq doiradagi dumaloq gerb, yonida qizil "SAMBHRAM" va keng harfli "UNIVERSITETI" */
function Brand({ compact = false }: { compact?: boolean }) {
  const t = useTranslations('header')
  return (
    <Link href="/" className="flex flex-none items-center gap-3" aria-label={t('brandName')}>
      <span
        className={`flex-none rounded-full bg-white p-0.5 shadow-[0_0_0_1px_#F1C7CE,0_2px_8px_rgba(179,19,43,.18)] ${compact ? 'size-11' : 'size-[52px]'}`}
      >
        {/* unoptimized: PNG qayta siqilmaydi, gerb tiniq qoladi */}
        <Image
          src={roundLogo}
          alt=""
          priority
          unoptimized
          className="size-full rounded-full object-cover"
        />
      </span>
      <span aria-hidden="true" className="flex flex-col gap-1 uppercase">
        <span
          className={`leading-none font-bold tracking-[.04em] text-grad ${compact ? 'text-[17px]' : 'text-[19px]'}`}
        >
          {t('brandMark')}
        </span>
        <span className="text-[13px] leading-none font-bold tracking-[.26em] text-ink">
          {t('brandKind')}
        </span>
      </span>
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
