import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { StaffDirectory, type StaffCard } from '@/components/client/StaffDirectory'
import { AccentTitle, Crumbs } from '@/components/ui'
import { STAFF } from '@/data/staff'
import type { Locale } from '@/i18n/locales'
import { alternates } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    alternates: alternates(locale, '/universitet/xodimlar'),
    title: t.raw('titles.staff').join(''),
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
    photo: s.photo,
  }))
  const count = (f: (x: (typeof STAFF)[number]) => boolean) => STAFF.filter(f).length
  const stats = [
    { v: STAFF.length, l: t('staff.statAll') },
    { v: count((x) => x.role === 'prof'), l: t('staff.statProf') },
    { v: count((x) => x.role === 'dots'), l: t('staff.statDots') },
    { v: count((x) => x.phd), l: t('staff.statPhd') },
  ]

  return (
    <div>
      <section className="wrap pt-6" data-no-reveal>
        <div className="grid items-end gap-10 border-b border-line pt-1 pb-10 lap:grid-cols-[minmax(0,1fr)_minmax(0,600px)] lap:gap-16 lap:pb-12">
          <div className="flex flex-col gap-4">
            <Crumbs
              items={[
                { label: t('common.home'), href: '/' },
                { label: t('nav.about'), href: '/universitet' },
                { label: t('nav.staff') },
              ]}
            />
            <AccentTitle parts={t.raw('titles.staff')} />
            <p className="m-0 max-w-[560px] text-left text-lg leading-[1.6] text-muted tab:text-[19px]">
              {t('staff.lead')}
            </p>
          </div>
          <div className="grid grid-cols-4">
            {stats.map((s, i) => (
              <div
                key={s.l}
                className={`flex min-w-0 flex-col gap-2 pr-2 tab:pr-3 ${i ? 'border-l border-line pl-2.5 tab:pl-5' : ''}`}
              >
                <span className="text-[26px] leading-none font-extrabold tracking-[-.02em] text-accent tabular-nums tab:text-5xl">
                  {s.v}
                </span>
                <span className="text-[11px] leading-[1.35] font-semibold break-words hyphens-auto text-subtle tab:text-[15px] tab:font-normal">
                  {s.l}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap pt-8 pb-20 lap:pb-24">
        <StaffDirectory
          items={items}
          labels={{
            search: t('staff.search'),
            found: t('staff.found'),
            empty: t('staff.empty'),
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
