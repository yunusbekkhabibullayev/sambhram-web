import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { NewsRow } from '@/components/cards'
import { CopyLink } from '@/components/client/CopyLink'
import { RichText } from '@/components/RichText'
import { CmsImage, Crumbs } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { findBySlug, list, mediaUrl } from '@/lib/cms'
import { formatDate } from '@/lib/format'
import { toNewsItem } from '@/lib/mappers'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const n = await findBySlug('news', slug, locale)
  if (!n || n._status !== 'published') return {}
  const img = mediaUrl(n.meta?.image ?? n.cover, 'card')
  return {
    alternates: alternates(locale, `/yangiliklar/${slug}`),

    title: n.meta?.title || n.title,
    description: n.meta?.description || n.excerpt || undefined,
    openGraph: {
      type: 'article',
      publishedTime: n.publishedAt ?? undefined,
      images: img ? [img] : undefined,
    },
  }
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

  return (
    <section className="wrap pt-6 pb-16 tab:pb-24">
      <Crumbs
        items={[
          { label: t('common.home'), href: '/' },
          { label: t('nav.news'), href: '/yangiliklar' },
          { label: n.title },
        ]}
      />
      <div className="mt-6 flex flex-wrap gap-12">
        <article className="flex min-w-0 flex-[1_1_560px] flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3 text-[13px] font-bold">
            <span className="rounded-full bg-soft px-3 py-1.5">{tag}</span>
            <time dateTime={n.publishedAt ?? undefined} className="text-accent">
              {formatDate(n.publishedAt, locale)}
            </time>
          </div>
          <h1 className="h1 m-0 max-w-[860px] text-[30px] tab:text-[40px] lap:text-[44px]">
            {n.title}
          </h1>
          {n.excerpt && <p className="lead m-0">{n.excerpt}</p>}
          {mediaUrl(n.cover) && (
            <CmsImage
              media={n.cover}
              size="hero"
              className="aspect-[16/9] rounded-[24px]"
              sizes="(max-width: 1100px) 100vw, 800px"
              priority
            />
          )}
          <div className="prose-uz">
            <RichText data={n.content} />
          </div>
          {!!n.gallery?.length && (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-3">
              {n.gallery.map((g, i) => (
                <CmsImage
                  key={i}
                  media={g.image}
                  className="aspect-[4/3] rounded-[18px]"
                  sizes="33vw"
                />
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
            <span className="text-sm font-bold">{t('news.share')}</span>
            <CopyLink />
          </div>
        </article>

        {latest.docs.length > 0 && (
          <aside className="flex flex-[1_1_280px] flex-col gap-5 self-start lap:sticky lap:top-6 lap:max-w-[360px]">
            <h2 className="m-0 text-lg font-extrabold">{t('news.latest')}</h2>
            {latest.docs.map((x) => (
              <NewsRow key={x.id} n={toNewsItem(x, locale, t)} />
            ))}
            <Link href="/yangiliklar" className="btn btn-outline btn-md self-start">
              {t('news.allNews')}
            </Link>
          </aside>
        )}
      </div>
    </section>
  )
}
