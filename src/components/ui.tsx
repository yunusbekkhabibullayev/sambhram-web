import Image from 'next/image'
import type { ReactNode } from 'react'

import { Link } from '@/i18n/navigation'
import { mailHref, telHref } from '@/lib/format'
import { isExternal, mediaAlt, mediaUrl } from '@/lib/media'
import type { Media } from '@/payload-types'

/** Sarlavha: ikkinchi qismi asosiy rangda. */
/**
 * Sahifa sarlavhasi. Telefon/planshet/kompyuter variantlari HTML'da birga turgani uchun
 * sahifada faqat bitta haqiqiy <h1> qoldiriladi: takroriy variantlarda `heading={false}` —
 * ekran o'quvchilar uchun baribir 1-darajali sarlavha (role="heading"), lekin <h1> emas.
 */
export const AccentTitle = ({
  parts,
  className = 'h1',
  light = false,
  heading = true,
}: {
  parts: [string, string]
  className?: string
  light?: boolean
  heading?: boolean
}) => {
  const inner = (
    <>
      {parts[0]}
      <span className={light ? 'text-accent-light' : 'text-accent'}>{parts[1]}</span>
    </>
  )
  return heading ? (
    <h1 className={className}>{inner}</h1>
  ) : (
    <div role="heading" aria-level={1} className={className}>
      {inner}
    </div>
  )
}

export type Crumb = { label: string; href?: string }

export const Crumbs = ({ items, light = false }: { items: Crumb[]; light?: boolean }) => (
  <nav aria-label="Breadcrumb" className={light ? 'crumbs text-white/70' : 'crumbs'}>
    {items.map((c, i) => (
      <span key={i}>
        {i > 0 && ' / '}
        {c.href ? (
          // Barmoq bilan bosish uchun balandroq maydon (joylashuv o'zgarmaydi)
          <Link href={c.href} className="-my-3 inline-block py-3">
            {c.label}
          </Link>
        ) : (
          <span aria-current="page">{c.label}</span>
        )}
      </span>
    ))}
  </nav>
)

/** Rasm bo'lsa — next/image, bo'lmasa chiziqli placeholder va izoh. */
export const CmsImage = ({
  media,
  size = 'card',
  label,
  dark = false,
  className = '',
  sizes = '(max-width: 720px) 100vw, 50vw',
  priority = false,
  zoom = false,
}: {
  media?: number | Media | null
  size?: 'thumb' | 'card' | 'hero'
  label?: string
  dark?: boolean
  className?: string
  sizes?: string
  priority?: boolean
  /** Ota-ona `group` ustiga borilganda rasm sekin kattalashadi */
  zoom?: boolean
}) => {
  const url = mediaUrl(media, size)
  if (url) {
    return (
      <div
        className={`cms-img overflow-hidden ${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} ${className}`}
      >
        <Image
          src={url}
          alt={mediaAlt(media)}
          fill
          sizes={sizes}
          priority={priority}
          className={`object-cover ${zoom ? 'transition-transform duration-[900ms] ease-[cubic-bezier(.22,.61,.36,1)] group-hover:scale-[1.05] motion-reduce:transition-none' : ''}`}
        />
      </div>
    )
  }
  return (
    <div
      className={`${dark ? 'phd text-white/60' : 'ph text-subtle'} flex items-center justify-center text-center text-[13px] font-semibold ${className}`}
      aria-hidden={label ? undefined : true}
    >
      {label ? `[${label}]` : null}
    </div>
  )
}

/** Ichki havola uchun next-intl Link, tashqi uchun yangi oynada ochiladigan <a>. */
export const SmartLink = ({
  href,
  className,
  children,
  ...rest
}: {
  href: string
  className?: string
  children: ReactNode
  'aria-label'?: string
}) =>
  isExternal(href) ? (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  ) : // Fayllar (/media/...pdf) va API — til prefiksisiz oddiy havola, aks holda /uz/media/... 404 bo'ladi
  href.startsWith('/media/') ||
    href.startsWith('/api/') ||
    href.startsWith('/uz') ||
    href.startsWith('/en') ||
    href.startsWith('/ru') ||
    href.startsWith('tel:') ||
    href.startsWith('mailto:') ? (
    <a href={href} className={className} {...rest}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  )

export const Badge = ({
  children,
  tone = 'sun',
}: {
  children: ReactNode
  tone?: 'sun' | 'glass' | 'white'
}) => (
  <span
    className={
      tone === 'sun'
        ? 'self-start rounded-full bg-sun px-3 py-1.5 text-xs font-bold text-sun-ink'
        : tone === 'glass'
          ? 'self-start rounded-full bg-white/15 px-3.5 py-2 text-[13px] font-semibold'
          : 'self-start rounded-full bg-white px-3.5 py-2 text-xs font-bold tracking-wide uppercase'
    }
  >
    {children}
  </span>
)

/** Ichki sahifa sarlavhasi rasm ustida (misol saytdagidek): rasm bo'lmasa to'q fon. */
export const PageBanner = ({
  crumbs,
  parts,
  media,
  lead,
  h1 = true,
}: {
  crumbs: Crumb[]
  parts: [string, string]
  media?: number | Media | null
  lead?: string | null
  /** false — sahifada boshqa variantning <h1> i bor */
  h1?: boolean
}) => (
  <section className="wrap pt-6" data-no-reveal>
    {/* Kompyuter: sarlavha boshqa sahifalardagi kabi oq fonda, rasm ostida */}
    <div className="flex max-w-[760px] flex-col gap-[18px] max-lap:hidden">
      <Crumbs items={crumbs} />
      <AccentTitle parts={parts} heading={h1} />
      {lead && <p className="lead m-0">{lead}</p>}
    </div>
    <div
      className={`phd relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-[28px] text-white tab:min-h-[360px] lap:mt-10 lap:h-[clamp(300px,calc(100svh-390px),480px)] lap:min-h-0 ${mediaUrl(media, 'hero') ? '' : 'lap:hidden'}`}
    >
      {mediaUrl(media, 'hero') && (
        <>
          <CmsImage
            media={media}
            size="hero"
            className="absolute inset-0"
            sizes="1280px"
            priority
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,6,8,.78)_0%,rgba(10,6,8,.35)_45%,rgba(10,6,8,0)_75%)] lap:hidden"
          />
        </>
      )}
      <div className="relative flex flex-col gap-3 p-6 tab:p-10 lap:hidden">
        <Crumbs light items={crumbs} />
        <div role="heading" aria-level={1} className="h1 text-white">
          {parts.join('')}
        </div>
        {lead && (
          <p className="m-0 max-w-[760px] text-lg leading-[1.6] text-white/85 lap:text-xl">
            {lead}
          </p>
        )}
      </div>
    </div>
  </section>
)

/** Ichki sahifalarning kulrang sarlavha bloki. */
export const PageHero = ({
  crumbs,
  parts,
  lead,
  children,
  h1 = true,
}: {
  crumbs: Crumb[]
  parts: [string, string]
  lead?: string | null
  children?: ReactNode
  /** false — sahifada boshqa variantning <h1> i bor */
  h1?: boolean
}) => (
  <section className="wrap pt-6">
    <div className="box flex flex-wrap items-end justify-between gap-6 rounded-[28px] bg-soft lap:rounded-none lap:bg-transparent lap:p-0">
      <div className="flex max-w-[760px] flex-col gap-4 lap:gap-[18px]">
        <Crumbs items={crumbs} />
        <AccentTitle parts={parts} heading={h1} />
        {lead && <p className="lead">{lead}</p>}
      </div>
      {children}
    </div>
  </section>
)

export const StatCard = ({
  value,
  label,
  className = '',
}: {
  value: string
  label?: string | null
  className?: string
}) => (
  <div className={`flex flex-col justify-end rounded-3xl card p-[18px] tab:p-7 ${className}`}>
    <div
      data-countup
      className="text-[30px] font-extrabold text-accent tab:text-[40px] lap:text-[44px]"
    >
      {value}
    </div>
    {label && <div className="text-[15px] text-muted">{label}</div>}
  </div>
)

/** Telefon yoki email: to'g'ri bo'lsa havola, placeholder bo'lsa oddiy matn. */
export const ContactValue = ({
  value,
  kind,
  className = '',
  fallback,
}: {
  value?: string | null
  kind: 'tel' | 'mail'
  className?: string
  fallback?: string
}) => {
  if (!value) return fallback ? <span>{fallback}</span> : null
  const href = kind === 'tel' ? telHref(value) : mailHref(value)
  return href ? (
    <a href={href} className={className}>
      {value}
    </a>
  ) : (
    <span className={className.replace(/text-accent/g, '')}>{value}</span>
  )
}
