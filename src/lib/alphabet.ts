/**
 * Yangi o'zbek lotin alifbosi: o'zbekcha sahifada doim yoqilgan (Header).
 *
 * Sahifadagi matn brauzerda almashtiriladi: oʻ → ö, gʻ → ğ, sh → ş, ch → ç (ng o'zgarmaydi),
 * qo'shtirnoq “…” → «…».
 * Asl matn eslab qolinadi, boshqa tilga o'tilganda aynan o'zi qaytariladi. Sahifa almashganda yoki
 * React matnni yangilaganda (MutationObserver) yangi matn ham darhol almashtiriladi.
 *
 * Tegilmaydi: script/style, kiritish maydonlari, kod, `translate="no"`, `data-alpha-skip`
 * va boshqa tildagi (`lang="en"` kabi) elementlar — masalan, inglizcha kitob nomlari.
 */

const OG: Record<string, string> = { o: 'ö', O: 'Ö', g: 'ğ', G: 'Ğ' }

/**
 * Chet tilidagi so'z va nomlar (B.Tech, Machine, Research, Shinawatra, Venkatesh) almashtirilmaydi.
 * O'zbek lotin yozuvida w, th, ph va "h" dan boshqa harf oldidagi c uchramaydi; qolganlari ro'yxatda.
 */
const FOREIGN = /[Ww]|[Tt]h|[Pp]h|[Cc](?![Hh])/
const FOREIGN_WORDS =
  /^(?:i?tech|school|scholar|schedule|machine|research|venkatesh|exchange|english|bachelor|fashion|cash|chat|chip|check|chess|teacher|search|share|leadership|show|shop|flash|fresh|push|dashboard)/i

const isForeign = (word: string) =>
  FOREIGN.test(word) || FOREIGN_WORDS.test(word.replace(/^[^A-Za-z]+/, ''))

function convertWord(word: string): string {
  return word
    .replace(/([OoGg])[ʻ‘'`’]/g, (_, c: string) => OG[c])
    .replace(/sh/g, 'ş')
    .replace(/S[hH]/g, 'Ş')
    .replace(/ch/g, 'ç')
    .replace(/C[hH]/g, 'Ç')
}

export function toNewAlphabet(text: string): string {
  // So'zma-so'z: har bir so'z alohida tekshiriladi (iTechArt kabi aralash yozuvlar ham butunligicha)
  return (
    text
      .replace(/[A-Za-z][A-Za-zʻ‘'`’]*/g, (w) => (isForeign(w) ? w : convertWord(w)))
      // Qo'shtirnoq o'zbekcha uslubda: “Rektor kubogi” / "Rektor kubogi" → «Rektor kubogi»
      .replace(/[“"„]([^“”"„\n]+?)[”"“]/g, '«$1»')
  )
}

/**
 * Qidiruv uchun: yangi harflar eski yozuvga qaytariladi va tutuq belgisining har xil shakllari
 * bilan variantlar beriladi (bazada matn eski alifboda, foydalanuvchi esa ekranda yangisini ko'radi).
 */
export function searchVariants(query: string): string[] {
  const APOS = ['‘', "'", 'ʻ', '’']
  const base = query
    .replace(/ö/g, 'o\u0000')
    .replace(/Ö/g, 'O\u0000')
    .replace(/ğ/g, 'g\u0000')
    .replace(/Ğ/g, 'G\u0000')
    .replace(/ş/g, 'sh')
    .replace(/Ş/g, 'Sh')
    .replace(/ç/g, 'ch')
    .replace(/Ç/g, 'Ch')
    .replace(/[ʻ‘'`’]/g, '\u0000')
  if (!base.includes('\u0000')) return base === query ? [query] : [query, base]
  return [...new Set([query, ...APOS.map((a) => base.replaceAll('\u0000', a))])]
}

/** Mijoz tomonidagi filtr uchun: matn va so'rov bir xil (eski, kichik harfli) ko'rinishga keltiriladi */
export function foldUz(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ʻ‘`’]/g, "'")
    .replace(/ö/g, "o'")
    .replace(/ğ/g, "g'")
    .replace(/ş/g, 'sh')
    .replace(/ç/g, 'ch')
}

/** Tez tekshiruv: almashtiriladigan harf birikmasi bormi */
const HAS = /[OoGg][ʻ‘'`’]|[SsCc][hH]|[“"„]/

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'TEXTAREA',
  'INPUT',
  'CODE',
  'PRE',
  'SVG',
])
const ATTRS = ['placeholder', 'title', 'alt', 'aria-label'] as const

function skipped(el: Element | null): boolean {
  for (let e = el; e; e = e.parentElement) {
    if (SKIP_TAGS.has(e.tagName.toUpperCase())) return true
    if (e.hasAttribute('data-alpha-skip') || e.getAttribute('translate') === 'no') return true
    const lang = e.getAttribute('lang')
    if (lang) return !lang.toLowerCase().startsWith('uz')
  }
  return false
}

/** Ishga tushiradi va to'xtatuvchi (asl matnni qaytaruvchi) funksiyani qaytaradi. */
export function startNewAlphabet(): () => void {
  // node → [asl matn, biz qo'ygan matn]
  const texts = new Map<Text, [string, string]>()
  const attrs = new Map<Element, Map<string, [string, string]>>()
  let title: [string, string] | null = null

  const doText = (node: Text) => {
    const cur = node.data
    const known = texts.get(node)
    if (known && known[1] === cur) return
    if (!HAS.test(cur) || skipped(node.parentElement)) {
      texts.delete(node)
      return
    }
    const next = toNewAlphabet(cur)
    texts.set(node, [cur, next])
    node.data = next
  }

  const doAttrs = (el: Element) => {
    if (el.hasAttribute('data-alpha-attr-skip')) return
    for (const a of ATTRS) {
      const cur = el.getAttribute(a)
      if (!cur) continue
      const map = attrs.get(el) ?? new Map<string, [string, string]>()
      const known = map.get(a)
      if (known && known[1] === cur) continue
      if (!HAS.test(cur) || skipped(el)) continue
      const next = toNewAlphabet(cur)
      map.set(a, [cur, next])
      attrs.set(el, map)
      el.setAttribute(a, next)
    }
  }

  const walk = (root: Node) => {
    if (root.nodeType === Node.TEXT_NODE) return doText(root as Text)
    if (root.nodeType !== Node.ELEMENT_NODE) return
    const el = root as Element
    if (skipped(el)) return
    doAttrs(el)
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) =>
        n.nodeType === Node.ELEMENT_NODE && SKIP_TAGS.has((n as Element).tagName.toUpperCase())
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    })
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (n.nodeType === Node.TEXT_NODE) doText(n as Text)
      else doAttrs(n as Element)
    }
  }

  const doTitle = () => {
    const cur = document.title
    if (title && title[1] === cur) return
    const next = toNewAlphabet(cur)
    title = [cur, next]
    if (next !== cur) document.title = next
  }

  walk(document.body)
  doTitle()

  const mo = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'characterData') doText(r.target as Text)
      else if (r.type === 'attributes') doAttrs(r.target as Element)
      else r.addedNodes.forEach(walk)
    }
    doTitle()
  })
  mo.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...ATTRS],
  })
  const titleEl = document.querySelector('title')
  const moTitle = new MutationObserver(doTitle)
  if (titleEl) moTitle.observe(titleEl, { childList: true, characterData: true, subtree: true })

  return () => {
    mo.disconnect()
    moTitle.disconnect()
    for (const [node, [orig, set]] of texts) if (node.data === set) node.data = orig
    for (const [el, map] of attrs)
      for (const [a, [orig, set]] of map) if (el.getAttribute(a) === set) el.setAttribute(a, orig)
    if (title && document.title === title[1]) document.title = title[0]
  }
}
