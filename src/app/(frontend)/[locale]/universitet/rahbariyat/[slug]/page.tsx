import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { ArrowRight, ChevronRight } from '@/components/icons'
import { absUrl, JsonLd } from '@/components/JsonLd'
import { CmsImage, Crumbs, MaskWords } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { findBySlug, list, mediaUrl } from '@/lib/cms'
import { alternates, clip, metaDesc, serverURL } from '@/lib/seo'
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

  // Qidiruv tizimlari uchun: shaxs (lavozim, ilmiy daraja va rasm — sahifadagi ma'lumot)
  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: l.name,
    jobTitle: l.position || undefined,
    description: l.degree || undefined,
    image: absUrl(serverURL, mediaUrl(l.photo)),
    url: `${serverURL}/${locale}/universitet/rahbariyat/${slug}`,
    worksFor: {
      '@type': 'CollegeOrUniversity',
      name: t('meta.siteName'),
      url: `${serverURL}/${locale}`,
    },
  }

  return (
    <>
      <JsonLd data={personLd} />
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
            // Telefonda yil tepada, lavozim ostida to'liq kenglikda
            className={`${className} grid-cols-[150px_minmax(0,1fr)] gap-5 border-t border-line py-[13px] max-tab:grid-cols-1 max-tab:gap-1`}
          >
            <span
              className={`text-[15px] font-bold whitespace-nowrap tabular-nums ${isCurrent ? 'text-grad' : 'text-subtle'}`}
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

/** Bo'lim sarlavhasi — xodim sahifasidagi kabi */
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="m-0 text-[22px] leading-[1.2] font-extrabold tracking-[-.02em] max-tab:text-[28px] max-tab:font-bold lap:text-[28px]">
      {children}
    </h2>
  )
}

/**
 * Rahbar sahifasi (xodim sahifasi shablonida): tepada portret va yonida lavozim, ism, daraja,
 * qabul kunlari va biografiya boshi; pastda biografiya davomi, vazifalar, mehnat faoliyati.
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
  // Daraja qisqa ma'lumotda ham yozilgan bo'lsa, telefonda pushti blok takrorlanmaydi
  const degreeInBio = !!l.degree && !!bio[0]?.includes(l.degree)

  return (
    // leader-page: telefonda oq fon va yengil qalinlik (globals.css)
    <div className="leader-page flex flex-col pb-4">
      <section className="wrap flex items-center justify-between gap-4 pt-6">
        <Crumbs
          items={[
            { label: t('common.home'), href: '/' },
            { label: t('nav.about'), href: '/universitet' },
            { label: t('about.leadership'), href: '/universitet#rahbariyat' },
            { label: l.name },
          ]}
        />
        <Link
          href="/universitet#rahbariyat"
          className="inline-flex flex-none items-center gap-2 text-[15px] font-bold text-grad max-tab:hidden"
        >
          <ArrowRight size={18} className="rotate-180" />
          {t('about.leadership')}
        </Link>
      </section>

      {/* Asosiy qism (xodim sahifasi bilan bir xil): portret va yonida lavozim, ism, daraja, qabul kunlari */}
      <section className="wrap grid gap-6 pt-6 tab:grid-cols-[minmax(0,300px)_minmax(0,1fr)] tab:gap-10 tab:pt-8 lap:grid-cols-[420px_minmax(0,1fr)] lap:gap-16">
        <div
          data-no-reveal
          className="img-reveal img-zoom relative aspect-[4/5] overflow-hidden bg-soft max-tab:-mx-4 max-tab:aspect-square"
        >
          <CmsImage
            media={l.photo}
            label={l.name}
            className={`absolute inset-0 ${portrait ? '[&_img]:object-[50%_20%]' : '[&_img]:object-[46%_40%]'}`}
            sizes="420px"
            priority
          />
        </div>
        <div className="flex min-w-0 flex-col gap-4 lap:gap-5 lap:pt-2">
          {l.position && (
            <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
              {l.position}
            </span>
          )}
          <h1 className="m-0 text-[30px] leading-[1.12] font-extrabold tracking-[-.02em] max-tab:text-[28px] max-tab:font-bold tab:text-[40px] tab:max-lap:text-[32px] [overflow-wrap:break-word] lap:text-[56px] lap:leading-[1.05] lap:tracking-[-.025em]">
            <MaskWords text={l.name} />
          </h1>
          {l.degree && (
            <div className={`flex flex-wrap gap-2 ${degreeInBio ? 'max-tab:hidden' : ''}`}>
              <span className="rounded-lg bg-accent/8 px-3 py-2 text-sm font-bold max-tab:text-[13px]">
                <span className="text-grad">{l.degree}</span>
              </span>
            </div>
          )}
          {l.receptionHours && (
            <dl className="m-0 mt-2 flex flex-col gap-1.5 border-y border-line py-5 lap:mt-4 lap:py-7">
              <dt className="text-sm text-subtle max-tab:text-[13px]">
                {t('about.reception').replace(/:\s*$/, '')}
              </dt>
              <dd className="m-0 text-xl font-bold tabular-nums max-tab:text-base max-tab:font-semibold! lap:text-2xl">
                {l.receptionHours}
              </dd>
            </dl>
          )}
          {bio[0] && (
            <p className="text-long m-0 max-w-[720px] text-lg leading-[1.7] text-muted max-tab:text-base">
              {bio[0]}
            </p>
          )}
        </div>
      </section>

      {/* Bo'limlar: biografiya davomi, vazifalar, mehnat faoliyati */}
      {(bio.length > 1 || !!l.responsibilities?.length || total > 0) && (
        <section className="wrap flex flex-col gap-12 pt-12 lap:gap-[72px] lap:pt-[88px]">
          <div className="flex max-w-[900px] flex-col gap-12 lap:gap-[72px]">
            {bio.length > 1 && (
              <section className="flex flex-col gap-4 lap:gap-5">
                <SectionTitle>{t('about.biography')}</SectionTitle>
                {bio.slice(1).map((x, i) => (
                  <p
                    key={i}
                    className="text-long m-0 text-lg leading-[1.75] text-ink/85 max-tab:text-base max-tab:leading-[1.7]"
                  >
                    {x}
                  </p>
                ))}
              </section>
            )}
            {!!l.responsibilities?.length && (
              <section className="flex flex-col gap-4 lap:gap-5">
                <SectionTitle>{t('about.responsibilities')}</SectionTitle>
                <ul className="m-0 flex list-none flex-col gap-4 p-0">
                  {l.responsibilities.map((r, i) => (
                    <li
                      key={r.id ?? i}
                      className="flex gap-3.5 text-lg leading-[1.6] text-ink max-tab:text-base"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[11px] size-1.5 flex-none rounded-full bg-accent max-tab:mt-[10px]"
                      />
                      {r.text}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {total > 0 && (
              <section className="flex flex-col gap-3">
                <SectionTitle>{t('about.career')}</SectionTitle>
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
                    className="group/more flex cursor-pointer items-center gap-1.5 self-start pt-1 text-[15px] font-bold text-grad peer-checked:[&_.less]:inline peer-checked:[&_.more]:hidden peer-checked:[&_svg]:-rotate-90 peer-focus-visible:rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent"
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
      )}

      {/* Boshqa rahbarlar: kichik portret, ism, lavozim */}
      {others.length > 0 && (
        <section className="wrap section">
          <div className="flex flex-col gap-7 border-t border-line pt-14">
            <div className="flex flex-col gap-3">
              <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                {t('about.leadership')}
              </span>
              <h2 className="m-0 text-[34px] leading-[1.2] font-extrabold tracking-[-.015em] text-ink max-tab:text-[28px] max-tab:font-bold">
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
                      className="h-[88px] w-[72px] [&_img]:object-[50%_20%]"
                      sizes="72px"
                    />
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="self-start text-[15px] leading-[1.3] font-bold text-ink group-hover:text-grad group-focus-visible:text-grad">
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
