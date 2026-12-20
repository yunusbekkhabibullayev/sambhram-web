import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { ApplySection } from '@/components/ApplySection'
import { CopyLink } from '@/components/client/CopyLink'
import { NewsGallery, type GalleryImage } from '@/components/client/NewsGallery'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ClockIcon,
  FacebookIcon,
  TelegramIcon,
} from '@/components/icons'
import { RichText } from '@/components/RichText'
import { TabHead } from '@/components/MobileAdmission'
import { Crumbs } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { findBySlug, list, mediaAlt, mediaUrl } from '@/lib/cms'
import { cleanTitle, dayMonth, formatDate, shortDate } from '@/lib/format'
import { readMinutes } from '@/lib/readTime'
import { alternates, serverURL, clip, metaDesc } from '@/lib/seo'
import type { Media } from '@/payload-types'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const n = await findBySlug('news', slug, locale)
  if (!n || n._status !== 'published') return {}
  const img = mediaUrl(n.meta?.image ?? n.cover, 'card')
  return {
    alternates: alternates(locale, `/yangiliklar/${slug}`),

    // Uzun sarlavha qidiruvda kesilmasin: 60 belgidan uzun bo'lsa sayt nomi qo'shilmaydi
    title: (() => {
      const tt = n.meta?.title || cleanTitle(n.title)
      return tt.length > 42 ? { absolute: clip(tt, 65) ?? tt } : tt
    })(),
    description: metaDesc(n.meta?.description || n.excerpt || undefined),
    openGraph: {
      type: 'article',
      publishedTime: n.publishedAt ?? undefined,
      images: img ? [img] : undefined,
    },
  }
}

const shareBtn =
  'flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-accent hover:bg-accent hover:text-white'
/** Telefonda: pushti dumaloq tugma */
const shareBtnPhone =
  'press flex size-11 items-center justify-center rounded-full bg-[#FDF0F2] text-accent'
const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'

/** Telegram, Facebook va havolani nusxalash tugmalari. */
function ShareButtons({
  url,
  title,
  labels,
  btn = shareBtn,
}: {
  url: string
  title: string
  labels: { telegram: string; facebook: string }
  btn?: string
}) {
  const u = encodeURIComponent(url)
  return (
    <>
      <a
        href={`https://t.me/share/url?url=${u}&text=${encodeURIComponent(title)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={labels.telegram}
        title={labels.telegram}
        className={btn}
      >
        <TelegramIcon size={17} />
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${u}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={labels.facebook}
        title={labels.facebook}
        className={btn}
      >
        <FacebookIcon size={17} />
      </a>
      <CopyLink round className={btn} />
    </>
  )
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const [t, n] = await Promise.all([getTranslations({ locale }), findBySlug('news', slug, locale)])
  if (!n || n._status !== 'published') notFound()

  const latest = await list('news', locale, {
    where: {
      and: [
        { _status: { equals: 'published' } },
        { id: { not_equals: n.id } },
        { isNotice: { not_equals: true } },
      ],
    },
    sort: '-publishedAt',
    limit: 4,
  })
  const tag = n.isNotice ? t('news.noticeTag') : t(`news.categories.${n.category}`)
  const readTime = t('news.readTime', { n: readMinutes(n.content) })
  const url = `${serverURL}/${locale}/yangiliklar/${slug}`
  const share = { telegram: 'Telegram', facebook: 'Facebook' }
  // Sarlavha oxiridagi "..." va boshidagi emoji — faqat ko'rinishda olib tashlanadi
  const title = cleanTitle(n.title)

  // Asosiy rasm va galereya bitta ro'yxatda: kichik rasm bosilsa katta rasm almashadi
  const images: GalleryImage[] = [n.cover, ...(n.gallery ?? []).map((g) => g.image)]
    .filter((m): m is number | Media => !!mediaUrl(m))
    .map((m) => ({
      src: mediaUrl(m, 'hero')!,
      thumb: mediaUrl(m, 'card')!,
      alt: cleanTitle(mediaAlt(m)) || title,
    }))
    .filter((img, i, all) => all.findIndex((x) => x.src === img.src) === i)

  return (
    <>
      {/* Telefon (≤720px): orqaga tugmasi, sarlavha kartasi, galereya, matn kartasi va ulashish,
          so'nggi yangiliklar (sana pushti katakda). Ariza bo'limi umumiy (pastda) */}
      <div className="flex flex-col bg-[#F8FAFC] text-[#111827] tab:hidden">
        <div className="px-4 pt-3">
          <Link
            href="/yangiliklar"
            data-reveal
            className={`press inline-flex h-[46px] items-center gap-1.5 pr-3.5 pl-2.5 text-sm font-semibold text-accent ${CARD} rounded-xl`}
          >
            <ChevronLeft size={18} />
            {t('nav.news')}
          </Link>
        </div>

        <header className="px-4 pt-3">
          <div data-reveal className={`flex flex-col gap-3 px-4 py-[18px] ${CARD}`}>
            {n.isNotice ? (
              <span className="self-start rounded-full bg-[#FDF0F2] px-[9px] py-1 text-xs font-bold tracking-[.06em] text-accent uppercase">
                {tag}
              </span>
            ) : (
              <Link
                href={`/yangiliklar?turkum=${n.category}`}
                className="press self-start rounded-full bg-[#FDF0F2] px-[9px] py-1 text-xs font-bold tracking-[.06em] text-accent uppercase"
              >
                {tag}
              </Link>
            )}
            <div
              role="heading"
              aria-level={1}
              className="m-0 text-2xl leading-[1.28] font-bold tracking-[-0.015em] text-balance"
            >
              {title}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#6B7280] tabular-nums">
              <time dateTime={n.publishedAt ?? undefined}>{formatDate(n.publishedAt, locale)}</time>
              <span className="flex items-center gap-1.5">
                <ClockIcon size={16} />
                {readTime}
              </span>
            </div>
          </div>
        </header>

        {images.length > 0 && (
          <div className="px-4 pt-3">
            <NewsGallery images={images} />
          </div>
        )}

        <article className="px-4 pt-3">
          <div data-reveal className={`flex flex-col gap-4 px-4 py-5 ${CARD}`}>
            <div className="prose-uz">
              <RichText data={n.content} />
            </div>
            <footer className="mt-1 flex items-center justify-between gap-3 border-t border-[#E9EBEF] pt-4">
              <span className="text-[15px] font-bold">{t('news.shareTitle')}</span>
              <span className="flex gap-2">
                <ShareButtons url={url} title={title} labels={share} btn={shareBtnPhone} />
              </span>
            </footer>
          </div>
        </article>

        {latest.docs.length > 0 && (
          <section className="flex flex-col gap-3.5 px-4 pt-8">
            <TabHead>{t('news.latest')}</TabHead>
            <div data-reveal className={`px-4 py-0.5 ${CARD}`}>
              {latest.docs.map((x) => {
                const dm = dayMonth(x.publishedAt, locale)
                return (
                  <Link
                    key={x.id}
                    href={`/yangiliklar/${x.slug}`}
                    data-reveal
                    className="press flex items-center gap-3.5 border-t border-[#E9EBEF] py-3.5 first:border-t-0"
                  >
                    {dm && (
                      <span className="flex h-14 w-[52px] flex-none flex-col items-center justify-center rounded-xl bg-[#FDF0F2] leading-[1.1] text-accent tabular-nums">
                        <b className="text-[19px] font-extrabold">{dm.day}</b>
                        <span className="text-xs font-semibold">{dm.month}</span>
                      </span>
                    )}
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="line-clamp-3 text-[15px] leading-[1.4] font-bold">
                        {cleanTitle(x.title)}
                      </span>
                      <span className="text-xs font-bold tracking-[.06em] text-[#6B7280] uppercase">
                        {t(`news.categories.${x.category}`)}
                      </span>
                    </span>
                  </Link>
                )
              })}
            </div>
            <Link
              href="/yangiliklar"
              data-reveal
              className="press flex h-[50px] items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-accent text-[15px] font-semibold text-accent"
            >
              {t('news.allNews')}
              <ChevronRight size={16} />
            </Link>
          </section>
        )}
      </div>

      <section className="wrap pt-6 pb-4 max-tab:hidden">
        <Crumbs
          items={[
            { label: t('common.home'), href: '/' },
            { label: t('nav.news'), href: '/yangiliklar' },
            { label: title },
          ]}
        />
        <div className="mt-8 grid gap-10 lap:grid-cols-[44px_minmax(0,1fr)_340px] lap:gap-12">
          {/* Chap tomonda yopishqoq ulashish ustuni (faqat katta ekranda) */}
          <div className="hidden lap:block">
            <div className="sticky top-6 flex flex-col items-center gap-3">
              <span className="mb-2 rotate-180 text-[11px] font-bold tracking-[.14em] text-muted uppercase [writing-mode:vertical-rl]">
                {t('news.shareTitle')}
              </span>
              <ShareButtons url={url} title={title} labels={share} />
            </div>
          </div>

          <article className="flex min-w-0 flex-col gap-8">
            <header className="flex flex-col gap-5">
              {n.isNotice ? (
                <span className="self-start rounded-full bg-accent/10 px-3 py-1.5 text-xs font-bold tracking-[.06em] text-accent uppercase">
                  {tag}
                </span>
              ) : (
                <Link
                  href={`/yangiliklar?turkum=${n.category}`}
                  className="self-start rounded-full bg-accent/10 px-3 py-1.5 text-xs font-bold tracking-[.06em] text-accent uppercase transition-colors hover:bg-accent hover:text-white"
                >
                  {tag}
                </Link>
              )}
              <h1 className="m-0 text-[30px] leading-[1.15] font-extrabold tracking-tight tab:text-[42px] lap:text-[48px]">
                {title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-muted">
                <time dateTime={n.publishedAt ?? undefined}>
                  {formatDate(n.publishedAt, locale)}
                </time>
                <span aria-hidden="true" className="size-1 rounded-full bg-muted/60" />
                <span className="flex items-center gap-1.5">
                  <ClockIcon size={16} />
                  {readTime}
                </span>
              </div>
            </header>

            <NewsGallery images={images} />

            <div className="prose-uz">
              <RichText data={n.content} />
            </div>

            {/* Kompyuterda ulashish chapdagi ustunda — pastki qator faqat planshetda (takrorlanmasin) */}
            <footer className="flex flex-wrap items-center gap-3 border-t border-line pt-6 lap:hidden">
              <span className="mr-1 text-[15px] font-bold">{t('news.shareTitle')}</span>
              <ShareButtons url={url} title={title} labels={share} />
            </footer>
          </article>

          {latest.docs.length > 0 && (
            <aside className="self-start lap:sticky lap:top-6">
              <div className="rounded-3xl border border-line bg-white p-6 shadow-[0_18px_40px_-28px_rgb(10_10_11/0.35)]">
                <h2 className="m-0 mb-2 flex items-center gap-2.5 text-lg font-extrabold">
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full bg-accent ring-4 ring-accent/15"
                  />
                  {t('news.latest')}
                </h2>
                <ul className="m-0 list-none p-0">
                  {latest.docs.map((x) => (
                    <li key={x.id} className="border-b border-line last:border-0">
                      <Link
                        href={`/yangiliklar/${x.slug}`}
                        className="group flex flex-col gap-1.5 py-4"
                      >
                        <span className="text-xs font-bold text-accent uppercase">
                          {shortDate(x.publishedAt, locale) ?? formatDate(x.publishedAt, locale)}
                        </span>
                        <span className="line-clamp-3 text-[15px] leading-[1.4] font-bold transition-colors group-hover:text-accent">
                          {cleanTitle(x.title)}
                        </span>
                        <span className="text-xs text-muted">
                          {t(`news.categories.${x.category}`)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/yangiliklar"
                  className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-base font-bold text-accent [&>svg]:transition-transform hover:[&>svg]:translate-x-1"
                >
                  {t('news.allNews')} <ArrowRight size={16} />
                </Link>
              </div>
            </aside>
          )}
        </div>
      </section>

      <ApplySection locale={locale} />
    </>
  )
}
