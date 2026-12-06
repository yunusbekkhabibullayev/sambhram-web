'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

export function CopyLink() {
  const t = useTranslations('news')
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="chip cursor-pointer"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href)
          setDone(true)
          setTimeout(() => setDone(false), 2000)
        } catch {
          /* clipboard ruxsati yo'q — jim o'tamiz */
        }
      }}
    >
      <span aria-live="polite">{done ? t('copied') : t('copy')}</span>
    </button>
  )
}
