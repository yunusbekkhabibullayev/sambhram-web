/** Lexical (Payload rich text) matnidagi so'zlarni sanab, o'qish vaqtini daqiqada qaytaradi. */
export function readMinutes(content: unknown, wordsPerMinute = 180): number {
  let words = 0
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const n = node as { text?: unknown; children?: unknown; root?: unknown }
    if (typeof n.text === 'string') words += n.text.split(/\s+/).filter(Boolean).length
    if (Array.isArray(n.children)) n.children.forEach(walk)
    if (n.root) walk(n.root)
  }
  walk(content)
  return Math.max(1, Math.round(words / wordsPerMinute))
}
