import { Link } from '@/i18n/navigation'
import type { Media } from '@/payload-types'

import { ArrowRight, ClockIcon, DocIcon } from './icons'
import { CmsImage, SmartLink } from './ui'

export type NewsItem = {
  slug: string
  title: string
  category: string
  categoryLabel: string
  date: string
  excerpt?: string | null
  cover?: number | Media | null
  readTime?: string
}

/** Yangilik kartasi: rasm ustida turkum, sarlavha (3 qator), sana va o'qish vaqti. */
/**
 * Yangilik kartasi. Telefonda ixcham qator (chapda kvadrat rasm, o'ngda turkum, sarlavha, sana) —
 * ro'yxat uzun cho'zilmaydi; planshet va kompyuterda rasm tepada, turkum belgisi rasm ustida.
 */
export const NewsCard = ({ n }: { n: NewsItem }) => (
  <Link
    href={`/yangiliklar/${n.slug}`}
    data-reveal
    className="group flex gap-4 overflow-hidden rounded-2xl card bg-white p-3 tab:flex-col tab:gap-0 tab:rounded-3xl tab:p-0"
  >
    <div className="relative w-[112px] flex-none tab:w-auto">
      <CmsImage
        media={n.cover}
        className="aspect-square rounded-xl tab:aspect-[16/10] tab:rounded-none"
        sizes="(max-width: 720px) 120px, (max-width: 1100px) 50vw, 420px"
      />
      <span className="absolute top-4 left-4 hidden rounded-full bg-white px-3 py-1.5 text-[11px] font-bold tracking-[.06em] text-accent uppercase shadow-sm tab:inline-block">
        {n.categoryLabel}
      </span>
    </div>
    <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-0.5 tab:gap-4 tab:p-6">
      <span className="text-xs font-bold tracking-[.06em] text-accent uppercase tab:hidden">
        {n.categoryLabel}
      </span>
      <h3 className="m-0 line-clamp-3 text-base leading-[1.35] font-bold transition-colors group-hover:text-accent tab:text-xl">
        {n.title}
      </h3>
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
        <span>{n.date}</span>
        {n.readTime && (
          <span className="flex items-center gap-1.5">
            <ClockIcon size={14} />
            {n.readTime}
          </span>
        )}
      </div>
    </div>
  </Link>
)

/** Kompyuter (≥1101px): ramkasiz yangilik kartasi — rasm, ostida turkum, sarlavha va sana (Ta'lim uslubida). */
export const NewsCardFlat = ({ n }: { n: NewsItem }) => (
  <Link href={`/yangiliklar/${n.slug}`} data-reveal className="group flex flex-col gap-4">
    <CmsImage
      media={n.cover}
      zoom
      className="aspect-[16/10] rounded-2xl"
      sizes="(max-width: 1280px) 25vw, 300px"
    />
    <div className="flex flex-col gap-2">
      <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
        {n.categoryLabel}
      </span>
      <h3 className="m-0 line-clamp-3 text-lg leading-[1.35] font-extrabold tracking-[-.01em] transition-colors duration-150 ease-out group-hover:text-accent">
        {n.title}
      </h3>
      <span className="text-sm font-medium text-subtle">{n.date}</span>
    </div>
  </Link>
)

/** Kompyuter: bosh xabar — kulrang kartada: chapda turkum, katta sarlavha, izoh, qizil "Batafsil" va sana; o'ngda rasm. */
export const NewsLead = ({ n, more }: { n: NewsItem; more: string }) => (
  <Link
    href={`/yangiliklar/${n.slug}`}
    data-reveal
    className="group grid grid-cols-[7fr_5fr] items-center gap-8 rounded-3xl bg-soft p-8 lap:gap-12"
  >
    <div className="flex flex-col gap-4 pl-2">
      <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
        {n.categoryLabel}
      </span>
      <h2 className="m-0 text-4xl leading-[1.18] font-extrabold tracking-[-.02em] transition-colors duration-150 ease-out group-hover:text-accent">
        {n.title}
      </h2>
      {n.excerpt && (
        <p className="m-0 line-clamp-3 text-[17px] leading-[1.6] text-muted">{n.excerpt}</p>
      )}
      <div className="mt-1.5 flex items-center gap-6">
        <span className="inline-flex h-12 items-center gap-2 rounded-[14px] bg-accent px-[22px] text-base font-bold text-white">
          {more}
          <ArrowRight
            size={18}
            className="transition-transform duration-200 ease-out group-hover:translate-x-1"
          />
        </span>
        <span className="text-[15px] font-medium text-subtle">{n.date}</span>
      </div>
    </div>
    <CmsImage
      media={n.cover}
      size="hero"
      zoom
      priority
      className="h-[330px] rounded-[18px]"
      sizes="(max-width: 1280px) 40vw, 500px"
    />
  </Link>
)

export const NewsRow = ({ n, className = '' }: { n: NewsItem; className?: string }) => (
  <Link
    href={`/yangiliklar/${n.slug}`}
    data-reveal
    className={`group flex items-start gap-3.5 ${className}`}
  >
    <CmsImage
      media={n.cover}
      size="thumb"
      className="h-[78px] w-[104px] flex-none rounded-[14px]"
      sizes="120px"
    />
    <div>
      <div className="text-[13px] font-bold text-accent">
        {n.date} · {n.categoryLabel}
      </div>
      <div className="mt-1 text-base leading-[1.4] font-semibold transition-colors group-hover:text-accent tab:text-[17px]">
        {n.title}
      </div>
    </div>
  </Link>
)

export type ProgramItem = {
  slug: string
  title: string
  degree: string
  levelLabel: string
  years: number
  summary?: string | null
}

export const ProgramCard = ({
  p,
  yearsLabel,
  moreLabel,
}: {
  p: ProgramItem
  yearsLabel: string
  moreLabel: string
}) => (
  <Link
    href={`/talim/${p.slug}`}
    className="flex min-h-[260px] flex-col gap-5 rounded-3xl card p-6 tab:p-8"
  >
    <div className="flex items-center justify-between gap-3">
      <span className="rounded-full bg-soft px-3.5 py-2 text-xs font-bold tracking-[.05em] uppercase">
        {p.levelLabel}
      </span>
      <span className="text-sm font-bold text-accent">{p.degree}</span>
    </div>
    <div className="text-[22px] leading-[1.3] font-bold tab:text-2xl">{p.title}</div>
    {p.summary && <div className="flex-1 text-lg leading-[1.55] text-muted">{p.summary}</div>}
    <div className="flex items-end justify-between gap-3 border-t border-line pt-[18px]">
      <div className="flex items-baseline gap-1.5">
        <span className="text-[40px] leading-none font-extrabold text-accent">{p.years}</span>
        <span className="text-base text-muted">{yearsLabel}</span>
      </div>
      <span className="flex items-center gap-1.5 text-sm font-bold">
        {moreLabel} <ArrowRight size={16} />
      </span>
    </div>
  </Link>
)

export const DocRow = ({
  title,
  meta,
  href,
  action,
}: {
  title: string
  meta?: string
  href?: string | null
  action: string
}) => {
  const inner = (
    <>
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="flex size-11 flex-none items-center justify-center rounded-xl bg-soft text-accent transition-colors group-hover:bg-accent group-hover:text-white">
          <DocIcon size={20} />
        </div>
        <div className="min-w-0">
          <div className="text-base font-semibold">{title}</div>
          {meta && <div className="mt-0.5 text-[15px] text-subtle">{meta}</div>}
        </div>
      </div>
      {href && (
        <span className="flex flex-none items-center gap-1.5 text-sm font-bold text-accent">
          {action}
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </span>
      )}
    </>
  )
  const cls = 'flex items-center justify-between gap-4 border-b border-line px-1 py-[18px]'
  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-reveal
      // Ustiga borilganda qator foni kulrang bo'ladi, matn biroz o'ngga suriladi, strelka siljiydi
      className={`group ${cls} transition-[background-color,padding] duration-300 hover:bg-soft hover:px-4 motion-reduce:transition-none`}
    >
      {inner}
    </a>
  ) : (
    <div data-reveal className={cls}>
      {inner}
    </div>
  )
}

export const EventRow = ({
  title,
  kind,
  date,
  href,
}: {
  title: string
  kind?: string | null
  date: { day: string; month: string } | null
  href?: string | null
}) => {
  const inner = (
    <>
      <div className="flex w-16 flex-none flex-col items-center rounded-2xl bg-soft py-2.5">
        <span className="text-2xl leading-none font-extrabold text-accent">{date?.day ?? '—'}</span>
        <span className="text-[13px] font-semibold text-muted">{date?.month ?? ''}</span>
      </div>
      <div>
        {kind && <div className="text-[13px] font-bold text-accent uppercase">{kind}</div>}
        <div className="mt-1 text-lg font-bold lap:text-xl">{title}</div>
      </div>
    </>
  )
  const cls = 'flex items-center gap-4 border-b border-line py-4'
  return href ? (
    <SmartLink href={href} data-reveal className={cls}>
      {inner}
    </SmartLink>
  ) : (
    <div data-reveal className={cls}>
      {inner}
    </div>
  )
}
