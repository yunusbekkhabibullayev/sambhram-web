'use client'

import { useRouter } from '@/i18n/navigation'

/** Telefon: yangiliklar turkumi tanlash maydonida (ariza formasidagi kabi); tanlanganda sahifa o'sha turkumga o'tadi. */
export function NewsCategorySelect({
  label,
  value,
  options,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
}) {
  const router = useRouter()
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold text-subtle">{label}</span>
      <select className="input select" value={value} onChange={(e) => router.push(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
