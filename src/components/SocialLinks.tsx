import { FacebookIcon, InstagramIcon, TelegramIcon, YoutubeIcon } from './icons'

export type Socials = {
  telegram?: string | null
  instagram?: string | null
  youtube?: string | null
  facebook?: string | null
}

const ITEMS = [
  { key: 'telegram', label: 'Telegram', Icon: TelegramIcon },
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'youtube', label: 'YouTube', Icon: YoutubeIcon },
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
] as const

/** Faqat CMS'da manzili kiritilgan tarmoqlar ko'rsatiladi. */
export function SocialLinks({
  socials,
  size = 44,
  light = false,
  className = '',
}: {
  socials?: Socials
  size?: number
  light?: boolean
  className?: string
}) {
  const items = ITEMS.filter((i) => socials?.[i.key])
  if (!items.length) return null
  return (
    <div className={`flex gap-2.5 ${className}`}>
      {items.map(({ key, label, Icon }) => (
        <a
          key={key}
          href={socials![key]!}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          style={{ width: Math.max(size, 32), height: Math.max(size, 32) }}
          className={`flex items-center justify-center rounded-full border-[1.5px] ${light ? 'border-white/60 text-white' : 'border-accent text-accent'}`}
        >
          <Icon size={size > 36 ? 16 : 14} />
        </a>
      ))}
    </div>
  )
}
