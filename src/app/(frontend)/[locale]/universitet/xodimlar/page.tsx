import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { StaffDirectory, type StaffCard } from '@/components/client/StaffDirectory'
import { PageHero } from '@/components/ui'
import { STAFF, staffSlug } from '@/data/staff'
import type { Locale } from '@/i18n/locales'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/universitet/xodimlar'),
    // Ruscha sarlavhadagi yumshoq chiziqcha (\u00ad) faqat sahifada kerak, brauzer sarlavhasida emas
    title: (t.raw('titles.staff') as string[]).join('').replace(/\u00ad/g, ''),
    description: t('staff.lead'),
  }
}

/** Professor-o'qituvchilar: sarlavha va to'rt raqam, qidiruv va lavozim bo'yicha saralanadigan ro'yxat. */
export default async function StaffPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale })

  const items: StaffCard[] = STAFF.map((s) => ({
    name: s.name,
    group: s.role === 'senior' ? 'teacher' : s.role,
    dept: s.dept ? t(`staff.depts.${s.dept}`) : '',
    meta: [s.role && t(`staff.roles.${s.role}`), s.phd && 'PhD'].filter(Boolean).join(' · '),
    role: s.role ? t(`staff.roles.${s.role}`) : '',
    phd: !!s.phd,
    photo: s.photo,
    href: `/universitet/xodimlar/${staffSlug(s.name)}`,
  }))
  const count = (f: (x: (typeof STAFF)[number]) => boolean) => STAFF.filter(f).length
  const stats = [
    { v: STAFF.length, l: t('staff.statAll') },
    { v: count((x) => x.role === 'prof'), l: t('staff.statProf') },
    { v: count((x) => x.role === 'dots'), l: t('staff.statDots') },
    { v: count((x) => x.phd), l: t('staff.statPhd') },
  ]

  return (
    // staff-page: telefonda oq fon va yengil qalinlik (globals.css)
    <div className="staff-page">
      <PageHero
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('nav.about'), href: '/universitet' },
          { label: t('nav.staff') },
        ]}
        parts={t.raw('titles.staff')}
        lead={t('staff.lead')}
        flat
      />
      {/* To'rt raqam bir qatorda, chiziqlar bilan ajratilgan (Xalqaro sahifasidagi kabi) */}
      <section className="wrap pt-10 lap:pt-12">
        <div className="grid grid-cols-2 gap-y-6 border-y border-line py-7 tab:grid-cols-4 lap:py-8">
          {stats.map((s, i) => (
            <div
              key={s.l}
              className={`flex min-w-0 flex-col gap-2 pr-4 ${i % 2 ? 'border-l border-line pl-5' : ''} ${i ? 'tab:border-l tab:border-line tab:pl-7' : ''}`}
            >
              <span className="text-[40px] leading-none font-extrabold tracking-[-.02em] text-grad tabular-nums tab:text-[56px] max-tab:text-[32px]">
                {s.v}
              </span>
              <span className="text-[15px] leading-[1.4] text-subtle tab:text-[17px]">{s.l}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap pt-8 pb-20 lap:pb-24">
        <StaffDirectory
          items={items}
          labels={{
            search: t('staff.search'),
            position: t('staff.position'),
            found: t('staff.found'),
            empty: t('staff.empty'),
            prev: t('news.prev'),
            next: t('news.next'),
            pages: t('news.pages'),
            groups: [
              { id: 'all', label: t('staff.all') },
              { id: 'prof', label: t('staff.groupProf') },
              { id: 'dots', label: t('staff.groupDots') },
              { id: 'teacher', label: t('staff.groupTeacher') },
            ],
          }}
        />
      </section>
    </div>
  )
}
