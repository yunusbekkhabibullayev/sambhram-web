import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'

type Node = { type?: string; text?: string; children?: Node[]; [k: string]: unknown }

/** Xatbosh boshidagi emoji(lar) va bo'shliqlar */
const LEAD_EMOJI = /^[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D\u20E3•▪▫◾◽➖✔\s]+/u
/** Telegram postlarida ro'yxat belgisi o'rnida ishlatiladigan belgilar */
const BULLET = /^\s*(?:🔹|🔸|🔺|🔻|▪️?|▫️?|◾|◽|•|✅|✔️?|☑️?|👉|➖|➡️?|📌|🔘|⚡️?|-\s)/u

const firstText = (n: Node): Node | undefined =>
  n.children?.find((c) => c.type === 'text' && typeof c.text === 'string')

/** Xatbosh boshidagi emojini olib tashlaydi (matnning o'zi o'zgarmaydi) */
const stripLead = (p: Node): Node => {
  const t = firstText(p)
  if (!t) return p
  const children = (p.children ?? [])
    .map((c) => (c === t ? { ...c, text: (c.text ?? '').replace(LEAD_EMOJI, '') } : c))
    .filter((c) => !(c.type === 'text' && c.text === ''))
  return { ...p, children }
}

const isBullet = (n: Node) => n.type === 'paragraph' && BULLET.test(firstText(n)?.text ?? '')

/**
 * Telegram'dan ko'chirilgan matnni tartibga keltiradi: ketma-ket kelgan "🔹 ..." xatboshilar
 * haqiqiy ro'yxatga aylanadi, boshqa xatboshilar boshidagi bezak emojilar olib tashlanadi.
 */
export const tidyTelegram = (data: SerializedEditorState): SerializedEditorState => {
  const src = (data.root.children ?? []) as Node[]
  const out: Node[] = []
  for (let i = 0; i < src.length;) {
    if (isBullet(src[i]) && isBullet(src[i + 1] ?? {})) {
      const items: Node[] = []
      while (i < src.length && isBullet(src[i])) items.push(stripLead(src[i++]))
      out.push({
        type: 'list',
        listType: 'bullet',
        tag: 'ul',
        start: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: items.map((p, k) => ({
          type: 'listitem',
          value: k + 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
          children: p.children ?? [],
        })),
      })
      continue
    }
    const n = src[i++]
    out.push(n.type === 'paragraph' ? stripLead(n) : n)
  }
  return { ...data, root: { ...data.root, children: out as never } }
}

export function RichText({
  data,
  className = 'prose-uz',
  tidy = false,
}: {
  data: unknown
  className?: string
  /** Telegram postlaridagi emoji belgilarni ro'yxatga aylantirish (yangiliklar uchun) */
  tidy?: boolean
}) {
  if (!data || typeof data !== 'object' || !('root' in data)) return null
  const d = data as SerializedEditorState
  return <LexicalRichText data={tidy ? tidyTelegram(d) : d} className={className} />
}
