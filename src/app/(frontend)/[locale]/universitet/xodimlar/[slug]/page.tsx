import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { ArrowRight, ArrowUpRight, ChevronLeft, MailIcon } from '@/components/icons'
import { absUrl, JsonLd } from '@/components/JsonLd'
import { Crumbs, MaskWords } from '@/components/ui'
import { STAFF, staffSlug, type StaffMember } from '@/data/staff'
import { Link } from '@/i18n/navigation'
import { locales, type Locale } from '@/i18n/locales'
import { alternates, metaDesc, serverURL } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

const find = (slug: string) => STAFF.find((s) => staffSlug(s.name) === slug)

export function generateStaticParams() {
  return locales.flatMap((locale) => STAFF.map((s) => ({ locale, slug: staffSlug(s.name) })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const s = find(slug)
  if (!s) return {}
  const t = await getTranslations({ locale })
  const position = s.detail?.position?.[locale] ?? (s.role ? t(`staff.roles.${s.role}`) : '')
  const field = s.detail?.field?.[locale]
  const firstBio = s.detail?.bio?.[0]?.[locale]?.trim()
  // Bio "Ta'lim:" kabi sarlavha yoki juda qisqa bo'lsa, tavsif ism, lavozim, soha (va o'sha qisqa matn)dan tuziladi
  const bioIsHeading = !!firstBio && firstBio.length < 40 && firstBio.endsWith(':')
  const description =
    firstBio && !bioIsHeading && firstBio.length >= 60
      ? firstBio
      : [
          position ? `${s.name} — ${position}` : s.name,
          field,
          bioIsHeading || firstBio === field ? undefined : firstBio,
        ]
          .filter(Boolean)
          .map((x) => x!.replace(/[.\s]+$/, ''))
          .join('. ')
  // Sarlavha qidiruv natijasida kesilmasligi uchun (" — Sayt nomi" bilan) 65 belgigacha: to'liq lavozim
  // sig'masa — uning vergulgacha qismi, u ham sig'masa — faqat ism. To'liq lavozim tavsifda qoladi.
  const budget = 65 - ` — ${t('meta.siteName')}`.length
  const title =
    [position, position.split(',')[0].trim()]
      .filter(Boolean)
      .map((p) => `${s.name} — ${p}`)
      .find((x) => x.length <= budget) ?? s.name
  return {
    alternates: alternates(locale, `/universitet/xodimlar/${slug}`),
    title,
    description: metaDesc(description),
  }
}

/** Shu kafedradagilar birinchi, keyin boshqalar — 4 ta */
const colleaguesOf = (s: StaffMember) => {
  const rest = STAFF.filter((x) => x !== s)
  const same = s.dept ? rest.filter((x) => x.dept === s.dept) : []
  return [...same, ...rest.filter((x) => !same.includes(x))].slice(0, 4)
}

/**
 * Xodim sahifasi: portret yonida lavozim, ism, daraja, aloqa va ilmiy ko'rsatkichlar; pastda
 * chapda ma'lumot, maqolalar, ta'lim va faoliyat, o'ngda fanlar va ilmiy yo'nalishlar.
 * Ma'lumoti kiritilmagan bo'limlar ko'rsatilmaydi.
 */
export default async function StaffMemberPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const s = find(slug)
  if (!s) notFound()
  const t = await getTranslations({ locale })
  const d = s.detail ?? {}
  const role = s.role ? t(`staff.roles.${s.role}`) : ''
  const position = d.position?.[locale] ?? role
  const unit = d.unit?.[locale] ?? (s.dept ? t(`staff.depts.${s.dept}`) : '')
  const scholar = d.profiles?.find((p) => p.label === 'Google Scholar')?.url
  const chips = [s.phd && t('staff.phdFull'), d.position && role].filter(Boolean) as string[]
  const career = d.career ?? []
  const shortCareer = 5
  // Lavozimda fakultet/kafedra nomi bo'lsa, telefonda u alohida yorliqda takrorlanmaydi
  const unitInPosition = !!unit && position.includes(unit)
  const hasAside = !!(d.subjects?.length || d.areas?.length || d.unit || d.country || d.office)
  const hasBody = !!(d.bio?.length || d.articles?.length || career.length)
  const colleagues = colleaguesOf(s)

  // Qidiruv tizimlari uchun: shaxs (sahifadagi lavozim, bo'lim, rasm, email va ilmiy profillar)
  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: s.name,
    jobTitle: position || undefined,
    image: absUrl(serverURL, s.photo),
    email: d.email ? `mailto:${d.email}` : undefined,
    url: `${serverURL}/${locale}/universitet/xodimlar/${slug}`,
    worksFor: {
      '@type': 'CollegeOrUniversity',
      name: t('meta.siteName'),
      url: `${serverURL}/${locale}`,
      ...(unit ? { department: { '@type': 'Organization', name: unit } } : {}),
    },
    sameAs: d.profiles?.map((p) => p.url).filter((u) => /^https?:\/\//.test(u)),
  }

  return (
    // staffdetail-page: telefonda oq fon va yengil qalinlik (globals.css)
    <div className="staffdetail-page pb-20 lap:pb-24">
      <JsonLd data={personLd} />
      <section className="wrap flex items-center justify-between gap-4 pt-6">
        <Crumbs
          items={[
            { label: t('common.home'), href: '/' },
            { label: t('nav.about'), href: '/universitet' },
            { label: t('nav.staff'), href: '/universitet/xodimlar' },
            { label: s.name },
          ]}
        />
        <Link
          href="/universitet/xodimlar"
          className="inline-flex flex-none items-center gap-2 text-[15px] font-bold text-grad max-tab:hidden"
        >
          <ArrowRight size={18} className="rotate-180" />
          {t('staff.back')}
        </Link>
      </section>

      {/* Asosiy qism: portret va yonida lavozim, ism, daraja, aloqa, ko'rsatkichlar */}
      <section className="wrap grid gap-6 pt-6 tab:grid-cols-[minmax(0,300px)_minmax(0,1fr)] tab:gap-10 tab:pt-8 lap:grid-cols-[420px_minmax(0,1fr)] lap:gap-16">
        <div
          data-no-reveal
          className="img-reveal img-zoom relative aspect-[4/5] overflow-hidden bg-soft max-tab:-mx-4 max-tab:aspect-square"
        >
          <Image
            src={s.photo}
            alt={s.name}
            fill
            priority
            sizes="(max-width: 720px) 100vw, (max-width: 1100px) 300px, 420px"
            className="object-cover object-[50%_22%]"
          />
        </div>
        <div className="flex min-w-0 flex-col justify-between gap-8 lap:gap-10 lap:pt-2">
          <div className="flex flex-col gap-4 lap:gap-5">
            {position && (
              <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                {position}
              </span>
            )}
            <h1 className="m-0 text-[30px] leading-[1.12] font-extrabold tracking-[-.02em] max-tab:text-[28px] max-tab:font-bold tab:text-[40px] tab:max-lap:text-[32px] [overflow-wrap:break-word] lap:text-[56px] lap:leading-[1.05] lap:tracking-[-.025em]">
              <MaskWords text={s.name} />
            </h1>
            {(chips.length > 0 || unit) && (
              <div className="flex flex-wrap gap-2">
                {chips.map((c) => (
                  <span
                    key={c}
                    className="rounded-lg bg-accent/8 px-3 py-2 text-sm font-bold text-accent max-tab:px-2.5 max-tab:py-1.5 max-tab:text-[13px]"
                  >
                    <span className="text-grad">{c}</span>
                  </span>
                ))}
                {unit && (
                  <span
                    className={`rounded-lg bg-soft px-3 py-2 text-sm font-semibold text-subtle max-tab:px-2.5 max-tab:py-1.5 max-tab:text-[13px] ${unitInPosition ? 'max-tab:hidden' : ''}`}
                  >
                    {unit}
                  </span>
                )}
              </div>
            )}
            {d.field && (
              <p className="m-0 max-w-[640px] text-base leading-[1.65] text-subtle lap:text-lg">
                {d.field[locale]}
              </p>
            )}
            {(d.email || d.profiles?.length) && (
              <div className="mt-1 grid grid-cols-2 gap-2.5 tab:flex tab:flex-wrap tab:gap-3">
                {d.email && (
                  <a
                    href={`mailto:${d.email}`}
                    className="col-span-2 inline-flex h-[52px] items-center justify-center gap-2.5 rounded-[10px] bg-grad px-6 text-base font-bold text-white transition-transform duration-150 active:scale-[0.97]"
                  >
                    <MailIcon width={18} height={18} />
                    {t('staff.email')}
                  </a>
                )}
                {d.profiles?.map(
                  ({ label, url }) =>
                    url && (
                      <a
                        key={label}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-soft px-5 text-[15px] font-bold transition-[background-color,transform] duration-150 hover:bg-soft-hover active:scale-[0.97] tab:h-[52px] tab:text-base"
                      >
                        {label === 'Google Scholar' ? (
                          <span>
                            <span className="max-tab:hidden">Google </span>Scholar
                          </span>
                        ) : (
                          label
                        )}
                        <ArrowUpRight />
                      </a>
                    ),
                )}
              </div>
            )}
            {d.email && <span className="text-[15px] text-subtle max-tab:hidden">{d.email}</span>}
          </div>
          {d.metrics && (
            <dl
              className="m-0 grid border-y border-line py-5 lap:py-7"
              style={{
                gridTemplateColumns: `repeat(${Math.max(d.metrics.length, 3)}, minmax(0, 1fr))`,
              }}
            >
              {d.metrics.map(({ value: v, label }, i) => (
                <div
                  key={label.uz}
                  className={`flex flex-col-reverse gap-1.5 ${i ? 'border-l border-line pl-3.5 tab:pl-7' : ''}`}
                >
                  <dt className="text-sm leading-[1.4] text-subtle max-tab:text-[13px]">
                    {label[locale]}
                  </dt>
                  <dd className="m-0 text-[32px] leading-none font-extrabold tracking-[-.02em] text-grad tabular-nums lap:text-[56px]">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {(hasBody || hasAside) && (
        <section
          className={`wrap grid items-start gap-10 pt-12 lap:gap-20 lap:pt-[88px] ${hasAside ? 'lap:grid-cols-[minmax(0,1fr)_400px]' : ''}`}
        >
          <div className="flex min-w-0 flex-col gap-12 lap:gap-[72px]">
            {d.bio?.length ? (
              <div className="flex flex-col gap-4 lap:gap-5">
                <h2 className="m-0 text-[22px] leading-[1.2] font-extrabold tracking-[-.02em] max-tab:text-[28px] max-tab:font-bold lap:text-[28px]">
                  {t('staff.bio')}
                </h2>
                <BioText lines={d.bio.flatMap((p) => p[locale].split('\n'))} />
              </div>
            ) : null}

            {/* Telefon/planshetda fanlar va yo'nalishlar ma'lumotdan keyin */}
            {hasAside && (
              <div className="flex flex-col gap-3 lap:hidden">
                <AsideBlocks s={s} locale={locale} t={t} />
              </div>
            )}

            {d.articles?.length ? (
              <div className="flex flex-col gap-4 lap:gap-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h2 className="m-0 text-[22px] leading-[1.2] font-extrabold tracking-[-.02em] max-tab:text-[28px] max-tab:font-bold lap:text-[28px]">
                    {t('staff.articles')}
                  </h2>
                  {scholar && (
                    <a
                      href={scholar}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-more max-tab:hidden"
                    >
                      {t('staff.articlesAll')}
                      <ArrowUpRight />
                    </a>
                  )}
                </div>
                <ol className="m-0 list-none border-b border-line p-0">
                  {d.articles.map((a, i) => (
                    <li
                      key={a.title}
                      className="grid grid-cols-[28px_minmax(0,1fr)] gap-3 border-t border-line py-[18px] tab:grid-cols-[40px_minmax(0,1fr)] tab:gap-4 tab:px-3 lap:py-[22px]"
                    >
                      <span className="pt-0.5 text-[15px] font-bold text-grad tabular-nums">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="flex flex-col gap-2">
                        <span className="text-base leading-[1.45] font-bold lap:text-lg">
                          {a.title}
                        </span>
                        <span className="flex flex-wrap items-center gap-2 text-sm text-subtle max-tab:text-[13px]">
                          {a.source}
                          {a.index && (
                            <span className="rounded-md bg-soft px-2 py-[3px] text-[13px] font-semibold">
                              {a.index}
                            </span>
                          )}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            {career.length ? (
              <div className="flex flex-col gap-5 lap:gap-7">
                <h2 className="m-0 text-[22px] leading-[1.2] font-extrabold tracking-[-.02em] max-tab:text-[28px] max-tab:font-bold lap:text-[28px]">
                  {t('staff.career')}
                </h2>
                <ol className="m-0 list-none p-0">
                  {career.map((c, i) => (
                    <CareerRow
                      key={c.period + i}
                      c={c}
                      locale={locale}
                      present={t('staff.present')}
                      first={i === 0}
                      last={i === career.length - 1}
                      className={i >= shortCareer ? 'max-tab:hidden' : ''}
                    />
                  ))}
                </ol>
                {career.length > shortCareer && (
                  // Telefonda faoliyatning qolgan qismi tugma ostida
                  <details className="group tab:hidden">
                    <summary className="flex h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-[10px] border border-line text-[15px] font-bold group-open:hidden [&::-webkit-details-marker]:hidden">
                      {t('staff.moreSteps', { n: career.length - shortCareer })}
                      <ChevronLeft width={16} height={16} className="-rotate-90" />
                    </summary>
                    <ol className="m-0 list-none p-0">
                      {career.slice(shortCareer).map((c, i, arr) => (
                        <CareerRow
                          key={c.period + i}
                          c={c}
                          locale={locale}
                          present={t('staff.present')}
                          first={false}
                          last={i === arr.length - 1}
                        />
                      ))}
                    </ol>
                  </details>
                )}
              </div>
            ) : null}
          </div>

          {hasAside && (
            <aside className="flex flex-col gap-4 max-lap:hidden lap:sticky lap:top-6">
              <AsideBlocks s={s} locale={locale} t={t} />
            </aside>
          )}
        </section>
      )}

      {/* Hamkasblar */}
      <section className="wrap pt-14 lap:pt-24">
        <div className="flex flex-col gap-6 border-t border-line pt-10 lap:gap-8 lap:pt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2.5">
              <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
                {t('staff.colleaguesEyebrow')}
              </span>
              <h2 className="m-0 text-[22px] leading-[1.2] font-extrabold tracking-[-.02em] max-tab:text-[28px] max-tab:font-bold lap:text-4xl">
                {t('staff.colleagues')}
              </h2>
            </div>
            <Link
              href="/universitet/xodimlar"
              className="inline-flex items-center gap-2 text-[15px] font-bold text-grad max-tab:hidden"
            >
              {t('staff.back')}
              <ArrowRight width={18} height={18} />
            </Link>
          </div>
          <ul className="m-0 flex list-none gap-3 overflow-x-auto p-0 [scrollbar-width:none] max-tab:-mx-4 max-tab:px-4 tab:grid tab:grid-cols-4 tab:gap-6 lap:gap-8">
            {colleagues.map((x) => (
              <li key={x.name} className="flex-none max-tab:w-[200px]">
                <Link
                  href={`/universitet/xodimlar/${staffSlug(x.name)}`}
                  className="group flex flex-col gap-3.5"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-soft">
                    <Image
                      src={x.photo}
                      alt={x.name}
                      fill
                      sizes="(max-width: 720px) 200px, (max-width: 1340px) 25vw, 300px"
                      className="object-cover object-[50%_22%] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[17px] leading-[1.3] font-bold transition-colors duration-150 group-hover:text-grad max-tab:text-base lap:text-[19px]">
                      {x.name}
                    </span>
                    <span className="text-sm text-subtle max-tab:text-[13px]">
                      {[x.role && t(`staff.roles.${x.role}`), x.phd && 'PhD']
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/universitet/xodimlar"
            className="inline-flex h-[52px] items-center justify-center gap-2 rounded-[10px] bg-soft text-[15px] font-bold tab:hidden"
          >
            {t('staff.back')}
            <ArrowRight width={18} height={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}

type Tr = Awaited<ReturnType<typeof getTranslations>>
type Career = NonNullable<NonNullable<StaffMember['detail']>['career']>[number]

/** Faoliyat qatori (rahbar sahifasidagi kabi): chapda davr, o'ngda lavozim va joy; ingichka chiziq bilan
 * ajratilgan; eng yangisi qizil gradientda */
function CareerRow({
  c,
  locale,
  present,
  first,
  last,
  className = '',
}: {
  c: Career
  locale: Locale
  present: string
  first: boolean
  last: boolean
  className?: string
}) {
  return (
    <li
      className={`grid gap-1.5 border-t border-line py-4 tab:grid-cols-[150px_minmax(0,1fr)] tab:gap-6 lap:py-[18px] ${last ? 'border-b' : ''} ${className}`}
    >
      <span
        className={`text-[15px] leading-normal font-bold whitespace-nowrap tabular-nums ${first ? 'text-grad' : 'text-subtle'}`}
      >
        {c.period.replace('h.v.', present)}
      </span>
      <span
        className={`text-base leading-[1.5] text-ink lap:text-[17px] ${first ? 'font-bold' : 'font-medium max-tab:font-normal'}`}
      >
        {c.text[locale]}
      </span>
    </li>
  )
}

/** O'ng ustun: fanlar, ilmiy yo'nalishlar va fakultet */
function AsideBlocks({ s, locale, t }: { s: StaffMember; locale: Locale; t: Tr }) {
  const d = s.detail ?? {}
  return (
    <>
      {d.subjects?.length ? (
        <div className="flex flex-col gap-3.5 rounded-[10px] border border-line bg-paper p-5 max-tab:rounded-none max-tab:border-x-0! max-tab:border-b-0! max-tab:px-0 max-tab:pb-0 lap:gap-[18px] lap:p-7">
          <h2 className="m-0 text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
            {t('staff.subjects')}
          </h2>
          {/* Telefon: fanlar nuqtali ro'yxatda — ilmiy yo'nalishlar bilan bir xil */}
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0 tab:hidden">
            {d.subjects.map((x) => (
              <li key={x.uz} className="flex items-baseline gap-3 text-[15px] leading-normal">
                <span
                  aria-hidden="true"
                  className="size-1.5 flex-none -translate-y-0.5 rounded-full bg-accent"
                />
                {x[locale]}
              </li>
            ))}
          </ul>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0 max-tab:hidden">
            {d.subjects.map((x) => (
              <li
                key={x.uz}
                className="rounded-lg bg-tint px-3 py-[9px] text-sm leading-[1.2] font-bold lap:px-3.5 lap:py-2.5 lap:text-[15px]"
              >
                <span className="text-grad">{x[locale]}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {d.areas?.length ? (
        <div className="flex flex-col gap-3.5 rounded-[10px] border border-line bg-paper p-5 max-tab:rounded-none max-tab:border-x-0! max-tab:border-b-0! max-tab:px-0 max-tab:pb-0 lap:gap-[18px] lap:p-7">
          <h2 className="m-0 text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
            {t('staff.areas')}
          </h2>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0 lap:gap-3">
            {d.areas.map((x) => (
              <li
                key={x.uz}
                className="flex items-baseline gap-3 text-[15px] leading-normal lap:text-base"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 flex-none -translate-y-0.5 rounded-full bg-accent"
                />
                {x[locale]}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {(d.unit || d.country || d.office) && (
        <dl
          className={`m-0 flex flex-col gap-4 rounded-[10px] border border-line px-5 py-5 max-tab:rounded-none max-tab:border-x-0! max-tab:border-b-0! max-tab:px-0 max-tab:pb-0 lap:px-7 lap:py-6 ${!d.country && !d.office ? 'max-tab:hidden' : ''}`}
        >
          {d.unit && (
            // Telefonda takror: fakultet lavozimda yoki ism ostidagi yorliqda bor
            <div className="flex flex-col gap-1 max-tab:hidden">
              <dt className="text-[13px] text-subtle">
                {t(d.unitKind === 'dept' ? 'staff.dept' : 'staff.faculty')}
              </dt>
              <dd className="m-0 text-base leading-[1.35] font-bold">{d.unit[locale]}</dd>
            </div>
          )}
          {d.country && (
            <div className="flex flex-col gap-1">
              <dt className="text-[13px] text-subtle">{t('staff.country')}</dt>
              <dd className="m-0 inline-flex items-center gap-2 text-base font-bold">
                {d.flag && (
                  // eslint-disable-next-line @next/next/no-img-element -- kichik bayroq belgisi
                  <img src={d.flag} alt="" width={20} height={14} className="block h-3.5 w-5" />
                )}
                {d.country[locale]}
              </dd>
            </div>
          )}
          {d.office && (
            <div className="flex flex-col gap-1">
              <dt className="text-[13px] text-subtle">{t('staff.office')}</dt>
              <dd className="m-0 text-base font-bold">{d.office[locale]}</dd>
            </div>
          )}
        </dl>
      )}
    </>
  )
}

/** Qisqacha ma'lumot: "•" bilan boshlangan qatorlar ro'yxat, ":" bilan tugaganlari kichik sarlavha */
function BioText({ lines }: { lines: string[] }) {
  const blocks: (string | string[])[] = []
  for (const l of lines.map((x) => x.trim()).filter(Boolean)) {
    if (l.startsWith('•')) {
      const item = l.replace(/^•\s*/, '')
      const last = blocks[blocks.length - 1]
      if (Array.isArray(last)) last.push(item)
      else blocks.push([item])
    } else blocks.push(l)
  }
  const text = 'text-long m-0 text-base leading-[1.7] text-ink/85 lap:text-lg lap:leading-[1.75]'
  return blocks.map((b, i) =>
    Array.isArray(b) ? (
      <ul key={i} className="m-0 flex list-none flex-col gap-2 p-0">
        {b.map((x) => (
          <li key={x} className={`flex items-baseline gap-3 ${text}`}>
            <span aria-hidden="true" className="size-1.5 flex-none -translate-y-0.5 bg-accent" />
            {x}
          </li>
        ))}
      </ul>
    ) : b.endsWith(':') && b.length < 60 ? (
      <p key={i} className="m-0 -mb-2 text-base font-bold lap:text-lg">
        {b}
      </p>
    ) : (
      <p key={i} className={text}>
        {b}
      </p>
    ),
  )
}
