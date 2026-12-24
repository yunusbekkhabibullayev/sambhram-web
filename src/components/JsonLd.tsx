/**
 * Qidiruv tizimlari uchun tuzilgan ma'lumot (schema.org JSON-LD).
 * Faqat sahifada ko'rinib turgan ma'lumotlar beriladi; bo'sh qiymatlar JSON'dan tushib qoladi.
 */
export const JsonLd = ({ data }: { data: Record<string, unknown> }) => (
  <script
    type="application/ld+json"
    // JSON matni — HTML sifatida emas; "<" qochiriladi
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
  />
)

/** Nisbiy manzilni to'liq URL'ga aylantiradi ("/media/x.jpg" → "https://sayt/media/x.jpg") */
export const absUrl = (base: string, src?: string | null) =>
  !src
    ? undefined
    : /^https?:\/\//.test(src)
      ? src
      : `${base}${src.startsWith('/') ? '' : '/'}${src}`
