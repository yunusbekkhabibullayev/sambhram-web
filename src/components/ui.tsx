import { useLocale } from 'next-intl'
import Image from 'next/image'
import { Fragment, type CSSProperties, type ReactNode } from 'react'

import { JsonLd } from '@/components/JsonLd'
import { Link } from '@/i18n/navigation'
import { isExternal, mediaAlt, mediaUrl } from '@/lib/media'
import { serverURL } from '@/lib/seo'
import type { Media } from '@/payload-types'

/**
 * Sahifa sarlavhasi animatsiyasi: har bir so'z yashirin qator ortidan ketma-ket ko'tariladi
 * (globals.css: .mask-w). `from` — oldingi so'zlar soni (navbat davom etishi uchun).
 */
export const MaskWords = ({
  text,
  from = 0,
  className,
}: {
  text: string
  from?: number
  className?: string
}) => {
  const words = text.split(/\s+/).filter(Boolean)
  return words.map((w, i) => (
    <Fragment key={i}>
      <span className="mask-w">
        <span className={className} style={{ '--i': from + i } as CSSProperties}>
          {w}
        </span>
      </span>
      {i < words.length - 1 ? ' ' : ''}
    </Fragment>
  ))
}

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
  // Gradient har bir so'zning o'zida: harakatlanuvchi ichki element ota-onaning
  // background-clip:text gradientini olmaydi
  const first = parts[0].split(/\s+/).filter(Boolean).length
  const inner = (
    <>
      <MaskWords text={parts[0]} />
      {first > 0 && (/\s$/.test(parts[0]) || /^\s/.test(parts[1])) ? ' ' : ''}
      <MaskWords
        text={parts[1]}
        from={first}
        className={light ? 'text-accent-light' : 'text-grad'}
      />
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
    <CrumbsLd items={items} />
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

/** Navigatsiya zanjiri qidiruv tizimlari uchun (BreadcrumbList); oxirgi band — joriy sahifa, havolasiz */
const CrumbsLd = ({ items }: { items: Crumb[] }) => {
  const locale = useLocale()
  const url = (href: string) => `${serverURL}/${locale}${href === '/' ? '' : href}`
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.label,
          item: c.href ? url(c.href) : undefined,
        })),
      }}
    />
  )
}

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

/** Ichki sahifalarning kulrang sarlavha bloki. */
export const PageHero = ({
  crumbs,
  parts,
  lead,
  children,
  h1 = true,
  flat = false,
}: {
  crumbs: Crumb[]
  parts: [string, string]
  lead?: string | null
  children?: ReactNode
  /** false — sahifada boshqa variantning <h1> i bor */
  h1?: boolean
  /** Telefonda kartasiz (oq sahifalarda): fon, burchak va ichki bo'shliq yo'q, matn 16px */
  flat?: boolean
}) => (
  <section className="wrap pt-6">
    <div
      className={`box flex flex-wrap items-end justify-between gap-6 rounded-[10px] bg-soft lap:rounded-none lap:bg-transparent lap:p-0 ${flat ? 'max-tab:rounded-none max-tab:bg-transparent! max-tab:p-0' : ''}`}
    >
      <div className="flex max-w-[760px] flex-col gap-4 lap:gap-[18px]">
        <Crumbs items={crumbs} />
        <AccentTitle parts={parts} heading={h1} />
        {lead && <p className={`lead mask-lead ${flat ? 'max-tab:text-base' : ''}`}>{lead}</p>}
      </div>
      {children}
    </div>
  </section>
)
