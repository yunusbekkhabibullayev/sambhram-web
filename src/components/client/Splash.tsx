'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

import roundLogo from '@/assets/sambhram-round.webp'

/**
 * Yuklanish ekrani (barcha ekranlarda, karsu.uz kabi): sayt birinchi ochilganda butun ekranni
 * egallaydi, sahifa tayyor bo'lgach sekin yo'qoladi. Sayt ichida o'tishlarda qayta ko'rinmaydi.
 * JavaScript ishlamasa ham CSS 6 soniyadan keyin uni yashiradi.
 */
export function Splash({ city, name }: { city: string; name: string }) {
  const [phase, setPhase] = useState<'on' | 'out' | 'gone'>('on')

  useEffect(() => {
    // Hamma rasm yuklanishini (load) kutmaymiz: sahifa chizilgach qisqa vaqtda yo'qoladi,
    // rasmlar orqada yuklanaveradi (sekin internetda ham matn darhol ko'rinadi)
    const t1 = window.setTimeout(() => {
      setPhase('out')
      // Sahifa animatsiyalari (Reveal) shu paytdan boshlanadi
      document.documentElement.dataset.splashDone = '1'
      window.dispatchEvent(new Event('splash-out'))
    }, 450)
    const t2 = window.setTimeout(() => setPhase('gone'), 650)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])

  if (phase === 'gone') return null

  // "Sambhram" so'zi katta qatorda, qolgani ("universiteti", "University", "Университет") ostida
  const words = name.split(' ')
  const k = Math.max(
    0,
    words.findIndex((w) => /sambhram|самбхрам/i.test(w)),
  )
  const brand = words[k]
  const rest = words.filter((_, i) => i !== k).join(' ')

  return (
    <div
      aria-hidden="true"
      data-splash
      className={`fixed inset-0 z-[100] overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#B3132B_0,#7A0C1C_45%,#3A0610_100%)] text-white transition-opacity duration-200 ease-out animate-[splash-out_.3s_6s_forwards] ${phase === 'out' ? 'pointer-events-none opacity-0' : ''}`}
    >
      {/* Sekin aylanadigan sariq nur */}
      {/* Aylanuvchi nur: doira shaklida, ekranni to'liq qoplaydi va chetlari yumshoq so'nadi —
          aylanganda kvadrat qirralari ko'rinmaydi */}
      <div className="absolute top-[40%] left-1/2 size-[max(220vmax,1400px)] -translate-x-1/2 -translate-y-1/2 rounded-full [mask-image:radial-gradient(closest-side,#000_45%,transparent_100%)] bg-[conic-gradient(transparent_0deg,transparent_70%,rgba(251,191,36,.12)_80%,transparent_90%)] motion-safe:animate-[splash-spin_7s_linear_infinite]" />

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-8 px-6">
        <div className="relative size-[176px] motion-safe:animate-[splash-pop_.5s_cubic-bezier(0.23,1,0.32,1)_both] motion-reduce:animate-[splash-fade_.4s_ease_both]">
          <span className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#FBBF24] border-r-[rgba(251,191,36,.35)] motion-safe:animate-[splash-spin_1.2s_linear_infinite]" />
          <span className="absolute inset-3 rounded-full border-2 border-transparent border-b-white/85 border-l-white/25 motion-safe:animate-[splash-spin_1.8s_linear_infinite_reverse]" />
          <span className="absolute inset-6 overflow-hidden rounded-full bg-white p-[3px] shadow-[0_0_0_6px_rgba(255,255,255,.12),0_14px_36px_rgba(0,0,0,.4)]">
            <Image
              src={roundLogo}
              alt=""
              priority
              unoptimized
              className="size-full rounded-full object-cover"
            />
          </span>
        </div>

        {/* Nom uch qatorda: shahar, katta "SAMBHRAM", qolgani keng harflarda */}
        <div className="flex flex-col items-center text-center uppercase">
          <span className="mr-[-.32em] text-sm leading-none font-bold tracking-[.32em] text-[#FBBF24] motion-safe:animate-[splash-rise_.45s_.12s_cubic-bezier(0.23,1,0.32,1)_both] motion-reduce:animate-[splash-fade_.4s_ease_both]">
            {city}
          </span>
          <span className="mt-3.5 text-[34px] leading-none font-extrabold tracking-[-0.02em] motion-safe:animate-[splash-rise_.45s_.17s_cubic-bezier(0.23,1,0.32,1)_both] motion-reduce:animate-[splash-fade_.4s_ease_both]">
            {brand}
          </span>
          {rest && (
            <span className="mt-2 mr-[-.3em] text-lg leading-none font-bold tracking-[.3em] text-white/[.88] motion-safe:animate-[splash-rise_.45s_.24s_cubic-bezier(0.23,1,0.32,1)_both] motion-reduce:animate-[splash-fade_.4s_ease_both]">
              {rest}
            </span>
          )}
        </div>

        <div className="relative h-[3px] w-[220px] overflow-hidden rounded-[3px] bg-white/[.18] motion-safe:animate-[splash-rise_.45s_.3s_cubic-bezier(0.23,1,0.32,1)_both] motion-reduce:animate-[splash-fade_.4s_ease_both]">
          <span className="absolute top-0 left-0 h-[3px] w-20 rounded-[3px] bg-[linear-gradient(90deg,#FBBF24,#FDE68A)] motion-safe:animate-[splash-slide_1.1s_cubic-bezier(0.77,0,0.175,1)_infinite]" />
        </div>
      </div>
    </div>
  )
}
