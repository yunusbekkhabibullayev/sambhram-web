import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { SearchIcon } from '@/components/icons'
import { PageHero } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { list } from '@/lib/cms'
import { alternates } from '@/lib/seo'

// Natija URL parametrlariga (?turkum, ?sahifa, ?q) bog'liq — har so'rovda yaratiladi
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<{ q?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/qidiruv'),
    title: t.raw('titles.search').join(''),
    robots: { index: false },
  }
}

const hrefFor = (collection: string, slug?: string | null) =>
  collection === 'news' && slug
    ? `/yangiliklar/${slug}`
    : collection === 'programs' && slug
      ? `/talim/${slug}`
      : '/ochiq-malumotlar'

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const q = ((await searchParams).q ?? '').trim().slice(0, 100)
  const t = await getTranslations({ locale })

  const results =
    q.length >= 2
      ? (
          await list('search', locale, {
            where: { title: { like: q } },
            sort: '-priority',
            limit: 50,
            depth: 0,
          })
        ).docs
      : []

  return (
    <>
      <PageHero
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: (t.raw('titles.search') as string[]).join('') },
        ]}
        parts={t.raw('titles.search')}
      >
        <form
          action={`/${locale}/qidiruv`}
          method="get"
          role="search"
          className="flex w-full max-w-[520px] gap-2"
        >
          <label htmlFor="q" className="sr-only">
            {t('search.placeholder')}
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder={t('search.placeholder')}
            className="input flex-1 bg-white outline-none"
          />
          <button
            type="submit"
            className="btn btn-accent h-[52px] w-[52px] cursor-pointer p-0"
            aria-label={t('search.placeholder')}
          >
            <SearchIcon />
          </button>
        </form>
      </PageHero>

      <section className="wrap section">
        {q.length < 2 ? (
          <p className="m-0 text-lg text-muted lap:text-xl">{t('search.hint')}</p>
        ) : (
          <>
            <p className="mt-0 mb-6 text-lg font-semibold lap:text-xl" role="status">
              {t('search.results', { q, count: results.length })}
            </p>
            {results.length === 0 ? (
              <p className="m-0 rounded-[20px] bg-soft p-8 text-lg text-muted lap:text-xl">
                {t('search.empty')}
              </p>
            ) : (
              <ul className="m-0 flex list-none flex-col p-0">
                {results.map((r) => {
                  const col = r.doc.relationTo
                  return (
                    <li key={r.id} className="border-b border-line">
                      <Link
                        href={hrefFor(col, r.slug)}
                        className="flex flex-col gap-1 px-1 py-[18px]"
                      >
                        <span className="text-xs font-semibold text-accent uppercase">
                          {t(`search.types.${col}`)}
                        </span>
                        <span className="text-base font-semibold">{r.title}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </>
        )}
      </section>
    </>
  )
}
