import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'

export default async function NotFound() {
  const t = await getTranslations('common')
  return (
    <section className="wrap pt-6">
      <div className="box flex flex-col items-start gap-4 rounded-[28px] bg-soft">
        <div className="text-[64px] leading-none font-extrabold text-accent">404</div>
        <h1 className="h1">{t('notFoundTitle')}</h1>
        <p className="lead">{t('notFoundText')}</p>
        <Link href="/" className="btn btn-accent">
          {t('backHome')}
        </Link>
      </div>
    </section>
  )
}
