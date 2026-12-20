import Image from 'next/image'

import roundLogo from '@/assets/sambhram-round.webp'
import type { NewsItem } from '@/components/cards'
import { CmsImage, SmartLink } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { mailHref, telHref } from '@/lib/format'
import { mediaUrl } from '@/lib/media'
import type { Media } from '@/payload-types'

import { GlobeLight3D, Laptop3D, Plane3D, Users3D } from './Icons3D'
import { ChevronRight, DocIcon, MailIcon, PhoneIcon, PinIcon } from './icons'

type T = ((key: string, values?: Record<string, string | number>) => string) & {
  raw: (key: string) => string | string[]
}

export type MobileInternationalProps = {
  t: T
  intro?: string | null
  phone?: string | null
  stats: { id?: string | null; value: string; label?: string | null }[]
  partners: {
    id: string | number
    name: string
    mono: string
    country?: string | null
    kind?: string | null
    url?: string | null
    isPdf: boolean
    logo?: number | Media | null
  }[]
  programs: {
    id?: string | null
    title: string
    text?: string | null
    image?: number | Media | null
  }[]
  news: NewsItem[]
  foreignNote?: string | null
  english?: string | null
  office: {
    head?: string | null
    phone?: string | null
    email?: string | null
    room?: string | null
  }
}

/** Vazmin oq karta: ingichka kulrang chegara, soyasiz (Universitet sahifasidagi kabi) */
const CARD = 'rounded-2xl border border-[#E9EBEF] bg-white'
const SECTION = 'flex flex-col gap-3.5 px-4 pt-8'
/** Qizil karta, burchagida yumaloq shakl */
const RED_CARD = 'relative overflow-hidden rounded-[18px] bg-accent px-5 py-[22px] text-white'
const RED_SHAPE = 'absolute -top-10 -right-10 size-40 rounded-full bg-white/[.07]'
const SHADOW_RED = 'drop-shadow-[0_8px_10px_rgba(70,0,12,.35)]'
/** Hamkorlar ro'yxatida avval shuncha ko'rinadi, qolgani "Barchasini ko'rish" bilan ochiladi */
const PARTNERS_SHOWN = 4
/** Rasmsiz dasturlar uchun 3D belgilar tartib bo'yicha */
const PROGRAM_ICONS = [Users3D, Plane3D, Laptop3D]

/** Bo'lim sarlavhasi: oq yorliq, katta harflar, ostida qizil chiziq */
function TabHead({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <div id={id} data-reveal className="flex scroll-mt-[88px] items-end border-b-2 border-accent">
      <h2 className="m-0 rounded-t-xl bg-white px-3.5 py-2.5 text-lg leading-[1.2] font-black tracking-[.04em] text-[#111827] uppercase">
        {children}
      </h2>
    </div>
  )
}

/** Bitta hamkor qatori: logotip yoki bosh harflar, nomi, davlati, kelishuv turi, memorandum tugmasi */
function PartnerRow({ p, t }: { p: MobileInternationalProps['partners'][number]; t: T }) {
  return (
    <div data-reveal className="flex gap-3.5 border-t border-[#E9EBEF] py-4 first:border-t-0">
      {mediaUrl(p.logo) ? (
        <CmsImage
          media={p.logo}
          size="thumb"
          className="size-12 flex-none rounded-[14px] bg-white [&_img]:object-contain"
          sizes="48px"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-12 flex-none items-center justify-center rounded-[14px] bg-[#FDF0F2] text-base font-extrabold tracking-[.02em] text-accent"
        >
          {p.mono}
        </span>
      )}
      <span className="flex min-w-0 flex-col gap-1">
        <h3 className="m-0 text-base leading-[1.35] font-bold">{p.name}</h3>
        {p.country && (
          <span className="flex items-center gap-[5px] text-sm text-[#6B7280]">
            <PinIcon size={14} className="flex-none" />
            {p.country}
          </span>
        )}
        {p.kind && <span className="text-sm leading-[1.45] text-[#374151]">{p.kind}</span>}
        {p.url && (
          <SmartLink
            href={p.url}
            className="press mt-1 inline-flex h-[34px] items-center gap-1.5 self-start rounded-full bg-[#FDF0F2] px-3 text-[13px] font-semibold text-accent"
          >
            {p.isPdf && <DocIcon size={15} />}
            {p.isPdf ? t('international.mou') : t('international.website')}
          </SmartLink>
        )}
      </span>
    </div>
  )
}

/**
 * Telefondagi "Xalqaro aloqalar" sahifasi (≤720px), Universitet sahifasi uslubida: oq kartalar, bo'lim
 * sarlavhalari oq yorliqda; birinchi raqam va dasturlar qizil kartalarda 3D belgilar bilan. Har bir karta
 * va qator alohida `data-reveal` bilan ketma-ket chiqadi. Planshet va kompyuterda ko'rsatilmaydi.
 */
export function MobileInternational({
  t,
  intro,
  phone,
  stats,
  partners,
  programs,
  news,
  foreignNote,
  english,
  office,
}: MobileInternationalProps) {
  const title = (t.raw('titles.international') as string[]).join('')
  const [bigStat, ...restStats] = stats
  const [firstNews, ...restNews] = news
  const shown = partners.slice(0, PARTNERS_SHOWN)
  const hidden = partners.slice(PARTNERS_SHOWN)
  const contactLabel = t('international.contactOffice').replace(/\s*→\s*$/, '')
  const officeLink = (
    href: string | undefined,
    icon: React.ReactNode,
    label: string,
    value: string,
  ) => (
    <a href={href} data-reveal className={`press flex items-center gap-3 p-3.5 ${CARD}`}>
      <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-[#FDF0F2] text-accent">
        {icon}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13px] text-[#6B7280]">{label}</span>
        <span className="text-sm font-semibold tracking-[-0.01em] break-all">{value}</span>
      </span>
    </a>
  )
  const hasOffice = office.head || office.phone || office.email || office.room

  return (
    <div className="flex flex-col bg-[#F8FAFC] pb-10 text-[#111827] tab:hidden">
      {/* Yo'l qatori */}
      <div className="px-4 pt-3">
        <nav
          data-reveal
          aria-label={t('common.home')}
          className="flex items-center gap-2 rounded-xl border border-[#E9EBEF] bg-white px-3.5 py-3 text-sm font-medium"
        >
          <Link href="/" className="text-accent">
            {t('common.home')}
          </Link>
          <span aria-hidden="true" className="text-[#D1D5DB]">
            /
          </span>
          <span className="text-[#6B7280]">{t('nav.international')}</span>
        </nav>
      </div>

      {/* Bosh karta: logotip, sarlavha, qisqa izoh */}
      <section className="px-4 pt-3">
        <div data-reveal className={`flex flex-col gap-3 px-4 pt-5 pb-[18px] ${CARD}`}>
          <div data-reveal className="flex items-center gap-3">
            <Image
              src={roundLogo}
              alt=""
              width={56}
              height={56}
              priority
              className="size-14 rounded-full border border-[#E9EBEF]"
            />
            <span className="text-[13px] font-semibold tracking-[.08em] text-accent uppercase">
              {t('nav.international')}
            </span>
          </div>
          <div
            role="heading"
            aria-level={1}
            data-reveal
            className="m-0 text-[27px] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
          >
            {title}
          </div>
          {intro && (
            <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
              {intro}
            </p>
          )}
        </div>
      </section>

      {/* Raqamlar: birinchisi qizil katta karta, qolganlari oq kartalar; burchakda pushti shakl */}
      {bigStat && (
        <section className={SECTION}>
          <TabHead>{t('international.inNumbers')}</TabHead>
          <div className="grid grid-cols-2 gap-2.5">
            <div data-reveal className={`col-span-2 ${RED_CARD}`}>
              <span aria-hidden="true" className={RED_SHAPE} />
              <span className={`absolute top-4 right-[18px] flex ${SHADOW_RED}`}>
                <GlobeLight3D />
              </span>
              <span
                data-countup
                className="relative block text-5xl leading-none font-black tracking-[-0.03em] whitespace-nowrap tabular-nums"
              >
                {bigStat.value}
              </span>
              {bigStat.label && (
                <span className="relative mt-2.5 block pr-[70px] text-base leading-[1.45] text-white/[.88]">
                  {bigStat.label}
                </span>
              )}
            </div>
            {restStats.map((f, i) => (
              <div
                key={f.id ?? i}
                data-reveal
                className="relative flex flex-col overflow-hidden rounded-[18px] border border-[#E9EBEF] bg-white px-4 pt-[60px] pb-[18px] last:even:col-span-2"
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-[34px] -right-[34px] size-[110px] rounded-full bg-[#FDF0F2]"
                />
                <span
                  data-countup
                  className="relative text-[34px] leading-none font-extrabold tracking-[-0.02em] whitespace-nowrap tabular-nums"
                >
                  {f.value}
                </span>
                {f.label && (
                  <span className="relative mt-1.5 text-[15px] leading-[1.35] text-[#6B7280]">
                    {f.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Hamkorlar: bitta oq kartada qatorlar; avval 4 tasi, qolgani ochiladi */}
      {partners.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('international.partners')}</TabHead>
          <div data-reveal className={`px-4 ${CARD}`}>
            {shown.map((p) => (
              <PartnerRow key={p.id} p={p} t={t} />
            ))}
            {hidden.length > 0 && (
              <details className="group flex flex-col">
                <summary className="press flex h-[50px] cursor-pointer list-none items-center justify-between border-t border-[#E9EBEF] text-[15px] font-semibold text-accent group-open:order-last [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">
                    {t('about.mShowAll', { count: partners.length })}
                  </span>
                  <span className="hidden group-open:inline">{t('about.mLess')}</span>
                  <ChevronRight
                    size={18}
                    className="rotate-90 transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-open:-rotate-90 motion-reduce:transition-none"
                  />
                </summary>
                <div className="flex flex-col border-t border-[#E9EBEF]">
                  {hidden.map((p) => (
                    <PartnerRow key={p.id} p={p} t={t} />
                  ))}
                </div>
              </details>
            )}
          </div>
        </section>
      )}

      {/* Dasturlar: qizil kartalar; rasmi bo'lsa tepada rasm, bo'lmasa 3D belgi */}
      {programs.length > 0 && (
        <section className={SECTION}>
          <TabHead>{t('international.programs')}</TabHead>
          <div className="flex flex-col gap-3">
            {programs.map((p, i) => {
              const Icon = PROGRAM_ICONS[i % PROGRAM_ICONS.length]
              const photo = mediaUrl(p.image)
              return (
                <div
                  key={p.id ?? i}
                  data-reveal
                  className="overflow-hidden rounded-[18px] bg-accent text-white"
                >
                  {photo && (
                    <CmsImage
                      media={p.image}
                      label={p.title}
                      className="aspect-[16/10]"
                      sizes="100vw"
                    />
                  )}
                  <div className="relative overflow-hidden px-5 py-[22px]">
                    <span aria-hidden="true" className={RED_SHAPE} />
                    {!photo && (
                      <span className={`absolute top-3.5 right-4 flex ${SHADOW_RED}`}>
                        <Icon />
                      </span>
                    )}
                    <span className="relative flex flex-col gap-2">
                      <span
                        aria-hidden="true"
                        className="text-[13px] font-bold tracking-[.08em] text-white/70 tabular-nums"
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <h3
                        className={`m-0 text-[22px] leading-[1.2] font-extrabold tracking-[-0.02em] ${photo ? '' : 'pr-[84px]'}`}
                      >
                        {p.title}
                      </h3>
                      {p.text && (
                        <p
                          className={`m-0 text-[15px] leading-[1.55] text-white/[.88] ${photo ? '' : 'pr-10'}`}
                        >
                          {p.text}
                        </p>
                      )}
                      {hasOffice && (
                        <a
                          href="#m-bolim"
                          className="press mt-1.5 inline-flex h-[42px] items-center gap-1.5 self-start rounded-xl bg-white px-4 text-sm font-semibold text-accent"
                        >
                          {contactLabel}
                          <ChevronRight size={15} />
                        </a>
                      )}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Yangiliklar: birinchisi rasmli katta karta, qolganlari ixcham qatorlar */}
      {firstNews && (
        <section className={SECTION}>
          <TabHead>{t('international.newsTitle')}</TabHead>
          <p data-reveal className="m-0 text-base leading-[1.55] text-[#6B7280]">
            {t('international.newsLead')}
          </p>
          <div className="flex flex-col gap-2.5">
            <Link
              href={`/yangiliklar/${firstNews.slug}`}
              data-reveal
              className={`press flex flex-col overflow-hidden ${CARD}`}
            >
              <CmsImage
                media={firstNews.cover}
                label={firstNews.title}
                className="aspect-[16/10] bg-[#F3F4F6]"
                sizes="100vw"
              />
              <span className="flex flex-col gap-2 p-4">
                <span className="self-start rounded-full bg-[#FDF0F2] px-[9px] py-1 text-xs font-bold tracking-[.06em] text-accent uppercase">
                  {firstNews.categoryLabel}
                </span>
                <span className="text-lg leading-[1.35] font-bold">{firstNews.title}</span>
                <span className="text-[13px] text-[#6B7280] tabular-nums">
                  {[firstNews.date, firstNews.readTime].filter(Boolean).join(' · ')}
                </span>
              </span>
            </Link>
            {restNews.map((n) => (
              <Link
                key={n.slug}
                href={`/yangiliklar/${n.slug}`}
                data-reveal
                className={`press flex items-center gap-3.5 p-3 ${CARD}`}
              >
                <CmsImage
                  media={n.cover}
                  label={n.title}
                  className="h-[84px] w-[104px] flex-none rounded-xl bg-[#F3F4F6]"
                  sizes="104px"
                />
                <span className="flex min-w-0 flex-col gap-1.5">
                  <span className="line-clamp-3 text-base leading-[1.35] font-bold">{n.title}</span>
                  <span className="text-[13px] text-[#6B7280] tabular-nums">
                    {[n.date, n.readTime].filter(Boolean).join(' · ')}
                  </span>
                </span>
              </Link>
            ))}
            <Link
              href="/yangiliklar?turkum=xalqaro"
              data-reveal
              className="press flex h-[50px] items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-accent text-[15px] font-semibold text-accent"
            >
              {t('international.allNews')}
              <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* Xorijiy fuqarolar uchun: och pushti karta */}
      <section className={SECTION}>
        <TabHead>{t('international.foreign')}</TabHead>
        <div data-reveal className={`flex flex-col gap-2.5 bg-[#FFF8F9] p-[18px] ${CARD}`}>
          <h3 className="m-0 text-xl leading-[1.3] font-bold">{t('international.studyAt')}</h3>
          {foreignNote && (
            <p className="m-0 text-base leading-[1.6] text-[#374151]">{foreignNote}</p>
          )}
          <Link
            href="/qabul"
            className="press mt-1 flex h-[50px] items-center justify-center gap-1.5 rounded-xl bg-accent text-[15px] font-semibold text-white"
          >
            {t('international.admissionRules')}
            <ChevronRight size={16} />
          </Link>
          {english && (
            <SmartLink
              href={english}
              className="press flex h-[50px] items-center justify-center rounded-xl border-[1.5px] border-accent text-[15px] font-semibold text-accent"
            >
              {t('international.english')}
            </SmartLink>
          )}
        </div>
      </section>

      {/* Bo'lim aloqasi: faqat to'ldirilgan ma'lumotlar */}
      {hasOffice && (
        <section className={SECTION}>
          <TabHead id="m-bolim">{t('international.office')}</TabHead>
          {office.head && (
            <p data-reveal className={`m-0 p-3.5 text-base ${CARD}`}>
              <span className="font-bold">{t('international.head')}</span> {office.head}
            </p>
          )}
          {office.phone &&
            officeLink(
              telHref(office.phone),
              <PhoneIcon size={20} />,
              t('international.mPhone'),
              office.phone,
            )}
          {office.email &&
            officeLink(
              mailHref(office.email),
              <MailIcon size={20} />,
              t('international.mEmail'),
              office.email,
            )}
          {office.room && (
            <p data-reveal className="m-0 text-[15px] text-[#6B7280]">
              {office.room}
            </p>
          )}
        </section>
      )}

      {/* Oxirida: qizil ariza kartasi, ariza tugmasi va telefon */}
      <section className="px-4 pt-8">
        <div data-reveal className={`flex flex-col gap-2.5 ${RED_CARD}`}>
          <span aria-hidden="true" className={RED_SHAPE} />
          <span className="relative text-xl leading-[1.3] font-bold">{t('about.applyTitle')}</span>
          <span className="relative text-[15px] leading-[1.55] text-white/[.88] text-justify hyphens-auto">
            {t('about.applyLead')}
          </span>
          <Link
            href="/qabul#ariza"
            className="press relative mt-1.5 flex h-[50px] items-center justify-center gap-1.5 rounded-xl bg-white text-[15px] font-semibold text-accent"
          >
            {t('about.applyTitle')}
            <ChevronRight size={16} />
          </Link>
          {phone && (
            <a
              href={telHref(phone)}
              className="press relative flex h-[50px] items-center justify-center rounded-xl border-[1.5px] border-white/50 text-[15px] font-semibold tabular-nums"
            >
              {phone}
            </a>
          )}
        </div>
      </section>
    </div>
  )
}
