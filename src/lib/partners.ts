/** Hamkorlar lentasi uchun yordamchilar (telefon va kompyuter bir xil ishlatadi). */

// Hamkor belgisi: qavsdagi qisqartma (ISFT, AIT), bosh harfli birinchi so'z (AI2) yoki birinchi harf
export function partnerMark(name: string) {
  const n = name.trim()
  const paren = n.match(/\(([A-Z0-9]{2,5})\)\s*$/)
  if (paren) return paren[1]
  const first = n.split(/\s+/)[0]
  if (/^[A-Z0-9]{2,4}$/.test(first)) return first
  return n[0]?.toUpperCase() ?? ''
}

// Lentadagi qisqa nom: qavsli qism olib tashlanadi, juda uzun nom so'z chegarasida "…" bilan kesiladi
export function partnerShort(name: string) {
  const n = name.trim().replace(/\s*\([^)]*\)/g, '')
  if (n.length <= 40) return n
  const cut = n.slice(0, 39)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}
