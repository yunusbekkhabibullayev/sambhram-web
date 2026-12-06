import { getTranslations } from 'next-intl/server'

import { AdmissionForm, type ProgramOption } from '@/components/client/forms'
import { PhoneIcon } from '@/components/icons'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list } from '@/lib/cms'
import { telHref } from '@/lib/format'

/** "Ariza qoldiring" bo'limi: chapda izoh va telefon, o'ngda ariza formasi. */
export async function ApplySection({ locale }: { locale: Locale }) {
  const [t, site, programs] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('site', locale),
    list('programs', locale, { sort: 'order', depth: 0 }),
  ])
  const options: ProgramOption[] = programs.docs.map((p) => ({
    id: p.id,
    label: `${p.title} (${p.degree})`,
    level: p.level,
  }))

  return (
    <section id="ariza" className="wrap section scroll-mt-6">
      <h2 className="h2 mb-6">{t('about.applyTitle')}</h2>
      <div className="flex flex-wrap gap-10 rounded-[28px] border-[1.5px] border-line px-5 py-7 tab:p-12">
        <div className="flex flex-[1_1_260px] flex-col gap-6">
          <p className="m-0 max-w-[440px] text-lg leading-[1.6] text-ink tab:text-[22px]">
            {t('about.applyLead')}
          </p>
          {site.phone && (
            <a
              href={telHref(site.phone)}
              className="flex max-w-[300px] items-center gap-3 border-t border-line pt-6 text-[22px] font-extrabold text-accent tab:text-[26px]"
            >
              <PhoneIcon size={20} className="flex-none text-ink" />
              {site.phone}
            </a>
          )}
        </div>
        <AdmissionForm programs={options} />
      </div>
    </section>
  )
}
