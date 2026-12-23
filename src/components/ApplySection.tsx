import { getTranslations } from 'next-intl/server'

import { AdmissionForm, type ProgramOption } from '@/components/client/forms'
import { PhoneIcon } from '@/components/icons'

import type { Locale } from '@/i18n/locales'
import { getGlobal, list } from '@/lib/cms'
import { telHref } from '@/lib/format'

/**
 * "Ariza qoldiring" bo'limi: chapda izoh va telefon, o'ngda ariza formasi.
 * Telefonda (max-tab:) boshqa mobil sahifalar uslubida: oq yorliqli sarlavha, izoh, oq kartada forma,
 * ostida telefon kartasi. Kompyuterda (lap:) alohida blok: qadamlar paneli va forma kartasi.
 */
export async function ApplySection({ locale }: { locale: Locale }) {
  const [t, site, admission, programs] = await Promise.all([
    getTranslations({ locale }),
    getGlobal('site', locale),
    getGlobal('admission', locale),
    list('programs', locale, { sort: 'order', depth: 0 }),
  ])
  const options: ProgramOption[] = programs.docs.map((p) => ({
    id: p.id,
    // Daraja nomi boshida — tor ro'yxatda kesilsa ham qaysi dastur ekani ko'rinadi
    label: p.degree ? `${p.degree} — ${p.title}` : p.title,
    level: p.level,
  }))

  return (
    <section id="ariza" className="wrap section scroll-mt-6">
      {/* Kompyuter: belgi, sarlavha va izoh; chapda (400px) "Qanday ishlaydi" — 3 qadam va telefon,
        o'ngda oq kartada forma; ikkala blok bir xil balandlikda */}
      {/* Telefon: oq fonda belgi va sarlavha, 3 qadam bitta ixcham kartada; qizil panel yashiriladi */}
      <div className="mb-4 flex flex-col gap-4 tab:hidden">
        <span className="eyebrow text-[13px] font-semibold tracking-[.12em] text-grad uppercase">
          {t('admission.applyTag')}
        </span>
        <h2 className="h2">{t('about.applyTitle')}</h2>
        <ol className="m-0 list-none rounded-xl border border-line px-4 py-1.5">
          {[1, 2, 3].map((n) => (
            <li
              key={n}
              className="flex items-start gap-3 border-t border-[#EEF0F3] py-3 first:border-t-0"
            >
              <span
                className={`flex size-[26px] flex-none items-center justify-center rounded-full text-[13px] font-bold ${n === 1 ? 'bg-grad text-white' : 'bg-tint text-accent'}`}
              >
                {n}
              </span>
              <span className="flex flex-col gap-0.5 pt-0.5">
                <span className="text-[15px] leading-snug font-bold text-ink">
                  {t(`admission.step${n}Title`)}
                </span>
                <span className="text-[15px] leading-normal text-muted">
                  {t(`admission.step${n}Text`)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] lap:grid-cols-[400px_minmax(0,1fr)] overflow-hidden rounded-[10px] border border-[#E4E7EC] bg-white max-tab:overflow-visible max-tab:rounded-none max-tab:border-0 nav:grid-cols-[460px_minmax(0,1fr)]">
        {/* Qizil panel: tepada sarlavha, o'rtada qadamlar (bo'sh joyni teng to'ldiradi, chiziq bilan bog'langan),
          pastda telefon kartasi */}
        <div className="flex flex-col gap-8 bg-grad px-5 py-8 text-white max-tab:hidden tab:px-9 tab:py-14 nav:px-12">
          <div className="flex flex-col gap-3.5">
            <span className="text-sm font-bold tracking-[.12em] text-[#FFC9D1] uppercase">
              {t('admission.applyTag')}
            </span>
            <h2 className="m-0 text-[32px] tab:text-[48px] leading-[1.06] font-extrabold tracking-[-0.025em]">
              {t('about.applyTitle')}
            </h2>
          </div>
          <div className="relative flex flex-1">
            {/* Chiziq doiralar ustuni (44px) ichida markazlangan — har qanday ekranda o'rtadan o'tadi */}
            <span
              aria-hidden="true"
              className="absolute top-[22px] bottom-[30px] left-0 flex w-11 justify-center"
            >
              <span className="h-full w-0.5 bg-white/28" />
            </span>
            <ol className="m-0 flex flex-1 list-none flex-col justify-between gap-7 p-0">
              {[1, 2, 3].map((n) => (
                <li
                  key={n}
                  className="relative grid grid-cols-[44px_minmax(0,1fr)] items-start gap-[18px]"
                >
                  <span className="relative z-[1] flex size-11 items-center justify-center rounded-full border-[1.5px] border-white/55 bg-[#e11d3d] text-[17px] font-bold">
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
              className="flex items-center gap-3 rounded-[10px] bg-white/12 px-3 py-[18px] tab:gap-4 tab:px-4 nav:px-5 transition-colors duration-150 ease-out hover:bg-white/20"
            >
              <span className="flex size-12 flex-none items-center justify-center rounded-xl bg-white text-accent">
                <PhoneIcon size={20} />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] text-white/85">{t('admission.phoneLabel')}</span>
                <span className="text-lg font-bold tracking-[-0.01em] whitespace-nowrap tabular-nums tab:text-xl nav:text-2xl">
                  {site.phone}
                </span>
              </span>
            </a>
          )}
        </div>
        <div className="flex flex-col justify-center gap-6 p-5 max-tab:gap-4 max-tab:p-0 tab:p-14">
          {/* Qabul yopiq bo'lsa forma oldindan ro'yxatdan o'tish uchun ishlaydi — buni aniq aytamiz */}
          {!admission.isOpen && (
            <p
              role="note"
              className="m-0 flex gap-2.5 rounded-[10px] bg-tint px-5 py-4 text-base leading-[1.55] font-medium text-ink max-tab:px-3.5 max-tab:py-3 max-tab:text-[15px] max-tab:text-[#7A1020]"
            >
              <span
                aria-hidden="true"
                className="mt-[7px] size-2 flex-none rounded-full bg-accent tab:hidden"
              />
              {t('admission.closedNote')}
            </p>
          )}
          <AdmissionForm programs={options} desktop />
          {/* Telefon: savollar uchun raqam formadan keyin, ingichka chiziq ostida */}
          {site.phone && (
            <a
              href={telHref(site.phone)}
              className="press flex items-center gap-3 border-t border-[#EEF0F3] pt-4 tab:hidden"
            >
              <span
                aria-hidden="true"
                className="flex size-10 flex-none items-center justify-center rounded-[10px] bg-tint text-accent"
              >
                <PhoneIcon size={18} />
              </span>
              <span className="flex flex-col">
                <span className="text-[13px] text-muted">{t('admission.phoneLabel')}</span>
                <span className="text-base font-bold text-ink tabular-nums">{site.phone}</span>
              </span>
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
