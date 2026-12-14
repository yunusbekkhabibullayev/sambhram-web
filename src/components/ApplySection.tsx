import { getTranslations } from 'next-intl/server'

import { AdmissionForm, type ProgramOption } from '@/components/client/forms'
import { PhoneIcon } from '@/components/icons'
import { TabHead } from '@/components/MobileAdmission'
import type { Locale } from '@/i18n/locales'
import { getGlobal, list } from '@/lib/cms'
import { telHref } from '@/lib/format'

/**
 * "Ariza qoldiring" bo'limi: chapda izoh va telefon, o'ngda ariza formasi.
 * Telefonda (max-tab:) boshqa mobil sahifalar uslubida: oq yorliqli sarlavha, izoh, oq kartada forma,
 * ostida telefon kartasi. Kompyuterda (lap:) alohida blok: qadamlar paneli va forma kartasi.
 */
export async function ApplySection({ locale }: { locale: Locale }) {
  const [t, site, programs] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('site', locale),
    list('programs', locale, { sort: 'order', depth: 0 }),
  ])
  const options: ProgramOption[] = programs.docs.map((p) => ({
    id: p.id,
    // Daraja nomi boshida — tor ro'yxatda kesilsa ham qaysi dastur ekani ko'rinadi
    label: p.degree ? `${p.degree} — ${p.title}` : p.title,
    level: p.level,
  }))

  return (
    <section
      id="ariza"
      className="wrap section scroll-mt-6 max-tab:scroll-mt-[88px] max-tab:bg-[#F8FAFC] max-tab:pt-8 max-tab:pb-10 max-tab:text-[#111827]"
    >
      {/* Kompyuter: belgi, sarlavha va izoh; chapda (400px) "Qanday ishlaydi" — 3 qadam va telefon,
        o'ngda oq kartada forma; ikkala blok bir xil balandlikda */}
      <div className="flex flex-col gap-10 max-lap:hidden">
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold tracking-[.12em] text-accent uppercase">
            {t('admission.applyTag')}
          </span>
          <h2 className="h2">{t('about.applyTitle')}</h2>
          <p className="m-0 max-w-[62ch] text-[17px] leading-relaxed text-pretty text-[#4B5563]">
            {t('about.applyLead')}
          </p>
        </div>
        <div className="grid grid-cols-[360px_minmax(0,1fr)] items-stretch gap-6 nav:grid-cols-[400px_minmax(0,1fr)]">
          <div className="flex flex-col gap-7 rounded-2xl bg-[#F3F4F7] p-8">
            <span className="text-[13px] font-bold tracking-[.1em] text-[#6B7280] uppercase">
              {t('admission.howTitle')}
            </span>
            <ol className="m-0 flex list-none flex-col gap-5 p-0">
              {[1, 2, 3].map((n) => (
                <li key={n} className="grid grid-cols-[36px_minmax(0,1fr)] items-start gap-3.5">
                  <span className="flex size-9 items-center justify-center rounded-[10px] border border-[#E4E7EC] bg-white text-[15px] font-extrabold text-accent">
                    {n}
                  </span>
                  <span className="flex flex-col gap-0.5 pt-1.5">
                    <span className="text-base font-bold text-ink">
                      {t(`admission.step${n}Title`)}
                    </span>
                    <span className="text-sm leading-normal text-[#6B7280]">
                      {t(`admission.step${n}Text`)}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            {site.phone && (
              <a
                href={telHref(site.phone)}
                className="group mt-auto flex items-center gap-3.5 border-t border-[#E1E4E9] pt-6"
              >
                <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-[#FDF0F2] text-accent">
                  <PhoneIcon size={20} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-[13px] text-[#6B7280]">{t('admission.phoneLabel')}</span>
                  <span className="text-xl font-bold text-ink tabular-nums transition-colors duration-150 group-hover:text-accent">
                    {site.phone}
                  </span>
                </span>
              </a>
            )}
          </div>
          <AdmissionForm programs={options} desktop />
        </div>
      </div>
      <h2 className="h2 mb-6 max-tab:hidden lap:hidden">{t('about.applyTitle')}</h2>
      <div className="mb-3.5 tab:hidden">
        <TabHead>{t('about.applyTitle')}</TabHead>
      </div>
      <div className="flex flex-wrap gap-10 lap:hidden rounded-[28px] border-[1.5px] border-line px-5 py-7 max-tab:flex-col max-tab:gap-3.5 max-tab:rounded-none max-tab:border-0 max-tab:bg-transparent max-tab:p-0 tab:p-12">
        <div className="flex flex-[1_1_260px] flex-col gap-6 max-tab:contents">
          <p className="m-0 max-w-[440px] text-lg leading-[1.6] text-ink max-tab:text-base max-tab:leading-[1.55] max-tab:text-[#6B7280] tab:text-[22px]">
            {t('about.applyLead')}
          </p>
          {site.phone && (
            <a
              href={telHref(site.phone)}
              className="flex max-w-[300px] items-center gap-3 border-t border-line pt-6 text-[22px] font-extrabold text-accent max-tab:hidden tab:text-[26px]"
            >
              <PhoneIcon size={20} className="flex-none text-ink" />
              {site.phone}
            </a>
          )}
        </div>
        <div
          data-reveal
          className="tab:contents max-tab:rounded-2xl max-tab:border max-tab:border-[#E9EBEF] max-tab:bg-white max-tab:px-4 max-tab:py-[18px]"
        >
          <AdmissionForm programs={options} />
        </div>
        {/* Telefonda: forma ostida telefon kartasi */}
        {site.phone && (
          <a
            href={telHref(site.phone)}
            data-reveal
            className="press flex items-center gap-3 rounded-2xl border border-[#E9EBEF] bg-white p-3.5 tab:hidden"
          >
            <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-[#FDF0F2] text-accent">
              <PhoneIcon size={20} />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[13px] text-[#6B7280]">{t('admission.questions')}</span>
              <span className="text-base font-bold tabular-nums">{site.phone}</span>
            </span>
          </a>
        )}
      </div>
    </section>
  )
}
