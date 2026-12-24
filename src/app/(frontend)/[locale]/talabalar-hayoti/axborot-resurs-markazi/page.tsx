import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { BookShelf } from '@/components/client/BookShelf'
import { ArrowUpRight } from '@/components/icons'
import { AccentTitle, Crumbs } from '@/components/ui'
import { BOOKS } from '@/data/books'
import type { Locale } from '@/i18n/locales'
import { getGlobal } from '@/lib/cms'
import { alternates, metaDesc } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

const NURLIB = 'https://www.nurlib.uz'

/** Talabalar hayoti → kampus ro'yxatidagi kutubxona (izohida "nurlib" bor) — matni CMS'dan */
const libraryOf = async (locale: Locale) =>
  ((await getGlobal('student-life', locale)).facilities ?? []).find((f) =>
    /nurlib/i.test(f.text ?? ''),
  )

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [t, lib] = await Promise.all([getTranslations({ locale }), libraryOf(locale)])
  return {
    alternates: alternates(locale, '/talabalar-hayoti/axborot-resurs-markazi'),
    title: t('library.metaTitle'),
    description: metaDesc(
      [lib?.text, t('library.shelfTitle')].filter(Boolean).join('. ') || undefined,
    ),
  }
}

/**
 * Axborot-resurs markazi: sarlavha, CMS'dagi izoh va nurlib.uz'ga kirish; pastda dasturlash
 * bo'yicha tavsiya etiladigan kitoblarning 3D javoni (BookShelf).
 */
export default async function LibraryPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, lib] = await Promise.all([getTranslations({ locale }), libraryOf(locale)])
  const books = [...BOOKS]
    .sort((a, b) => a.year - b.year)
    .map((b) => ({ ...b, topicLabel: t(`library.topics.${b.topic}`) }))
  // Shkaladagi qo'shni yillar orasidagi farqlar ("9 yil" yorliqlari uchun)
  const years = [...new Set(books.map((b) => b.year))]
  const gaps = [...new Set(years.slice(1).map((y, i) => y - years[i]))]

  return (
    <div className="library-page pb-20 lap:pb-24">
      <section className="wrap pt-6" data-no-reveal>
        <div className="flex flex-col gap-[18px] mid:flex-row mid:items-end mid:justify-between mid:gap-10">
          <div className="flex max-w-[820px] flex-col gap-[18px]">
            <Crumbs
              items={[
                { label: t('common.home'), href: '/' },
                { label: t('nav.life'), href: '/talabalar-hayoti' },
                { label: t('library.metaTitle') },
              ]}
            />
            <AccentTitle parts={t.raw('titles.library')} />
            {lib?.text && <p className="lead m-0 max-tab:text-base">{lib.text}</p>}
          </div>
          <a
            href={NURLIB}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-accent shrink-0 self-start mid:self-end"
          >
            {t('library.open')}
            <ArrowUpRight size={18} />
          </a>
        </div>
      </section>

      <section className="wrap section">
        <div className="mb-10 flex max-w-[760px] flex-col gap-2.5 max-tab:mb-6">
          <span className="text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
            {t('library.shelfTag')}
          </span>
          <h2 className="m-0 text-[28px] leading-[1.12] font-extrabold tracking-[-.02em] tab:text-[40px] max-tab:font-bold">
            {t('library.shelfTitle')}
          </h2>
          <p className="m-0 text-xl leading-[1.6] font-medium text-subtle max-tab:text-base max-tab:font-normal">
            {t('library.shelfLead')}
          </p>
        </div>
        <BookShelf
          books={books}
          labels={{
            shelf: t('library.shelfLabel'),
            hint: t('library.hint'),
            prev: t('library.prev'),
            next: t('library.next'),
            details: t('library.details'),
            back: t('library.back'),
            author: t('library.author'),
            year: t('library.year'),
            open: t('library.open'),
            position: t.raw('library.position'),
            gaps: Object.fromEntries(gaps.map((n) => [n, t('library.gap', { n })])),
          }}
        />
      </section>
    </div>
  )
}
