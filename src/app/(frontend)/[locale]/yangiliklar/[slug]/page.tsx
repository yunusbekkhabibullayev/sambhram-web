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

import { Crumbs, MaskWords } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { findBySlug, list, mediaAlt, mediaUrl } from '@/lib/cms'
import { cleanTitle, formatDate, shortDate } from '@/lib/format'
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
      if (tt.length <= 42) return tt
      // Boshqa sahifalardagi kabi sayt nomi: to'liq nom sig'masa qisqasi, u ham sig'masa — kesiladi
      return { absolute: tt.length <= 54 ? `${tt} — Sambhram` : (clip(tt, 65) ?? tt) }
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
  'flex size-11 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:border-accent hover:bg-grad hover:text-white'
/** Telefonda: pushti dumaloq tugma */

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
        <FacebookIcon size={19} />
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
  // Oldingi (eskiroq) va keyingi (yangiroq) yangilik — sana bo'yicha qo'shnilar
  const feed = await list('news', locale, {
    where: { and: [{ _status: { equals: 'published' } }, { isNotice: { not_equals: true } }] },
    sort: '-publishedAt',
    limit: 300,
  })
  const pos = feed.docs.findIndex((x) => x.id === n.id)
  const next = pos > 0 ? feed.docs[pos - 1] : undefined
  const prev = pos >= 0 ? feed.docs[pos + 1] : undefined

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

  // Qidiruv tizimlari uchun: yangilik maqolasi (JSON-LD)
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: clip(title, 110) ?? title,
    datePublished: n.publishedAt ?? undefined,
    dateModified: n.updatedAt ?? n.publishedAt ?? undefined,
    image: images.map((x) => (/^https?:\/\//.test(x.src) ? x.src : `${serverURL}${x.src}`)),
    mainEntityOfPage: url,
    inLanguage: locale,
    publisher: {
      '@type': 'CollegeOrUniversity',
      name: t('meta.siteName'),
      url: serverURL,
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        // JSON matni — HTML sifatida emas; "<" qochiriladi
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
      />
      {/* article-page: telefonda oq fon va yengil qalinlik (globals.css) */}
      <section className="article-page wrap pt-6 pb-4">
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
              <span className="mb-2 rotate-180 text-[13px] font-semibold tracking-[.14em] text-muted uppercase [writing-mode:vertical-rl]">
                {t('news.shareTitle')}
              </span>
              <ShareButtons url={url} title={title} labels={share} />
            </div>
          </div>

          <article className="flex min-w-0 flex-col gap-8">
            <header className="flex flex-col gap-5">
              {n.isNotice ? (
                <span className="flex items-center gap-3 self-start text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {tag}
                </span>
              ) : (
                <Link
                  href={`/yangiliklar?turkum=${n.category}`}
                  className="-my-2 flex items-center gap-3 self-start py-2 text-[13px] font-semibold tracking-[.12em] text-grad uppercase transition-opacity hover:opacity-75"
                >
                  <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                  {tag}
                </Link>
              )}
              <h1 className="m-0 text-[26px] leading-[1.2] font-extrabold tracking-tight max-tab:text-[28px] max-tab:font-bold tab:text-[32px] lap:text-[38px]">
                <MaskWords text={title} />
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-muted">
                <time dateTime={n.publishedAt ?? undefined} className="uppercase">
                  {shortDate(n.publishedAt, locale) ?? formatDate(n.publishedAt)}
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
              <RichText data={n.content} tidy />
            </div>

            {(prev || next) && (
              <nav
                aria-label={t('news.moreNav')}
                className="grid border-t border-line pt-6 tab:grid-cols-2 tab:gap-8"
              >
                {[prev, next].map((x, i) =>
                  x ? (
                    <Link
                      key={x.id}
                      href={`/yangiliklar/${x.slug}`}
                      rel={i ? 'next' : 'prev'}
                      className={`group flex flex-col gap-2 py-3 ${i ? 'tab:col-start-2 tab:items-end tab:text-right' : ''}`}
                    >
                      <span className="flex items-center gap-1.5 text-[13px] font-semibold tracking-[.08em] text-grad uppercase">
                        {i ? null : <ChevronLeft size={16} />}
                        {t(i ? 'news.nextNews' : 'news.prevNews')}
                        {i ? <ChevronRight size={16} /> : null}
                      </span>
                      <span className="line-clamp-2 text-base leading-[1.4] font-bold transition-colors group-hover:text-grad">
                        {cleanTitle(x.title)}
                      </span>
                    </Link>
                  ) : null,
                )}
              </nav>
            )}

            {/* Kompyuterda ulashish chapdagi ustunda — pastki qator faqat planshetda (takrorlanmasin) */}
            <footer className="flex flex-wrap items-center gap-3 border-t border-line pt-6 lap:hidden">
              <span className="mr-1 text-[15px] font-bold">{t('news.shareTitle')}</span>
              <ShareButtons url={url} title={title} labels={share} />
            </footer>
          </article>

          {latest.docs.length > 0 && (
            <aside className="self-start lap:sticky lap:top-6">
              <div className="border-t-2 border-accent pt-5">
                <h2 className="m-0 mb-1 text-lg font-extrabold max-tab:text-[28px] max-tab:font-bold">
                  {t('news.latest')}
                </h2>
                <ul className="m-0 list-none p-0">
                  {latest.docs.map((x) => (
                    <li key={x.id} className="border-b border-line last:border-0">
                      <Link
                        href={`/yangiliklar/${x.slug}`}
                        className="group flex flex-col gap-1.5 py-4"
                      >
                        <span className="text-[13px] font-semibold text-grad uppercase">
                          {shortDate(x.publishedAt, locale) ?? formatDate(x.publishedAt)}
                        </span>
                        <span className="line-clamp-3 text-[15px] leading-[1.4] font-bold transition-colors group-hover:text-grad">
                          {cleanTitle(x.title)}
                        </span>
                        <span className="text-[13px] text-muted">
                          {t(`news.categories.${x.category}`)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/yangiliklar" className="link-more mt-1 min-h-11">
                  {t('news.allNews')} <ArrowRight />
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
