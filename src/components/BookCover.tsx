import type { Book } from '@/data/books'

/** CSS'da chiziladigan muqova (rasm emas): rang, naqsh, nom va muallif */
export function Cover({ book }: { book: Book }) {
  const { bg, fg } = book.cover
  return (
    <span
      className="relative flex size-full flex-col overflow-hidden p-[9%]"
      style={{ background: bg, color: fg }}
    >
      {/* ichki ramka */}
      <span
        className="pointer-events-none absolute inset-[5%] border opacity-35"
        style={{ borderColor: fg }}
      />
      <span
        className={`relative z-1 font-extrabold uppercase leading-[1.05] tracking-[-.01em] [overflow-wrap:break-word] text-[length:calc(var(--bw)*0.085)]`}
      >
        {book.title}
      </span>
      <Motif motif={book.motif} color={fg} />
      <span
        className={`relative z-1 mt-auto font-semibold opacity-80 text-[length:calc(var(--bw)*0.05)] leading-tight`}
      >
        {/* Muqovada faqat birinchi muallif (bir nechta bo'lsa "et al.") */}
        {book.authors.split(',')[0]}
        {book.authors.includes(',') ? ' et al.' : ''}
      </span>
      {/* yorug'lik: chap tomonda yengil yaltiroq, o'ngda soya */}
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.14),transparent_14%,transparent_86%,rgba(0,0,0,.18))]" />
    </span>
  )
}

/** Muqova o'rtasidagi geometrik naqsh */
function Motif({ motif, color }: { motif: Book['motif']; color: string }) {
  const common =
    'pointer-events-none absolute left-1/2 top-[56%] w-[62%] -translate-x-1/2 -translate-y-1/2 opacity-30'
  if (motif === 0)
    return (
      <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
        {[46, 34, 22, 10].map((r) => (
          <circle key={r} cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="3" />
        ))}
      </svg>
    )
  if (motif === 1)
    return (
      <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
        {[10, 26, 42, 58, 74, 90].map((y, i) => (
          <rect
            key={y}
            x={i % 2 ? 18 : 0}
            y={y - 4}
            width={i % 2 ? 82 : 100}
            height="8"
            fill={color}
          />
        ))}
      </svg>
    )
  if (motif === 2)
    return (
      <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
        {[0, 1, 2, 3].flatMap((r) =>
          [0, 1, 2, 3].map((c) => (
            <rect
              key={`${r}${c}`}
              x={c * 26 + 2}
              y={r * 26 + 2}
              width="20"
              height="20"
              fill={(r + c) % 2 ? 'none' : color}
              stroke={color}
              strokeWidth="2.5"
            />
          )),
        )}
      </svg>
    )
  return (
    <svg viewBox="0 0 100 100" className={common} aria-hidden="true">
      <path d="M50 6 94 90H6Z" fill="none" stroke={color} strokeWidth="4" />
      <path d="M50 34 74 80H26Z" fill={color} />
    </svg>
  )
}
