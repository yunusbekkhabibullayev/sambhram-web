import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { Cover } from '@/components/BookCover'
import { ArrowUpRight, ChevronLeft, ChevronRight } from '@/components/icons'
import { Crumbs } from '@/components/ui'
import { BOOKS } from '@/data/books'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; kitob: string }> }

const BASE = '/talabalar-hayoti/axborot-resurs-markazi'
const NURLIB = 'https://www.nurlib.uz'

/** Javondagi tartib (nashr yili bo'yicha) — oldingi/keyingi kitob shu tartibda */
const ordered = () => [...BOOKS].sort((a, b) => a.year - b.year)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, kitob } = await params
  const book = BOOKS.find((b) => b.id === kitob)
  if (!book) return {}
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, `${BASE}/${book.id}`),
    title: `${book.title} — ${t('library.metaTitle')}`,
    description: `${book.title} — ${book.authors}, ${book.year}. ${t('library.topics.' + book.topic)}.`,
  }
}

/**
 * Kitobning alohida sahifasi: chapda mavzu, nom, muallif, birinchi nashr yili, nurlib.uz va javonga
 * qaytish tugmalari, oldingi/keyingi kitob; o'ngda katta muqova. Telefonda muqova tepada.
 */
export default async function BookPage({ params }: Props) {
  const { locale, kitob } = await params
  setRequestLocale(locale)
  const books = ordered()
  const i = books.findIndex((b) => b.id === kitob)
  if (i < 0) notFound()
  const book = books[i]
  const prev = books[i - 1]
  const next = books[i + 1]
  const t = await getTranslations({ locale })
  const position = (t.raw('library.position') as string)
    .replace('{n}', String(i + 1).padStart(2, '0'))
    .replace('{total}', String(books.length).padStart(2, '0'))
  const shelf = `${BASE}?kitob=${book.id}`

  return (
    <div className="pb-20 lap:pb-24">
      <section className="wrap pt-6" data-no-reveal>
        <Crumbs
          items={[
            { label: t('common.home'), href: '/' },
            { label: t('nav.life'), href: '/talabalar-hayoti' },
            { label: t('library.metaTitle'), href: BASE },
            { label: book.title },
          ]}
        />
      </section>

      <section className="wrap section grid items-center gap-16 mid:grid-cols-[minmax(0,1fr)_auto] max-mid:gap-10">
        <div className="flex min-w-0 flex-col items-start max-mid:order-2 max-mid:items-center max-mid:text-center">
          <span className="text-[13px] font-semibold tracking-[.12em] text-subtle uppercase max-tab:text-[11px]">
            {t(`library.topics.${book.topic}`)}
          </span>
          <h1
            lang="en"
            className="mt-4 mb-0 text-[clamp(36px,6.2vw,88px)] leading-[0.98] font-extrabold tracking-[-.035em] text-balance text-grad"
          >
            {book.title}
          </h1>
          <p className="mt-6 mb-0 max-w-[520px] text-lg leading-[1.6] text-muted max-tab:text-base">
            <span className="text-subtle">{t('library.author')}:</span>{' '}
            <span lang="en" className="font-semibold text-ink">
              {book.authors}
            </span>
            <br />
            <span className="text-subtle">{t('library.year')}:</span>{' '}
            <span className="font-semibold text-ink tabular-nums">{book.year}</span>
          </p>
          <div className="mt-8 flex flex-wrap gap-3 max-mid:justify-center">
            <a href={NURLIB} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
              {t('library.open')}
              <ArrowUpRight size={18} />
            </a>
            <Link href={shelf} className="btn btn-outline">
              <ChevronLeft size={18} />
              {t('library.back')}
            </Link>
          </div>
          {/* Javonga qaytmasdan oldingi/keyingi kitobga o'tish */}
          <nav aria-label={t('library.shelfLabel')} className="mt-8 flex items-center gap-4">
            {prev ? (
              <Link
                href={`${BASE}/${prev.id}`}
                aria-label={`${t('library.prev')}: ${prev.title}`}
                className="arrow-btn size-11"
              >
                <ChevronLeft size={18} />
              </Link>
            ) : (
              <span aria-hidden="true" className="arrow-btn pointer-events-none size-11 opacity-40">
                <ChevronLeft size={18} />
              </span>
            )}
            <span className="min-w-[4.5ch] text-center text-sm text-subtle tabular-nums">
              {position}
            </span>
            {next ? (
              <Link
                href={`${BASE}/${next.id}`}
                aria-label={`${t('library.next')}: ${next.title}`}
                className="arrow-btn size-11"
              >
                <ChevronRight size={18} />
              </Link>
            ) : (
              <span aria-hidden="true" className="arrow-btn pointer-events-none size-11 opacity-40">
                <ChevronRight size={18} />
              </span>
            )}
          </nav>
        </div>
        <div
          lang="en"
          className="aspect-[2/3] w-(--bw) shadow-(--shadow-4) [--bw:min(330px,28vw)] max-mid:order-1 max-mid:mx-auto max-mid:[--bw:min(56vw,240px)]"
        >
          <Cover book={book} />
        </div>
      </section>
    </div>
  )
}
