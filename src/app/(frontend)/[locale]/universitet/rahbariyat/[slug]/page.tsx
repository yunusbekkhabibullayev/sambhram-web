import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { CheckIcon } from '@/components/icons'
import { CmsImage, Crumbs } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { findBySlug, list } from '@/lib/cms'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const l = await findBySlug('leaders', slug, locale)
  if (!l) return {}
  return {
    alternates: alternates(locale, `/universitet/rahbariyat/${slug}`),
    title: `${l.name} — ${l.position}`,
    description: l.bio?.split('\n')[0] || l.position,
  }
}

/** Rahbar sahifasi: chapda portret, o'ngda lavozim, biografiya, mehnat faoliyati va vazifalar. */
export default async function LeaderPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const [t, l, all] = await Promise.all([
    getTranslations({ locale }),
    findBySlug('leaders', slug, locale),
    list('leaders', locale, { sort: 'order' }),
  ])
  if (!l) notFound()
  const bio = (l.bio ?? '')
    .split(/\n\s*\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  const others = all.docs.filter((x) => x.id !== l.id)

  return (
    <>
      <section className="wrap pt-6">
        <Crumbs
          items={[
            { label: t('common.home'), href: '/' },
            { label: t('nav.about'), href: '/universitet' },
            { label: t('about.leadership'), href: '/universitet#rahbariyat' },
            { label: l.name },
          ]}
        />
      </section>

      <section className="wrap grid items-start gap-8 pt-6 lap:grid-cols-[400px_1fr] lap:gap-14">
        <CmsImage
          media={l.photo}
          label={t('common.photo')}
          className="aspect-[4/5] rounded-[28px] lap:sticky lap:top-6"
          sizes="(max-width: 1100px) 100vw, 400px"
          priority
        />
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <span className="self-start rounded-full bg-accent px-3.5 py-2 text-xs font-bold text-white">
              {l.position}
            </span>
            <h1 className="h1">{l.name}</h1>
            {l.degree && (
              <p className="m-0 text-lg font-semibold text-muted lap:text-xl">{l.degree}</p>
            )}
            {l.receptionHours && (
              <p className="m-0 text-base tab:text-lg">
                <span className="font-bold">{t('about.reception')}</span> {l.receptionHours}
              </p>
            )}
          </div>

          {bio.length > 0 && (
            <div className="flex flex-col gap-4">
              <h2 className="m-0 text-2xl font-bold">{t('about.biography')}</h2>
              {bio.map((x, i) => (
                <p key={i} className="m-0 text-lg leading-[1.7] text-body lap:text-xl">
                  {x}
                </p>
              ))}
            </div>
          )}

          {!!l.responsibilities?.length && (
            <div className="flex flex-col gap-4 rounded-3xl bg-soft p-6 tab:p-8">
              <h2 className="m-0 text-2xl font-bold">{t('about.responsibilities')}</h2>
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {l.responsibilities.map((r, i) => (
                  <li key={r.id ?? i} className="flex gap-3 text-lg leading-[1.6] lap:text-xl">
                    <CheckIcon size={18} className="mt-1 flex-none text-accent" />
                    {r.text}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!!l.career?.length && (
            <div className="flex flex-col gap-4">
              <h2 className="m-0 text-2xl font-bold">{t('about.career')}</h2>
              <ol className="m-0 flex list-none flex-col p-0">
                {l.career.map((c, i) => (
                  <li
                    key={c.id ?? i}
                    className="grid gap-1 border-b border-line py-3.5 last:border-0 tab:grid-cols-[130px_1fr] tab:gap-5"
                  >
                    <span className="font-extrabold text-accent">{c.period}</span>
                    <span className="text-[15px] leading-[1.6] text-body">{c.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      {others.length > 0 && (
        <section className="wrap section">
          <h2 className="h2s mb-6">{t('about.otherLeaders')}</h2>
          <div className="grid grid-cols-2 gap-4 tab:grid-cols-4">
            {others.map((o) => (
              <Link
                key={o.id}
                href={`/universitet/rahbariyat/${o.slug}`}
                className="group flex flex-col gap-2"
              >
                <CmsImage
                  media={o.photo}
                  label={t('common.photo')}
                  className="aspect-[4/5] rounded-[20px]"
                  sizes="(max-width: 720px) 50vw, 25vw"
                />
                <span className="text-[15px] leading-snug font-bold transition-colors group-hover:text-accent">
                  {o.name}
                </span>
                <span className="text-[13px] leading-normal text-muted">{o.position}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
