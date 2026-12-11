'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

import roundLogo from '@/assets/sambhram-round.png'

/**
 * Yuklanish ekrani (telefon va planshet, karsu.uz kabi): sayt birinchi ochilganda butun ekranni
 * egallaydi, sahifa tayyor bo'lgach sekin yo'qoladi. Sayt ichida o'tishlarda qayta ko'rinmaydi.
 * JavaScript ishlamasa ham CSS 6 soniyadan keyin uni yashiradi.
 */
export function Splash({ city, name }: { city: string; name: string }) {
  const [phase, setPhase] = useState<'on' | 'out' | 'gone'>('on')

  useEffect(() => {
    let t1 = 0
    let t2 = 0
    const start = performance.now()
    const done = () => {
      // Juda tez yuklansa ham ekran bir zum ko'rinib turadi (miltillamasligi uchun)
      const wait = Math.max(0, 700 - (performance.now() - start))
      t1 = window.setTimeout(() => {
        setPhase('out')
        t2 = window.setTimeout(() => setPhase('gone'), 500)
      }, wait)
    }
    if (document.readyState === 'complete') done()
    else window.addEventListener('load', done, { once: true })
    return () => {
      window.removeEventListener('load', done)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])

  if (phase === 'gone') return null

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#B3132B_0,#7A0C1C_45%,#3A0610_100%)] text-white transition-opacity duration-500 ease-out lap:hidden motion-safe:animate-[splash-out_.6s_6s_forwards] ${phase === 'out' ? 'pointer-events-none opacity-0' : ''}`}
    >
      {/* Sekin aylanadigan sariq nur */}
      <div className="absolute top-[40%] left-1/2 -mt-[600px] -ml-[600px] size-[1200px] bg-[conic-gradient(transparent_0deg,transparent_70%,rgba(251,191,36,.12)_80%,transparent_90%)] motion-safe:animate-[splash-spin_7s_linear_infinite]" />

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-7 px-6">
        <div className="relative size-[132px] motion-safe:animate-[splash-pop_.8s_cubic-bezier(.2,.9,.3,1.2)_both]">
          <span className="absolute inset-0 rounded-full border-[2.5px] border-transparent border-t-[#FBBF24] border-r-[rgba(251,191,36,.35)] motion-safe:animate-[splash-spin_1.6s_linear_infinite]" />
          <span className="absolute inset-2.5 rounded-full border-2 border-transparent border-b-white/85 border-l-white/25 motion-safe:animate-[splash-spin_2.4s_linear_infinite_reverse]" />
          <span className="absolute inset-5 overflow-hidden rounded-full bg-white shadow-[0_0_0_6px_rgba(255,255,255,.12),0_10px_30px_rgba(0,0,0,.4)]">
            <Image src={roundLogo} alt="" priority unoptimized className="size-full object-cover" />
          </span>
        </div>

        <div className="flex flex-col items-center gap-2 text-center uppercase motion-safe:animate-[splash-rise_.8s_.35s_both]">
          <span className="text-xs font-semibold tracking-[.28em] text-[#FBBF24]">{city}</span>
          <span className="text-lg leading-[1.25] font-extrabold tracking-[.04em]">{name}</span>
        </div>

        <div className="relative h-[3px] w-[200px] overflow-hidden rounded-[3px] bg-white/15 motion-safe:animate-[splash-rise_.8s_.5s_both]">
          <span className="absolute top-0 left-0 h-[3px] w-20 rounded-[3px] bg-[linear-gradient(90deg,#FBBF24,#FDE68A)] motion-safe:animate-[splash-slide_1.3s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  )
}
