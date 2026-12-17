import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { CheckIcon, ChevronRight } from '@/components/icons'
import { CmsImage, Crumbs } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locales'
import { findBySlug, list } from '@/lib/cms'
import { alternates } from '@/lib/seo'
import type { Leader } from '@/payload-types'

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
  const career = l.career ?? []
  const SHOW = 5
  const olderCareer = career.slice(0, -SHOW)
  const recentCareer = career.slice(-SHOW)

  return (
    <>
      <MobileLeader
        t={t}
        leader={l}
        bio={bio}
        olderCareer={olderCareer}
        recentCareer={recentCareer}
        others={others}
      />
      <DesktopLeader
        t={t}
        leader={l}
        bio={bio}
        olderCareer={career.slice(0, -6)}
        recentCareer={career.slice(-6)}
        others={others}
      />
      {/* Planshet */}
      <div className="max-tab:hidden lap:hidden">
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
            className="aspect-[4/5] rounded-[28px]"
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
      </div>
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
            className={`${className} grid-cols-[176px_minmax(0,1fr)] gap-6 border-t border-line py-4`}
          >
            <span
              className={`text-base font-extrabold whitespace-nowrap tabular-nums ${isCurrent ? 'text-accent' : 'text-ink'}`}
            >
              {periodText(c.period, t)}
            </span>
            <span
              className={`text-[17px] leading-[1.55] ${isCurrent ? 'font-bold text-ink' : 'text-muted'}`}
            >
              {c.text}
            </span>
          </li>
        )
      })}
    </>
  )
}

/**
 * Kompyuterdagi rahbar sahifasi (≥1101px): kulrang hero (chapda ism va qabul kunlari, o'ngda rasm),
 * pastda chapda sticky "Sahifada" menyusi, o'ngda biografiya, vazifalar va mehnat faoliyati.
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
  const sections = [
    bio.length > 0 && { id: 'biografiya', label: t('about.biography') },
    !!l.responsibilities?.length && { id: 'vazifalari', label: t('about.responsibilities') },
    total > 0 && { id: 'mehnat-faoliyati', label: t('about.career') },
  ].filter((x): x is { id: string; label: string } => !!x)
  const h2 = 'm-0 text-[28px] leading-[1.2] font-extrabold tracking-[-.015em] text-ink'

  return (
    <div className="flex flex-col max-lap:hidden">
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

      {/* Hero: chapda lavozim, ism, daraja va qabul kunlari; o'ngda rasm */}
      <section className="wrap pt-7">
        <div className="grid min-h-[400px] grid-cols-[minmax(0,1fr)_560px] overflow-hidden rounded-[28px] bg-soft">
          <div className="flex flex-col justify-center gap-[18px] p-14">
            {l.position && (
              <span className="text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
                {l.position}
              </span>
            )}
            <h1 className="m-0 text-[52px] leading-[1.08] font-extrabold tracking-[-.025em] text-ink">
              {l.name}
            </h1>
            {l.degree && <p className="m-0 text-xl leading-normal text-muted">{l.degree}</p>}
            {l.receptionHours && (
              <div className="mt-3 flex items-center gap-3.5 self-start rounded-2xl border border-line bg-white px-[18px] py-3.5">
                <span className="flex size-9 flex-none items-center justify-center rounded-[10px] bg-accent/[.07] text-accent">
                  <svg
                    aria-hidden="true"
                    width={20}
                    height={20}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold text-subtle">
                    {t('about.reception').replace(/:\s*$/, '')}
                  </span>
                  <span className="text-[15px] font-bold text-ink tabular-nums">
                    {l.receptionHours}
                  </span>
                </span>
              </div>
            )}
          </div>
          <CmsImage
            media={l.photo}
            label={t('common.photo')}
            className={`h-full min-h-[400px] ${portrait ? '[&_img]:object-[50%_20%]' : ''}`}
            sizes="560px"
            priority
          />
        </div>
      </section>

      {/* Pastda: chapda sticky menyu, o'ngda bo'limlar */}
      {sections.length > 0 && (
        <section className="wrap grid grid-cols-[220px_minmax(0,1fr)] items-start gap-[72px] pt-14">
          <nav aria-label={t('about.dOnPage')} className="sticky top-6 flex flex-col">
            <span className="pb-3 pl-[18px] text-xs font-extrabold tracking-[.1em] text-subtle uppercase">
              {t('about.dOnPage')}
            </span>
            {sections.map((x) => (
              <a
                key={x.id}
                href={`#${x.id}`}
                className="border-l-2 border-line py-2.5 pl-4 text-[15px] font-semibold text-subtle transition-colors hover:border-accent hover:text-ink"
              >
                {x.label}
              </a>
            ))}
          </nav>
          <div className="flex max-w-[820px] min-w-0 flex-col gap-14">
            {bio.length > 0 && (
              <section id="biografiya" className="flex scroll-mt-6 flex-col gap-[18px]">
                <h2 className={h2}>{t('about.biography')}</h2>
                {bio.map((x, i) => (
                  <p
                    key={i}
                    className={`m-0 leading-[1.7] ${i === 0 ? 'text-[19px] text-ink' : 'text-[17px] text-muted'}`}
                  >
                    {x}
                  </p>
                ))}
              </section>
            )}
            {!!l.responsibilities?.length && (
              <section id="vazifalari" className="flex scroll-mt-6 flex-col gap-[22px]">
                <h2 className={h2}>{t('about.responsibilities')}</h2>
                <ul className="m-0 grid list-none grid-cols-2 gap-x-10 gap-y-6 p-0">
                  {l.responsibilities.map((r, i) => (
                    <li key={r.id ?? i} className="flex items-start gap-4">
                      <span className="flex-none pt-[3px] text-sm font-extrabold text-accent tabular-nums">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[17px] leading-normal text-ink">{r.text}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {total > 0 && (
              <section id="mehnat-faoliyati" className="flex scroll-mt-6 flex-col gap-3.5">
                <h2 className={h2}>{t('about.career')}</h2>
                {olderCareer.length > 0 && (
                  <input
                    id="d-career-all"
                    type="checkbox"
                    className="peer sr-only"
                    aria-label={t('about.mShowAll', { count: total })}
                  />
                )}
                <ol className="m-0 flex list-none flex-col border-b border-line p-0 peer-checked:[&>.older]:grid">
                  {olderCareer.length > 0 && (
                    <DesktopCareerRows items={olderCareer} t={t} className="older hidden" />
                  )}
                  <DesktopCareerRows items={recentCareer} current={current} t={t} />
                </ol>
                {olderCareer.length > 0 && (
                  <label
                    htmlFor="d-career-all"
                    aria-hidden="true"
                    className="flex cursor-pointer items-center gap-2 self-start rounded-full border border-line px-[18px] py-[11px] text-[15px] font-bold text-ink transition-colors hover:border-ink peer-checked:[&_.less]:inline peer-checked:[&_.more]:hidden peer-checked:[&_svg]:-rotate-90 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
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
              <span className="flex items-center gap-3 text-[13px] font-extrabold tracking-[.12em] text-accent uppercase">
                <span aria-hidden="true" className="h-0.5 w-7 bg-accent" />
                {t('about.leadership')}
              </span>
              <h2 className="m-0 text-[34px] leading-[1.2] font-extrabold tracking-[-.015em] text-ink">
                {t('about.otherLeaders')}
              </h2>
            </div>
            <ul className="m-0 grid list-none grid-cols-4 gap-6 p-0">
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

const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'
const SECTION = 'flex flex-col gap-3.5 px-4 pt-7'
const ROW = 'border-t border-[#E9EBEF] first:border-t-0'

/** Bo'lim sarlavhasi Universitet va Ta'lim sahifalaridagi kabi: oq yorliq, ostida qizil chiziq */
function TabHead({ children }: { children: React.ReactNode }) {
  return (
    <div data-reveal className="flex items-end border-b-2 border-accent">
      <h2 className="m-0 rounded-t-xl bg-white px-3.5 py-2.5 text-[17px] leading-[1.2] font-black tracking-[.04em] text-[#111827] uppercase">
        {children}
      </h2>
    </div>
  )
}

function CareerRows({ items, current }: { items: CareerItem[]; current?: string | null }) {
  return (
    <ol className="m-0 list-none py-1 pr-4 pl-3.5">
      {items.map((c, i) => (
        <li key={c.id ?? i} className="grid grid-cols-[84px_1fr] gap-2.5">
          <span className="pt-3 text-[13px] font-bold whitespace-nowrap text-accent tabular-nums">
            {c.period}
          </span>
          <span className="relative border-l border-[#E9EBEF] py-3 pl-4">
            <span
              aria-hidden="true"
              className={`absolute top-[18px] -left-[4.5px] size-2 rounded-full border-[1.5px] border-accent ${c.id && c.id === current ? 'bg-accent' : 'bg-white'}`}
            />
            <span className="text-sm leading-[1.55] text-[#374151]">{c.text}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

/**
 * Telefondagi rahbar sahifasi (≤720px), Universitet sahifasining vazmin uslubida: profil kartasi,
 * biografiya, vazifalar, mehnat faoliyati (oxirgi 5 tasi, qolgani ochiladi), boshqa rahbarlar.
 * Planshet va kompyuterda ko'rsatilmaydi.
 */
function MobileLeader({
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
  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      <div className="px-4 pt-3">
        <nav
          data-reveal
          aria-label={t('about.leadership')}
          className="flex items-center gap-2 overflow-hidden rounded-xl border border-[#E9EBEF] bg-white px-3.5 py-[11px] text-[13px] font-medium whitespace-nowrap"
        >
          <Link href="/universitet" className="text-accent">
            {t('nav.about')}
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            /
          </span>
          <Link href="/universitet#m-rahbariyat" className="text-accent">
            {t('about.leadership')}
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            /
          </span>
          <span className="min-w-0 truncate text-[#6B7280]">{l.name}</span>
        </nav>
      </div>

      {/* Profil kartasi: rasm, lavozim, ism, daraja, qabul kunlari */}
      <section className="px-4 pt-3">
        <div className={`overflow-hidden ${CARD}`}>
          <CmsImage
            media={l.photo}
            label={t('common.photo')}
            className="aspect-[4/3] bg-[#F3F4F6] [&_img]:object-[50%_25%]"
            sizes="100vw"
            priority
          />
          <div className="flex flex-col gap-1.5 p-4">
            {l.position && (
              <span className="text-xs font-semibold tracking-[.08em] text-accent uppercase">
                {l.position}
              </span>
            )}
            <h1 className="m-0 text-2xl leading-[1.25] font-bold tracking-[-0.015em] text-balance">
              {l.name}
            </h1>
            {l.degree && <p className="m-0 text-sm leading-normal text-[#6B7280]">{l.degree}</p>}
          </div>
          {l.receptionHours && (
            <div className="flex items-start gap-2.5 border-t border-[#E9EBEF] bg-[#FAFAFB] px-4 py-3">
              <svg
                aria-hidden="true"
                width={18}
                height={18}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mt-px flex-none text-accent"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <span className="flex flex-col gap-0.5">
                <span className="text-xs text-[#6B7280]">
                  {t('about.reception').replace(/:\s*$/, '')}
                </span>
                <span className="text-sm leading-[1.45] font-semibold tabular-nums">
                  {l.receptionHours}
                </span>
              </span>
            </div>
          )}
        </div>
      </section>

      {bio.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('about.biography')}</TabHead>
          <div data-reveal className={`flex flex-col gap-3 p-4 ${CARD}`}>
            {bio.map((x, i) => (
              <p key={i} className="m-0 text-[15px] leading-[1.65] text-[#374151]">
                {x}
              </p>
            ))}
          </div>
        </section>
      )}

      {!!l.responsibilities?.length && (
        <section className={SECTION}>
          <TabHead>{t('about.responsibilities')}</TabHead>
          <ul data-reveal className={`m-0 list-none px-4 py-0.5 ${CARD}`}>
            {l.responsibilities.map((r, i) => (
              <li key={r.id ?? i} className={`flex gap-3 py-[13px] ${ROW}`}>
                <span className="mt-px flex size-[22px] flex-none items-center justify-center rounded-full bg-[#FDF0F2] text-accent">
                  <CheckIcon size={13} />
                </span>
                <span className="text-sm leading-[1.55]">{r.text}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {total > 0 && (
        <section className={SECTION}>
          <TabHead>{t('about.career')}</TabHead>
          <div data-reveal className={`flex flex-col overflow-hidden ${CARD}`}>
            {olderCareer.length > 0 && (
              <input
                id="m-career-all"
                type="checkbox"
                className="peer sr-only"
                aria-label={t('about.mShowAll', { count: total })}
              />
            )}
            {olderCareer.length > 0 && (
              <div className="hidden peer-checked:block">
                <CareerRows items={olderCareer} />
              </div>
            )}
            <CareerRows items={recentCareer} current={current} />
            {olderCareer.length > 0 && (
              <label
                htmlFor="m-career-all"
                aria-hidden="true"
                className="press flex h-[46px] cursor-pointer items-center justify-center gap-1.5 border-t border-[#E9EBEF] text-sm font-semibold text-accent peer-checked:[&_.less]:inline peer-checked:[&_.more]:hidden peer-checked:[&_svg]:-rotate-90 peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-accent"
              >
                <span className="more">{t('about.mShowAll', { count: total })}</span>
                <span className="less hidden">{t('about.mLess')}</span>
                <ChevronRight
                  size={16}
                  className="rotate-90 transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                />
              </label>
            )}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('about.otherLeaders')}</TabHead>
          <div data-reveal className={`px-3.5 py-0.5 ${CARD}`}>
            {others.map((o) => (
              <Link
                key={o.id}
                href={`/universitet/rahbariyat/${o.slug}`}
                className={`press flex items-center gap-3 py-3 ${ROW}`}
              >
                <span className="relative block size-[52px] flex-none overflow-hidden rounded-[10px] bg-[#F3F4F6]">
                  <CmsImage
                    media={o.photo}
                    label={t('common.photo')}
                    className="absolute inset-0 [&_img]:object-[50%_15%]"
                    sizes="52px"
                  />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[15px] leading-[1.3] font-semibold">{o.name}</span>
                  {o.position && (
                    <span className="text-[13px] leading-[1.4] text-[#6B7280]">{o.position}</span>
                  )}
                </span>
                <ChevronRight size={16} className="flex-none text-[#C4C7CC]" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
