import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { SearchIcon } from '@/components/icons'
import { CmsImage, PageHero } from '@/components/ui'
import { STAFF, staffSlug } from '@/data/staff'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { foldUz, searchVariants } from '@/lib/alphabet'
import { list } from '@/lib/cms'
import { cleanTitle, shortDate } from '@/lib/format'
import { alternates } from '@/lib/seo'

// Natija URL parametrlariga (?turkum, ?sahifa, ?q) bog'liq — har so'rovda yaratiladi
export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ q?: string; sahifa?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/qidiruv'),
    title: t.raw('titles.search').join(''),
    robots: { index: false },
  }
}

const PER_PAGE = 10

/** Solishtirish uchun: kichik harf, tutuq belgisi, nuqta, bo'shliq va chiziqchasiz ("B.Tech IT" → "btechit") */
const norm = (v?: string | null) => foldUz(v ?? '').replace(/[‘’'`ʻʼ.\s-]/g, '')

/** Qidiruv indeksida yo'q bo'limlar: yo'nalish kodi, professor-o'qituvchilar va rahbariyat */
type Extra = { key: string; href: string; type: string; title: string; sub?: string }

const hrefFor = (collection: string, slug?: string | null) =>
  collection === 'news' && slug
    ? `/yangiliklar/${slug}`
    : collection === 'programs' && slug
      ? `/talim/${slug}`
      : '/ochiq-malumotlar'

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const sp = await searchParams
  const q = (sp.q ?? '').trim().slice(0, 100)
  const page = Math.max(1, Number.parseInt(sp.sahifa ?? '1', 10) || 1)
  const t = await getTranslations({ locale })

  const found =
    q.length >= 2
      ? await list('search', locale, {
          // Yangi alifboda yozilgan so'rov ham (öqituvçi → o‘qituvchi) topiladi
          where: { or: searchVariants(q).map((v) => ({ title: { like: v } })) },
          sort: '-priority',
          limit: PER_PAGE,
          page,
          depth: 0,
        })
      : null
  const results = found?.docs ?? []
  const totalPages = found?.totalPages ?? 0

  // Indeks faqat sarlavha bo'yicha izlaydi: yo'nalish kodi (MBA, BBA), xodim va rahbarlar shu yerda qo'shiladi
  const extras: Extra[] = []
  const programDegree = new Map<string, string>()
  if (q.length >= 2) {
    const nq = norm(q)
    const has = (...v: (string | null | undefined)[]) => v.some((x) => norm(x).includes(nq))
    const [programs, leaders] = await Promise.all([
      list('programs', locale, { limit: 100, depth: 0 }),
      list('leaders', locale, { limit: 100, depth: 0 }),
    ])
    for (const p of programs.docs) {
      if (p.slug && p.degree) programDegree.set(p.slug, p.degree)
      // Nomi bo'yicha topilgani indeks natijalarida bor — bu yerda faqat kodi bo'yicha topilgani
      if (p.slug && !has(p.title) && has(p.degree))
        extras.push({
          key: `p-${p.slug}`,
          href: `/talim/${p.slug}`,
          type: t('search.types.programs'),
          title: `${p.title} (${p.degree})`,
        })
    }
    for (const l of leaders.docs)
      if (l.slug && has(l.name, l.position, l.degree))
        extras.push({
          key: `l-${l.slug}`,
          href: `/universitet/rahbariyat/${l.slug}`,
          type: t('search.types.leaders'),
          title: l.name,
          sub: l.position ?? undefined,
        })
    for (const m of STAFF) {
      const position =
        m.detail?.position?.[locale] ?? (m.role ? t(`staff.roles.${m.role}`) : undefined)
      if (has(m.name, position, m.detail?.field?.[locale]))
        extras.push({
          key: `s-${m.name}`,
          href: `/universitet/xodimlar/${staffSlug(m.name)}`,
          type: t('search.types.staff'),
          title: m.name,
          sub: position,
        })
    }
  }
  const total = (found?.totalDocs ?? 0) + extras.length
  // Qo'shimcha natijalar birinchi sahifada, indeks natijalaridan oldin
  const shownExtras = page === 1 ? extras : []

  // Yangilik natijalari uchun rasm, sana, turkum va qisqa matn — yangiliklarning o'zidan olinadi
  const newsSlugs = results
    .filter((r) => r.doc.relationTo === 'news' && r.slug)
    .map((r) => r.slug as string)
  const newsDocs = newsSlugs.length
    ? (
        await list('news', locale, {
          where: { slug: { in: newsSlugs } },
          limit: newsSlugs.length,
          depth: 1,
        })
      ).docs
    : []
  const newsBySlug = new Map(newsDocs.map((n) => [n.slug, n]))

  const href = (p: number) => {
    const s = new URLSearchParams({ q })
    if (p > 1) s.set('sahifa', String(p))
    return `/qidiruv?${s.toString()}`
  }
  // Sahifa raqamlari: 1, oxirgi va joriy ±1; oraliqlar "…"
  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  )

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
            className="input flex-1 bg-paper outline-none"
          />
          <button
            type="submit"
            className="btn btn-accent w-12 cursor-pointer p-0"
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
              {t('search.results', { q, count: total })}
            </p>
            {results.length === 0 && shownExtras.length === 0 ? (
              <p className="m-0 rounded-[10px] bg-soft p-8 text-lg text-muted lap:text-xl">
                {t('search.empty')}
              </p>
            ) : (
              <ul className="m-0 flex list-none flex-col border-t border-line p-0">
                {shownExtras.map((x) => (
                  <li key={x.key} className="border-b border-line">
                    <Link href={x.href} className="group flex min-w-0 flex-col gap-2 py-6">
                      <span className="text-[13px] font-semibold tracking-[.02em] text-subtle uppercase">
                        <span className="text-grad">{x.type}</span>
                      </span>
                      <span className="text-[19px] leading-[1.35] font-bold [overflow-wrap:anywhere] transition-colors duration-150 ease-out group-hover:text-grad">
                        {x.title}
                      </span>
                      {x.sub && <span className="text-base leading-[1.6] text-muted">{x.sub}</span>}
                    </Link>
                  </li>
                ))}
                {results.map((r) => {
                  const col = r.doc.relationTo
                  const n = col === 'news' && r.slug ? newsBySlug.get(r.slug) : undefined
                  const type = n ? t(`news.categories.${n.category}`) : t(`search.types.${col}`)
                  const date = n ? shortDate(n.publishedAt, locale) : null
                  return (
                    <li key={r.id} className="border-b border-line">
                      <Link
                        href={hrefFor(col, r.slug)}
                        className={`group grid items-center gap-6 py-6 ${n?.cover ? 'tab:grid-cols-[200px_minmax(0,1fr)]' : ''}`}
                      >
                        {n?.cover && (
                          <CmsImage
                            media={n.cover}
                            label={cleanTitle(n.title)}
                            className="aspect-[4/3] max-tab:hidden [&_img]:transition-transform [&_img]:duration-300 group-hover:[&_img]:scale-[1.03]"
                            sizes="200px"
                          />
                        )}
                        <span className="flex min-w-0 flex-col gap-2">
                          <span className="text-[13px] font-semibold tracking-[.02em] text-subtle uppercase">
                            <span className="text-grad">{type}</span>
                            {date && <> · {date}</>}
                          </span>
                          <span className="text-[19px] leading-[1.35] font-bold [overflow-wrap:anywhere] transition-colors duration-150 ease-out group-hover:text-grad">
                            {cleanTitle(n?.title ?? r.title)}
                            {col === 'programs' && r.slug && programDegree.has(r.slug) && (
                              <> ({programDegree.get(r.slug)})</>
                            )}
                          </span>
                          {n?.excerpt && (
                            <span className="line-clamp-2 text-base leading-[1.6] text-muted">
                              {cleanTitle(n.excerpt)}
                            </span>
                          )}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
            {totalPages > 1 && (
              <nav
                aria-label={t('news.pages')}
                className="mt-10 grid grid-cols-[1fr_auto_1fr] items-center"
              >
                {page > 1 ? (
                  <Link
                    href={href(page - 1)}
                    className="justify-self-start text-[15px] font-bold text-ink transition-colors duration-150 ease-out hover:text-grad"
                  >
                    ← {t('news.prev')}
                  </Link>
                ) : (
                  <span className="justify-self-start text-[15px] font-bold text-subtle/60">
                    ← {t('news.prev')}
                  </span>
                )}
                <div className="flex items-center gap-2">
                  {pageNums.map((p, i) => (
                    <span key={p} className="flex items-center gap-2">
                      {i > 0 && p - pageNums[i - 1] > 1 && (
                        <span aria-hidden="true" className="w-6 text-center font-bold text-subtle">
                          …
                        </span>
                      )}
                      <Link
                        href={href(p)}
                        aria-current={p === page ? 'page' : undefined}
                        className={`flex h-11 min-w-11 items-center justify-center rounded-[10px] px-2 text-[15px] font-bold tabular-nums transition-colors duration-150 ease-out ${p === page ? 'bg-grad text-white' : 'border border-line hover:border-ink/40'}`}
                      >
                        {p}
                      </Link>
                    </span>
                  ))}
                </div>
                {page < totalPages ? (
                  <Link
                    href={href(page + 1)}
                    className="justify-self-end text-[15px] font-bold text-grad transition-colors duration-150 ease-out hover:text-ink"
                  >
                    {t('news.next')} →
                  </Link>
                ) : (
                  <span className="justify-self-end text-[15px] font-bold text-subtle/60">
                    {t('news.next')} →
                  </span>
                )}
              </nav>
            )}
          </>
        )}
      </section>
    </>
  )
}
