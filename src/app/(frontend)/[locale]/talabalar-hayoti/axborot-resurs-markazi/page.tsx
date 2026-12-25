import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { BookShelf } from '@/components/client/BookShelf'
import { ArrowUpRight } from '@/components/icons'
import { AccentTitle, Crumbs } from '@/components/ui'
import { BOOKS } from '@/data/books'
import type { Locale } from '@/i18n/locales'
import { alternates, metaDesc } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

const NURLIB = 'https://www.nurlib.uz'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/talabalar-hayoti/axborot-resurs-markazi'),
    title: t('library.metaTitle'),
    description: metaDesc(t('library.intro')),
  }
}

/**
 * Axborot-resurs markazi: sarlavha, CMS'dagi izoh va nurlib.uz'ga kirish; pastda dasturlash
 * bo'yicha tavsiya etiladigan kitoblarning 3D javoni (BookShelf).
 */
export default async function LibraryPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale })
  const books = [...BOOKS]
    .sort((a, b) => a.year - b.year)
    .map((b) => ({ ...b, topicLabel: t(`library.topics.${b.topic}`) }))
  // Shkaladagi qo'shni yillar orasidagi farqlar ("9 yil" yorliqlari uchun)
  const years = [...new Set(books.map((b) => b.year))]
  const gaps = [...new Set(years.slice(1).map((y, i) => y - years[i]))]

  return (
    <div className="library-page pb-20 lap:pb-24">
      <section className="wrap pt-6" data-no-reveal>
        {/* Tugma matn ostida, chapda — sahifa chetida alohida "osilib" turmaydi */}
        <div className="flex max-w-[820px] flex-col items-start gap-[18px]">
          <div className="flex flex-col gap-[18px]">
            <Crumbs
              items={[
                { label: t('common.home'), href: '/' },
                { label: t('nav.life'), href: '/talabalar-hayoti' },
                { label: t('library.metaTitle') },
              ]}
            />
            <AccentTitle parts={t.raw('titles.library')} className="h1 tracking-[-0.02em]" />
            <p className="lead m-0 max-tab:text-base">{t('library.intro')}</p>
          </div>
          <a
            href={NURLIB}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-accent mt-1.5 shrink-0"
          >
            {t('library.open')}
            <ArrowUpRight size={18} />
          </a>
        </div>
      </section>

      <section className="wrap section">
        <div className="mb-10 flex max-w-[760px] flex-col gap-2.5 max-tab:mb-6">
          <span className="text-[13px] font-semibold tracking-[.12em] text-accent uppercase">
            {t('library.shelfTag')}
          </span>
          <h2 className="m-0 text-[28px] leading-[1.12] font-extrabold tracking-[-.02em] tab:text-[40px] max-tab:font-bold">
            {t('library.shelfTitle')}
          </h2>
          <p className="lead m-0 max-tab:text-base">{t('library.shelfLead')}</p>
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
