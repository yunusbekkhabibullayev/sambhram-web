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
      <div className="grid lap:grid-cols-[400px_minmax(0,1fr)] overflow-hidden rounded-3xl border border-[#E4E7EC] bg-white max-tab:hidden nav:grid-cols-[460px_minmax(0,1fr)]">
        {/* Qizil panel: tepada sarlavha, o'rtada qadamlar (bo'sh joyni teng to'ldiradi, chiziq bilan bog'langan),
          pastda telefon kartasi */}
        <div className="flex flex-col gap-8 bg-accent px-9 py-14 text-white nav:px-12">
          <div className="flex flex-col gap-3.5">
            <span className="text-sm font-extrabold tracking-[.12em] text-[#FFC9D1] uppercase">
              {t('admission.applyTag')}
            </span>
            <h2 className="m-0 text-[48px] leading-[1.06] font-extrabold tracking-[-0.025em]">
              {t('about.applyTitle')}
            </h2>
          </div>
          <div className="relative flex flex-1">
            <span
              aria-hidden="true"
              className="absolute top-[22px] bottom-[30px] left-[21px] w-0.5 bg-white/28"
            />
            <ol className="m-0 flex flex-1 list-none flex-col justify-between gap-7 p-0">
              {[1, 2, 3].map((n) => (
                <li
                  key={n}
                  className="relative grid grid-cols-[44px_minmax(0,1fr)] items-start gap-[18px]"
                >
                  <span className="relative z-[1] flex size-11 items-center justify-center rounded-full border-[1.5px] border-white/55 bg-accent text-[17px] font-extrabold">
                    {n}
                  </span>
                  <span className="flex flex-col gap-1 pt-[9px]">
                    <span className="text-[19px] font-bold">{t(`admission.step${n}Title`)}</span>
                    <span className="text-base leading-normal text-white/85">
                      {t(`admission.step${n}Text`)}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          {site.phone && (
            <a
              href={telHref(site.phone)}
              className="flex items-center gap-4 rounded-2xl bg-white/12 px-4 py-[18px] nav:px-5 transition-colors duration-150 ease-out hover:bg-white/20"
            >
              <span className="flex size-12 flex-none items-center justify-center rounded-xl bg-white text-accent">
                <PhoneIcon size={20} />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] text-white/85">{t('admission.phoneLabel')}</span>
                <span className="text-xl font-bold tracking-[-0.01em] whitespace-nowrap tabular-nums nav:text-2xl">
                  {site.phone}
                </span>
              </span>
            </a>
          )}
        </div>
        <div className="flex flex-col justify-center p-14">
          <AdmissionForm programs={options} desktop />
        </div>
      </div>
      <h2 className="h2 mb-6 max-tab:hidden tab:hidden">{t('about.applyTitle')}</h2>
      <div className="mb-3.5 tab:hidden">
        <TabHead>{t('about.applyTitle')}</TabHead>
      </div>
      <div className="flex flex-wrap gap-10 tab:hidden rounded-[28px] border-[1.5px] border-line px-5 py-7 max-tab:flex-col max-tab:gap-3.5 max-tab:rounded-none max-tab:border-0 max-tab:bg-transparent max-tab:p-0 tab:p-12">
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
