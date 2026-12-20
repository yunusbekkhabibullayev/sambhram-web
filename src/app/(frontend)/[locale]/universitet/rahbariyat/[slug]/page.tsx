import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { ChevronRight } from '@/components/icons'
import { CmsImage, Crumbs } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { findBySlug, list } from '@/lib/cms'
import { alternates, clip, metaDesc } from '@/lib/seo'
import type { Leader } from '@/payload-types'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const l = await findBySlug('leaders', slug, locale)
  if (!l) return {}
  return {
    alternates: alternates(locale, `/universitet/rahbariyat/${slug}`),
    title: { absolute: clip(`${l.name} — ${l.position}`, 65) ?? l.name },
    description: metaDesc(l.bio?.split('\n')[0] || l.position),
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
  const career = l.career ?? []

  return (
    <>
      <DesktopLeader
        t={t}
        leader={l}
        bio={bio}
        olderCareer={career.slice(0, -6)}
        recentCareer={career.slice(-6)}
        others={others}
      />
    </>
  )
}

type Tr = Awaited<ReturnType<typeof getTranslations>>
type CareerItem = NonNullable<Leader['career']>[number]

/** Davr oxiridagi "h.v." (hozirgi vaqt) qisqartmasini sahifa tilida ko'rsatadi */
const periodText = (period: string, t: Tr) => period.replace(/h\.\s?v\.?$/i, t('about.dPresent'))

/** Kompyuterdagi mehnat faoliyati qatorlari: yil, matn; hozirgi lavozim qizil */
function DesktopCareerRows({
  items,
  current,
  t,
  className = 'grid',
}: {
  items: CareerItem[]
  current?: string | null
  t: Tr
  className?: string
}) {
  return (
    <>
      {items.map((c, i) => {
        const isCurrent = !!c.id && c.id === current
        return (
          <li
            key={c.id ?? i}
            className={`${className} grid-cols-[150px_minmax(0,1fr)] gap-5 border-t border-line py-[13px]`}
          >
            <span
              className={`text-[15px] font-extrabold whitespace-nowrap tabular-nums ${isCurrent ? 'text-accent' : 'text-subtle'}`}
            >
              {periodText(c.period, t)}
            </span>
            <span className={`text-base leading-normal text-ink ${isCurrent ? 'font-bold' : ''}`}>
              {c.text}
            </span>
          </li>
        )
      })}
    </>
  )
}

/** Bo'lim belgisi: qizil chiziq va katta harfli nom */
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="m-0 flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
      <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
      {children}
    </h2>
  )
}

/**
 * Kompyuterdagi rahbar sahifasi (≥1101px): chapda baland rasm (ustida lavozim, ism, daraja va
 * qabul kunlari), sahifa aylanganda joyida qoladi; o'ngda biografiya, vazifalar, mehnat faoliyati.
 */
function DesktopLeader({
  t,
  leader: l,
  bio,
  olderCareer,
  recentCareer,
  others,
}: {
  t: Tr
  leader: Leader
  bio: string[]
  olderCareer: CareerItem[]
  recentCareer: CareerItem[]
  others: Leader[]
}) {
  const total = olderCareer.length + recentCareer.length
  const current = recentCareer[recentCareer.length - 1]?.id
  const photo = typeof l.photo === 'object' ? l.photo : null
  const portrait = !!photo?.width && !!photo?.height && photo.width < photo.height

  return (
    <div className="flex flex-col">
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

      <section className="wrap grid items-start gap-10 pt-7 lap:grid-cols-[540px_minmax(0,1fr)] lap:gap-16">
        {/* Chap: baland rasm, pastida qorong'i o'tish va ma'lumot; aylanganda joyida qoladi */}
        <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-soft max-lap:mx-auto max-lap:w-full max-lap:max-w-[520px] lap:sticky lap:top-6 lap:aspect-auto lap:h-[min(820px,calc(100vh-48px))] lap:min-h-[560px]">
          <CmsImage
            media={l.photo}
            label={t('common.photo')}
            className={`absolute inset-0 ${portrait ? '[&_img]:object-[50%_20%]' : '[&_img]:object-[46%_40%]'}`}
            sizes="540px"
            priority
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[58%] bg-linear-to-b from-transparent to-ink/90"
          />
          <div className="absolute inset-x-9 bottom-[34px] flex flex-col gap-2.5 text-white">
            {l.position && (
              <span className="mb-1 max-w-[440px] border-l-[3px] border-accent-bright pl-3 text-[17px] leading-snug font-semibold text-white">
                {l.position}
              </span>
            )}
            <h1 className="m-0 text-[28px] tab:text-[40px] leading-[1.1] font-extrabold tracking-[-.02em] text-balance">
              {l.name}
            </h1>
            {l.degree && <p className="m-0 text-[17px] leading-normal text-white/80">{l.degree}</p>}
            {l.receptionHours && (
              <p className="m-0 mt-2 flex flex-col gap-1 text-[15px] leading-normal tabular-nums">
                <b className="text-xs font-bold tracking-[.1em] text-white/70 uppercase">
                  {t('about.reception').replace(/:\s*$/, '')}
                </b>
                <span>{l.receptionHours}</span>
              </p>
            )}
          </div>
        </div>

        {/* O'ng: bo'limlar */}
        <div className="flex min-w-0 flex-col gap-12 pt-2">
          {bio.length > 0 && (
            <section className="flex flex-col gap-4">
              <Eyebrow>{t('about.biography')}</Eyebrow>
              {bio.map((x, i) => (
                <p
                  key={i}
                  className={`m-0 text-[19px] leading-[1.7] ${i === 0 ? 'text-ink' : 'text-muted'}`}
                >
                  {x}
                </p>
              ))}
            </section>
          )}
          {!!l.responsibilities?.length && (
            <section className="flex flex-col gap-[18px]">
              <Eyebrow>{t('about.responsibilities')}</Eyebrow>
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {l.responsibilities.map((r, i) => (
                  <li key={r.id ?? i} className="flex gap-3.5 text-[19px] leading-[1.6] text-ink">
                    <span
                      aria-hidden="true"
                      className="mt-[13px] size-1.5 flex-none rounded-full bg-accent"
                    />
                    {r.text}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {total > 0 && (
            <section className="flex flex-col gap-3">
              <Eyebrow>{t('about.career')}</Eyebrow>
              {olderCareer.length > 0 && (
                <input
                  id="d-career-all"
                  type="checkbox"
                  className="peer sr-only"
                  aria-label={t('about.mShowAll', { count: total })}
                />
              )}
              <ol className="m-0 flex list-none flex-col p-0 peer-checked:[&>.older]:grid">
                {olderCareer.length > 0 && (
                  <DesktopCareerRows items={olderCareer} t={t} className="older hidden" />
                )}
                <DesktopCareerRows items={recentCareer} current={current} t={t} />
              </ol>
              {olderCareer.length > 0 && (
                <label
                  htmlFor="d-career-all"
                  aria-hidden="true"
                  className="group/more flex cursor-pointer items-center gap-1.5 self-start pt-1 text-[15px] font-bold text-accent peer-checked:[&_.less]:inline peer-checked:[&_.more]:hidden peer-checked:[&_svg]:-rotate-90 peer-focus-visible:rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent"
                >
                  <span className="more">{t('about.mShowAll', { count: total })}</span>
                  <span className="less hidden">{t('about.mLess')}</span>
                  <ChevronRight
                    size={16}
                    className="rotate-90 transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                  />
                </label>
              )}
            </section>
          )}
        </div>
      </section>

      {/* Boshqa rahbarlar: kichik portret, ism, lavozim */}
      {others.length > 0 && (
        <section className="wrap section">
          <div className="flex flex-col gap-7 border-t border-line pt-14">
            <div className="flex flex-col gap-3">
              <span className="flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
                <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                {t('about.leadership')}
              </span>
              <h2 className="m-0 text-[34px] leading-[1.2] font-extrabold tracking-[-.015em] text-ink">
                {t('about.otherLeaders')}
              </h2>
            </div>
            <ul className="m-0 grid list-none gap-5 p-0 tab:grid-cols-2 tab:gap-6 lap:grid-cols-4">
              {others.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/universitet/rahbariyat/${o.slug}`}
                    className="group grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3.5"
                  >
                    <CmsImage
                      media={o.photo}
                      label={t('common.photo')}
                      className="h-[88px] w-[72px] rounded-[14px] [&_img]:object-[50%_20%]"
                      sizes="72px"
                    />
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="text-[15px] leading-[1.3] font-extrabold text-ink decoration-2 underline-offset-4 group-hover:underline">
                        {o.name}
                      </span>
                      {o.position && (
                        <span className="text-[13px] leading-[1.4] text-subtle">{o.position}</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  )
}
