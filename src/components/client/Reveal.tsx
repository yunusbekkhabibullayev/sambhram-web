'use client'

import { useEffect } from 'react'

/**
 * Scroll paytida paydo bo'lish (reveal) va raqamlarni sanash animatsiyasi.
 *
 * Sahifalarga alohida klass yozish shart emas: `main` ichidagi sarlavhalar, kartalar,
 * yumaloq bloklar, ro'yxat bandlari, tugmalar, jadvallar, rasmlar va `data-reveal` belgisi qo'yilgan elementlar avtomatik
 * belgilanadi. Bir ota-ona ichidagi elementlar ketma-ket (90ms oraliq bilan) chiqadi.
 * `data-stagger` blokidagi elementlar esa ichma-ich joylashgan bo'lsa ham blok tartibida ketma-ket chiqadi.
 * `data-no-reveal` ichidagi elementlarga (masalan, hero slayder) tegilmaydi.
 *
 * - Sahifa ochilganda ekranda turgan elementlar darhol ko'rinadi (miltillash bo'lmaydi).
 * - Sahifalar orasida o'tilganda yangi kontent ham animatsiya bilan chiqadi.
 * - `prefers-reduced-motion: reduce` bo'lsa hech narsa qilinmaydi.
 */
const SELECTOR = [
  '[data-reveal]',
  'main h2',
  'main h2 + p',
  'main .card',
  'main .box',
  'main .cms-img',
  'main table',
  'main form',
  // Kartaga o'xshash bloklar (yumaloq burchakli), ro'yxat bandlari, tugmalar, xarita
  'main [class*="rounded-3xl"]',
  'main [class*="rounded-[28px]"]',
  'main [class*="rounded-[20px]"]',
  'main [class*="rounded-[22px]"]',
  'main li',
  'main h3',
  'main .btn',
  'main .chip',
  'main iframe',
].join(',')

const MAX_STEP = 5

export function Reveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    root.classList.add('js-reveal')
    const main = document.querySelector('main')
    if (!main) return

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          show(e.target as HTMLElement)
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )

    const inView = (el: Element) => {
      const r = el.getBoundingClientRect()
      return r.top < window.innerHeight && r.bottom > 0
    }

    /** initial = sahifa birinchi ochilishi: ekrandagi elementlar animatsiyasiz qoladi. */
    const scan = (initial: boolean) => {
      const found = [...main.querySelectorAll<HTMLElement>(SELECTOR)].filter(
        (el) =>
          !el.classList.contains('reveal') &&
          !el.dataset.revealDone &&
          !el.closest('[data-no-reveal]') &&
          !el.parentElement?.closest('.reveal, [data-reveal-done]'),
      )
      // Ichma-ich elementlardan faqat eng tashqisi animatsiya qilinadi
      const targets = found.filter((el) => !found.some((o) => o !== el && o.contains(el)))
      const steps = new Map<Element, number>()
      for (const el of targets) {
        // data-stagger ichida elementlar ota-onasidan qat'i nazar shu blok tartibida ketma-ket chiqadi
        const group = el.parentElement?.closest('[data-stagger]') ?? el.parentElement
        const n = steps.get(group!) ?? 0
        steps.set(group!, n + 1)
        if (initial && inView(el)) {
          // Sahifa ochilganda ko'rinib turgan element: animatsiyasiz, darhol tayyor
          el.dataset.revealDone = '1'
          countUp(el, true)
          continue
        }
        el.style.setProperty('--reveal-step', String(Math.min(n, MAX_STEP)))
        el.classList.add('reveal')
        io.observe(el)
      }
    }

    scan(true)
    // Yangi kontent (sahifa almashishi, filtr): MutationObserver chizishdan oldin ishlaydi,
    // shuning uchun element yashirin holatdan boshlab silliq chiqadi
    const mo = new MutationObserver(() => scan(false))
    mo.observe(main, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
      // Kuzatilmay qolgan elementlar yashirin qolmasin (StrictMode'da effekt qayta ishga tushadi)
      for (const el of main.querySelectorAll<HTMLElement>('.reveal')) {
        el.classList.remove('reveal', 'is-revealed')
        el.style.removeProperty('--reveal-step')
      }
      root.classList.remove('js-reveal')
    }
  }, [])

  return null
}

function show(el: HTMLElement) {
  el.classList.add('is-revealed')
  countUp(el, false)
  // Animatsiya tugagach reveal klasslari olib tashlanadi: kartalarning o'z hover
  // transition'i (tez, kechikishsiz) yana ishlay boshlaydi
  const step = Number(el.style.getPropertyValue('--reveal-step')) || 0
  window.setTimeout(() => {
    el.dataset.revealDone = '1'
    el.classList.remove('reveal', 'is-revealed')
    el.style.removeProperty('--reveal-step')
  }, 800 + step * 90)
}

/** "1 450+" kabi qiymatlarni 0 dan sanab chiqadi; raqam bo'lmasa tegilmaydi. */
function countUp(scope: HTMLElement, instant: boolean) {
  const els = scope.matches('[data-countup]') ? [scope] : [...scope.querySelectorAll<HTMLElement>('[data-countup]')]
  for (const el of els) {
    if (el.dataset.counted) continue
    el.dataset.counted = '1'
    const text = el.textContent ?? ''
    const m = text.match(/^(\D*)([\d\s ]+)(.*)$/)
    if (!m || instant) continue
    const target = Number(m[2].replace(/\D/g, ''))
    if (!target) continue
    const fmt = (n: number) => m[1] + (target >= 1000 ? n.toLocaleString('ru-RU').replace(/,/g, ' ') : String(n)) + m[3]
    // Kichik sonlar (3, 5, 14) ham sanaladi, lekin qisqaroq
    const duration = target < 10 ? 700 : target < 100 ? 1000 : 1400
    const start = performance.now()
    el.style.fontVariantNumeric = 'tabular-nums'
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      el.textContent = fmt(Math.round(target * eased))
      if (p < 1) requestAnimationFrame(tick)
      else el.textContent = text
    }
    requestAnimationFrame(tick)
  }
}
