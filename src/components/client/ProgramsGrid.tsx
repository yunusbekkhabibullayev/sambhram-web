'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { ProgramCard, type ProgramItem } from '../cards'

type Level = 'all' | 'bachelor' | 'master'

export function ProgramsGrid({ items }: { items: (ProgramItem & { level: 'bachelor' | 'master' })[] }) {
  const t = useTranslations()
  const [level, setLevel] = useState<Level>('all')
  const shown = level === 'all' ? items : items.filter((p) => p.level === level)
  const opts: { key: Level; label: string }[] = [
    { key: 'all', label: t('common.all') },
    { key: 'bachelor', label: t('common.bachelor') },
    { key: 'master', label: t('common.master') },
  ]
  return (
    <>
      <div role="group" aria-label={t('programs.filterLabel')} className="mb-6 flex flex-wrap gap-2.5">
        {opts.map((o) => (
          <button key={o.key} type="button" className="chip" aria-pressed={o.key === level} onClick={() => setLevel(o.key)}>
            {o.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-4">
        {shown.map((p) => (
          <ProgramCard key={p.slug} p={p} yearsLabel={t('programs.fullTime')} moreLabel={t('common.more')} />
        ))}
      </div>
    </>
  )
}
