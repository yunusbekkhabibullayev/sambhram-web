import { permanentRedirect } from 'next/navigation'

import type { Locale } from '@/i18n/locales'

type Props = { params: Promise<{ locale: Locale }> }

/** Ilm-fan sahifasi olib tashlandi: eski havolalar Professor-o'qituvchilar sahifasiga yo'naltiriladi. */
export default async function OldSciencePage({ params }: Props) {
  const { locale } = await params
  permanentRedirect(`/${locale}/universitet/xodimlar`)
}
