'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'

import { Link } from '@/i18n/navigation'

import { ChevronLeft, ChevronRight } from './icons'

export type Slide = {
  /** Meta qatori: turkum · sana */
  tag?: string | null
  a?: string | null
  b?: string | null
  c?: string | null
  text?: string | null
  image?: string | null
  /** Pastdagi tab uchun kichik rasm (berilmasa — asosiy rasm) */
  thumb?: string | null
  alt?: string
  /** Tugma manzili va yozuvi (berilmasa — ta'lim yo'nalishlari) */
  href?: string
  cta?: string
}

/** Har bir slayd ekranda turadigan vaqt (progress chizig'i shu vaqtda to'ladi) */
const DURATION = 6000

/**
 * Bosh sahifa slayderi (barcha ekranlarda).
 * - Slaydlar bir-birining ustida, almashganda rasm so'nadi (opacity) va matn pastdan chiqadi.
 * - Boshqaruvlar bitta joyda — o'ng tepadagi pillda: hisoblagich, oldingi, pauza, keyingi.
 * - Pastda barcha slaydlar tab sifatida: progress chizig'i, kichik rasm, meta va sarlavha.
 *   Avtomatik almashishni progress animatsiyasining o'zi boshqaradi (tugaganda keyingi slayd),
 *   shuning uchun chiziq va taymer hech qachon ajralib qolmaydi.
 * - Sichqoncha ustida, klaviatura fokusida, pauzada va tab yashirin bo'lsa to'xtaydi;
 *   reduced-motion'da avtomatik almashmaydi.
 * - Faqat faol slayd o'qiladi (qolganlari inert); o'zi almashganda ekran o'quvchiga e'lon qilinmaydi.
 */
export function HeroSlider({ slides }: { slides: Slide[] }) {
  const t = useTranslations()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(false)
  // Foydalanuvchi o'zi almashtirganmi — faqat shunda yangi slayd ekran o'quvchiga e'lon qilinadi
  const [manual, setManual] = useState(false)
  const touchX = useRef<number | null>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const many = slides.length > 1
  const held = paused || hovered || focused || hidden

  useEffect(() => {
    const on = () => setHidden(document.visibilityState !== 'visible')
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])

  if (!slides.length) return null

  const go = (n: number) => setI((n + slides.length) % slides.length)
  const goManual = (n: number) => {
    setManual(true)
    go(n)
  }
  const onTabKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + slides.length) % slides.length
    goManual(n)
    tabs.current[n]?.focus()
  }

  return (
    <div
      className="relative"
      data-no-reveal
      aria-roledescription="carousel"
      aria-label={t('home.slides')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      onFocus={(e) => {
        // Faqat klaviatura fokusida to'xtatamiz (sichqoncha bosishidan keyin aylanish davom etadi)
        if ((e.target as HTMLElement).matches?.(':focus-visible')) setFocused(true)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
      }}
    >
      <div
        // Balandlik ekranga moslashadi: header (124px) + bo'shliqlar (40px) dan qolgan joy, 480–640px.
        // Shunda progress va tablar birinchi ekranda doim ko'rinadi.
        className="relative h-[clamp(480px,calc(100svh-164px),560px)] overflow-hidden rounded-[10px] bg-night text-white max-tab:h-[clamp(520px,calc(100svh-113px),680px)] max-tab:rounded-none lap:h-[clamp(480px,calc(100svh-164px),640px)]"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || !many) return
          const dx = e.changedTouches[0].clientX - touchX.current
          touchX.current = null
          if (Math.abs(dx) > 50) goManual(dx < 0 ? i + 1 : i - 1)
        }}
      >
        {slides.map((s, n) => {
          const active = n === i
          const Title = active ? 'h2' : 'p'
          // Faol slayd matni ketma-ket pastdan chiqadi (slayd almashganda qayta)
          const anim = active ? 'hero-rise' : ''
          return (
            <div
              key={n}
              role="group"
              aria-roledescription="slide"
              aria-label={t('home.slide', { n: n + 1 })}
              aria-hidden={!active}
              inert={!active}
              className={`absolute inset-0 transition-opacity duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${active ? 'z-[1] opacity-100' : 'opacity-0'}`}
            >
              {s.image && (
                <Image
                  src={s.image}
                  alt={s.alt ?? ''}
                  fill
                  priority={n === 0}
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className={`object-cover object-[62%_35%] ${active ? 'hero-push' : ''}`}
                />
              )}
              {/* Eased gradient: chapdan (matn uchun) va pastdan (tablar uchun) — chegara ko'rinmaydi */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,6,8,.9)_0%,rgba(10,6,8,.85)_16%,rgba(10,6,8,.74)_28%,rgba(10,6,8,.55)_39%,rgba(10,6,8,.33)_49%,rgba(10,6,8,.15)_58%,rgba(10,6,8,.04)_66%,rgba(10,6,8,0)_74%)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[300px] bg-[linear-gradient(0deg,rgba(10,6,8,.9)_0%,rgba(10,6,8,.74)_22%,rgba(10,6,8,.46)_48%,rgba(10,6,8,.16)_76%,rgba(10,6,8,0)_100%)] max-tab:h-[70%] short:h-[240px]"
              />
              {/* Telefon: butun rasm biroz to'qroq — matn pastda, rasm ustida o'qiladi */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[rgba(10,6,8,.22)] tab:hidden"
              />

              {/* Matn bloki: meta → sarlavha → tugmalar ketma-ket; tepadagi chekinish bilan tablar orasidagi
                  maydonning o'rtasida turadi (tepada tiqilib, pastda bo'sh joy qolmaydi) */}
              <div
                className={`absolute top-6 left-5 flex w-[calc(100%-40px)] flex-col justify-center gap-4 tab:top-10 tab:left-10 tab:w-[min(680px,64%)] tab:gap-5 lap:top-[72px] lap:left-[72px] short:top-12 short:left-12 short:gap-4 ${many ? 'bottom-14 tab:bottom-[124px] lap:bottom-[128px] short:bottom-[98px]' : 'bottom-10 lap:bottom-[72px] short:bottom-12'} max-tab:top-auto max-tab:bottom-7 max-tab:gap-3.5`}
                aria-live={active && manual ? 'polite' : 'off'}
              >
                <span style={rise(0)} className={`${anim} flex items-center gap-2.5`}>
                  <span className="flex h-7 items-center rounded-md bg-grad px-3 text-[13px] font-semibold tracking-[.08em] uppercase max-tab:hidden">
                    {t('home.heroBadge')}
                  </span>
                  {s.tag && (
                    <span className="text-[15px] font-semibold text-white/90 tabular-nums">
                      {s.tag}
                    </span>
                  )}
                </span>
                <Title
                  style={rise(1)}
                  className={`${anim} m-0 line-clamp-4 max-w-[560px] text-[28px] max-tab:line-clamp-3 leading-[1.1] tab:text-[38px] tab:max-w-[640px] tab:max-lap:text-[34px] font-extrabold tracking-[-0.025em] text-balance [text-shadow:0_2px_24px_rgba(0,0,0,.35)] lap:max-w-[760px] lap:text-[46px] lap:leading-[1.08] short:max-w-[640px] short:text-[40px]`}
                >
                  {s.a}
                  <span className="text-grad-bright [text-shadow:none]">{s.b}</span>
                  {s.c}
                </Title>
                {s.text && (
                  <p
                    style={rise(2)}
                    className={`${anim} m-0 max-w-[48ch] text-lg leading-[1.45] font-medium text-white/85`}
                  >
                    {s.text}
                  </p>
                )}
                <span
                  style={rise(3)}
                  className={`${anim} mt-2 flex flex-wrap items-center gap-x-[22px] gap-y-1 max-tab:mt-1 short:mt-1`}
                >
                  <Link
                    href={s.href ?? '/talim'}
                    className="sweep press flex h-[54px] items-center gap-2.5 short:h-[50px] rounded-xl border-[1.5px] border-white/80 bg-transparent pr-6 pl-7 text-[15px] font-bold whitespace-nowrap text-white max-tab:h-12 max-tab:rounded-none max-tab:pr-5 max-tab:pl-6 max-tab:tracking-[.04em] max-tab:uppercase transition-colors duration-150 ease-out hover:border-white hover:bg-white/10"
                  >
                    {s.cta ?? t('home.heroCta')}
                    <ArrowRight />
                  </Link>
                  <Link
                    href="/yangiliklar"
                    className="flex min-h-11 items-center gap-1.5 max-tab:hidden text-[15px] font-bold whitespace-nowrap text-white/90 transition-colors duration-150 ease-out hover:text-white"
                  >
                    {t('home.heroAll')}
                    <ChevronRight size={16} />
                  </Link>
                </span>
              </div>
            </div>
          )
        })}

        {many && (
          <>
            {/* Barcha boshqaruvlar bitta pillda — har qanday kenglikda karta ichida */}
            <div className="absolute top-6 right-6 z-10 flex items-center gap-1 rounded-full max-tab:hidden border border-white/18 bg-[rgba(10,6,8,.38)] py-1 pr-1 pl-4 backdrop-blur-md lap:top-10 lap:right-10 short:top-6 short:right-6">
              <span aria-hidden="true" className="mr-2 text-sm font-bold tabular-nums">
                {pad(i + 1)}
                <span className="opacity-55"> / {pad(slides.length)}</span>
              </span>
              <CtlButton label={t('home.prevSlide')} onClick={() => goManual(i - 1)}>
                <ChevronLeft size={20} />
              </CtlButton>
              <CtlButton
                label={paused ? t('home.play') : t('home.pause')}
                pressed={paused}
                onClick={() => setPaused((p) => !p)}
              >
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  {paused ? (
                    <path d="M8 5.5v13l11-6.5z" />
                  ) : (
                    <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                  )}
                </svg>
              </CtlButton>
              <CtlButton label={t('home.nextSlide')} onClick={() => goManual(i + 1)}>
                <ChevronRight size={20} />
              </CtlButton>
            </div>

            {/* Telefon (karsu.uz kabi): o'ng pastda, tugma qatorida kvadrat nuqtalar. Faol nuqta ichidagi
                ko'rinmas chiziq vaqtni o'lchaydi — tugaganda keyingi slayd (kompyuterdagi progress kabi) */}
            <div
              className="absolute right-3 bottom-7 z-10 flex h-12 items-center tab:hidden"
              onKeyDown={onTabKey}
            >
              {slides.map((s, n) => {
                const on = n === i
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => goManual(n)}
                    aria-current={on ? 'true' : undefined}
                    aria-label={`${t('home.slide', { n: n + 1 })}: ${s.a ?? ''}`}
                    className="flex h-11 w-6 cursor-pointer items-center justify-center"
                  >
                    <span
                      aria-hidden="true"
                      className={`relative block size-2 overflow-hidden transition-colors duration-200 ease-out ${on ? 'bg-white' : 'bg-white/45'}`}
                    >
                      {on && (
                        <span
                          key={i}
                          className="hero-progress absolute inset-0 opacity-0"
                          style={
                            {
                              animationDuration: `${DURATION}ms`,
                              animationPlayState: held ? 'paused' : 'running',
                            } as CSSProperties
                          }
                          onAnimationEnd={() => go(i + 1)}
                        />
                      )}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Pastda barcha slaydlar: progress + kichik rasm + meta + sarlavha */}
            <div
              className="absolute inset-x-5 bottom-6 z-10 grid gap-5 max-tab:hidden tab:inset-x-10 tab:bottom-8 lap:inset-x-[72px] lap:bottom-9 lap:gap-7 short:inset-x-12 short:bottom-6 short:gap-5"
              style={{ gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` }}
              onKeyDown={onTabKey}
            >
              {slides.map((s, n) => {
                const on = n === i
                return (
                  <button
                    key={n}
                    ref={(el) => {
                      tabs.current[n] = el
                    }}
                    type="button"
                    onClick={() => goManual(n)}
                    aria-current={on ? 'true' : undefined}
                    aria-label={`${t('home.slide', { n: n + 1 })}: ${s.a ?? ''}`}
                    tabIndex={on ? 0 : -1}
                    className="group flex min-h-11 cursor-pointer flex-col gap-3 pb-1 text-left short:gap-2.5"
                  >
                    <span className="relative h-[3px] overflow-hidden rounded-sm bg-white/28">
                      <span
                        // key={i}: har yangi slaydda animatsiya boshidan boshlanadi
                        key={on ? i : 'x'}
                        className={`absolute inset-0 origin-left rounded-sm bg-white ${on ? 'hero-progress' : n < i ? '' : 'scale-x-0'}`}
                        style={
                          on
                            ? ({
                                animationDuration: `${DURATION}ms`,
                                animationPlayState: held ? 'paused' : 'running',
                              } as CSSProperties)
                            : undefined
                        }
                        onAnimationEnd={on ? () => go(i + 1) : undefined}
                      />
                    </span>
                    <span className="flex items-center gap-3">
                      {(s.thumb ?? s.image) && (
                        <span
                          className={`relative h-11 w-16 flex-none overflow-hidden rounded-lg transition-opacity duration-200 ease-out max-lap:hidden short:hidden ${on ? '' : 'opacity-70 group-hover:opacity-100'}`}
                        >
                          <Image
                            src={(s.thumb ?? s.image)!}
                            alt=""
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </span>
                      )}
                      <span className="flex min-w-0 flex-col gap-[3px]">
                        {s.tag && (
                          <span
                            className={`truncate text-[13px] font-bold tabular-nums tab:max-lap:text-xs ${on ? 'text-white/85' : 'text-white/60'}`}
                          >
                            {s.tag}
                          </span>
                        )}
                        <span
                          className={`line-clamp-2 text-sm leading-[1.3] short:line-clamp-1 transition-colors duration-200 ease-out ${on ? 'font-bold text-white' : 'font-semibold text-white/72 group-hover:text-white'}`}
                        >
                          {s.a}
                        </span>
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')

/** hero-rise kechikishi: slayd so'nishi bilan birga, har bir qator 40ms keyin */
const rise = (n: number) => ({ '--d': `${120 + n * 40}ms` }) as CSSProperties

function CtlButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string
  pressed?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      className="press flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 ease-out hover:bg-white/16"
    >
      {children}
    </button>
  )
}

function ArrowRight() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
