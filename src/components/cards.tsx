import { Link } from '@/i18n/navigation'
import type { Media } from '@/payload-types'

import { ArrowRight, DocIcon } from './icons'
import { CmsImage } from './ui'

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

/** Kompyuter: bosh xabar — kulrang kartada: chapda turkum, katta sarlavha, izoh, qizil "Batafsil" va sana; o'ngda rasm. */
export const NewsLead = ({ n, more }: { n: NewsItem; more: string }) => (
  <Link
    href={`/yangiliklar/${n.slug}`}
    data-reveal
    className="group grid grid-cols-[7fr_5fr] items-center gap-8 rounded-[10px] bg-soft p-8 lap:gap-12"
  >
    <div className="flex flex-col gap-4 pl-2">
      <span className="text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
        {n.categoryLabel}
      </span>
      <h2 className="m-0 text-4xl leading-[1.18] font-extrabold tracking-[-.02em] transition-colors duration-150 ease-out group-hover:text-grad">
        {n.title}
      </h2>
      {n.excerpt && (
        <p className="m-0 line-clamp-3 text-[17px] leading-[1.6] text-muted">{n.excerpt}</p>
      )}
      <div className="mt-1.5 flex items-center gap-6">
        <span className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-grad px-[22px] text-base font-bold text-white">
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
      className="h-[330px]"
      sizes="(max-width: 1280px) 40vw, 500px"
    />
  </Link>
)

export const DocRow = ({
  title,
  meta,
  href,
  action,
  pending,
}: {
  title: string
  meta?: string
  href?: string | null
  action: string
  /** Hujjat hali joylanmagan bo'lsa ko'rsatiladigan belgi matni */
  pending?: string
}) => {
  const inner = (
    <>
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="flex size-11 flex-none items-center justify-center rounded-xl bg-soft text-accent transition-colors group-hover:bg-grad group-hover:text-white">
          <DocIcon size={20} />
        </div>
        <div className="min-w-0">
          <div className="text-base font-semibold">{title}</div>
          {meta && <div className="mt-0.5 text-[15px] text-subtle max-tab:text-[13px]">{meta}</div>}
        </div>
      </div>
      {!href && pending && (
        <span className="flex-none rounded-full bg-soft px-3 py-1.5 text-[13px] leading-tight font-bold text-subtle">
          {pending}
        </span>
      )}
      {href && (
        // Telefonda faqat strelka (nom yonida, bir qatorda); "Ko'rish" so'zi ekran o'quvchi uchun
        <span className="flex flex-none items-center gap-1.5 text-sm font-bold text-grad">
          <span className="max-tab:sr-only">{action}</span>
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
      className={`group ${cls} max-tab:flex-nowrap! transition-[background-color,padding] duration-300 hover:bg-soft hover:px-4 motion-reduce:transition-none`}
    >
      {inner}
    </a>
  ) : (
    <div data-reveal className={cls}>
      {inner}
    </div>
  )
}
