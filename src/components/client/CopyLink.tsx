'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { CheckIcon, LinkIcon } from '@/components/icons'

/** Sahifa havolasini nusxalash. `round` — faqat ikonkali dumaloq tugma. */
export function CopyLink({
  round = false,
  className = '',
}: {
  round?: boolean
  className?: string
}) {
  const t = useTranslations('news')
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setDone(true)
      setTimeout(() => setDone(false), 2000)
    } catch {
      /* clipboard ruxsati yo'q — jim o'tamiz */
    }
  }
  if (round) {
    return (
      <button
        type="button"
        onClick={copy}
        aria-label={done ? t('copied') : t('copy')}
        title={done ? t('copied') : t('copy')}
        className={`cursor-pointer ${className}`}
      >
        {done ? <CheckIcon size={16} /> : <LinkIcon size={16} />}
      </button>
    )
  }
  return (
    <button type="button" className={`chip cursor-pointer ${className}`} onClick={copy}>
      <span aria-live="polite">{done ? t('copied') : t('copy')}</span>
    </button>
  )
}
