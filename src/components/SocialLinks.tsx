import { FacebookIcon, InstagramIcon, TelegramIcon, YoutubeIcon } from './icons'

export type Socials = {
  telegram?: string | null
  instagram?: string | null
  youtube?: string | null
  facebook?: string | null
}

export const SOCIAL_ITEMS = [
  { key: 'telegram', label: 'Telegram', Icon: TelegramIcon },
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  { key: 'youtube', label: 'YouTube', Icon: YoutubeIcon },
] as const

/**
 * Ijtimoiy tarmoq belgilari. Odatda faqat CMS'da manzili kiritilganlari chiqadi.
 * `showAll` bo'lsa (header) manzilsizlari ham ko'rinadi, lekin bosilmaydi — havola emas.
 */
export function SocialLinks({
  socials,
  size = 44,
  light = false,
  showAll = false,
  className = '',
}: {
  socials?: Socials
  size?: number
  light?: boolean
  showAll?: boolean
  className?: string
}) {
  const items = showAll ? SOCIAL_ITEMS : SOCIAL_ITEMS.filter((i) => socials?.[i.key])
  if (!items.length) return null
  const box = { width: Math.max(size, 32), height: Math.max(size, 32) }
  const cls = `flex items-center justify-center rounded-full border-[1.5px] ${light ? 'border-white/60 text-white' : 'border-accent text-accent'}`
  return (
    <div className={`flex gap-2.5 ${className}`}>
      {items.map(({ key, label, Icon }) => {
        const href = socials?.[key]
        return href ? (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            style={box}
            className={`${cls} transition-colors ${light ? 'hover:bg-white hover:text-[#0a0a0b]' : 'hover:bg-grad hover:text-white'}`}
          >
            <Icon size={size > 36 ? 16 : 14} />
          </a>
        ) : (
          <span
            key={key}
            role="img"
            aria-label={label}
            title={label}
            style={box}
            className={`${cls} cursor-default`}
          >
            <Icon size={size > 36 ? 16 : 14} />
          </span>
        )
      })}
    </div>
  )
}
