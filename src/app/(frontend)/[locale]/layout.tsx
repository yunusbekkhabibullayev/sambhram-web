import type { Metadata, Viewport } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Montserrat } from 'next/font/google'
import { notFound } from 'next/navigation'
import type { CSSProperties, ReactNode } from 'react'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { Splash } from '@/components/client/Splash'
import { Reveal } from '@/components/client/Reveal'
import { Snow } from '@/components/client/Snow'
import type { Locale } from '@/i18n/locales'
import { routing } from '@/i18n/routing'
import { getGlobal } from '@/lib/cms'
import { serverURL } from '@/lib/seo'

import '../globals.css'

const montserrat = Montserrat({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
})

// Sahifalar birinchi so'rovda tayyorlanadi va keshlanadi (ISR); CMS o'zgarganda hook keshni yangilaydi.
/** iPhone'da notch va pastki chiziq uchun env(safe-area-inset-*) ishlashi va brauzer paneli rangi */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#B3132B',
}

export const revalidate = 600
export const dynamicParams = true
export function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'meta' })
  return {
    metadataBase: new URL(serverURL),
    title: { default: t('siteName'), template: `%s — ${t('siteName')}` },
    description: t('description'),
    // Umumiy ulashish rasmi; yangiliklar o'z rasmini beradi
    openGraph: {
      siteName: t('siteName'),
      locale,
      type: 'website',
      images: [{ url: '/og.png', width: 1200, height: 630, alt: t('siteName') }],
    },
    twitter: { card: 'summary_large_image', images: ['/og.png'] },
  }
}

const a11yScript =
  `try{var a=localStorage.getItem('a11y');if(a)document.documentElement.dataset.a11y=a}catch(e){}` +
  // Rejim (yorug'/qorong'i/tizim): chizilishdan oldin qo'yiladi — oq rang "miltillamaydi".
  // Tanlov bo'lmasa (yoki "system") qurilma sozlamasiga qaraladi va u o'zgarsa kuzatiladi.
  `;(function(){var d=document.documentElement,m=window.matchMedia('(prefers-color-scheme: dark)');function s(){var t;try{t=localStorage.getItem('theme')}catch(e){}d.dataset.theme=t==='dark'||t==='light'?t:m.matches?'dark':'light'}s();m.addEventListener('change',s)})()`

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'common' })
  const th = await getTranslations({ locale, namespace: 'header' })
  const site = await getGlobal('site', locale as Locale)
  const accent = site.accent || '#B3132B'

  return (
    <html
      lang={locale}
      className={montserrat.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: a11yScript }} />
      </head>
      <body style={{ '--accent': accent } as CSSProperties}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-paper focus:text-ink focus:px-4 focus:py-3 focus:font-bold"
        >
          {t('skip')}
        </a>
        <NextIntlClientProvider>
          <Splash city={th('brandCity')} name={th('brandName')} />
          <Header
            phone={site.phone}
            email={site.email}
            address={site.address}
            hemisUrl={site.hemisUrl}
            socials={site.socials}
          />
          <main id="main">{children}</main>
          <Reveal />
          <Snow />
          <Footer locale={locale as Locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
