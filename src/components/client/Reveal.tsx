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
 *
 * Telefonda (≤720px) boshqacha:
 * - Navbat ekranga birga kirgan elementlar orasida hisoblanadi (55ms oraliq, yuqoridan pastga).
 * - `data-reveal` belgili element boshqa animatsiyali blok ichida bo'lsa ham alohida chiqadi
 *   (avval karta, keyin ichidagi qatorlar).
 * - Birinchi ekrandagi elementlar ham animatsiya bilan chiqadi: yuklanish ekrani yopilgach boshlanadi.
 * - Harakatni kamaytirish yoqilgan bo'lsa faqat yengil paydo bo'lish qoladi (CSS).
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
const PHONE_MAX_STEP = 9
let PHONE = false

export function Reveal() {
  useEffect(() => {
    PHONE = window.matchMedia('(max-width: 720px)').matches
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches && !PHONE) return
    const root = document.documentElement
    root.classList.add('js-reveal')
    const main = document.querySelector('main')
    if (!main) return

    // Telefonda birinchi ochilishda yuklanish ekrani yopilguncha elementlar kutib turadi
    const splash =
      PHONE && !!document.querySelector('[data-splash]') && root.dataset.splashDone !== '1'
    let gated = splash
    let queue: HTMLElement[] = []

    /** Telefon: birga kirgan elementlar yuqoridan pastga (teng bo'lsa DOM tartibida) navbat bilan. */
    const showBatch = (els: HTMLElement[]) => {
      const tops = new Map(els.map((el) => [el, Math.round(el.getBoundingClientRect().top / 8)]))
      els.sort((a, b) => {
        const d = tops.get(a)! - tops.get(b)!
        if (d) return d
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
      })
      els.forEach((el, i) => {
        el.style.setProperty('--reveal-step', String(Math.min(i, PHONE_MAX_STEP)))
        show(el)
      })
    }

    const io = new IntersectionObserver(
      (entries) => {
        const batch: HTMLElement[] = []
        for (const e of entries) {
          if (!e.isIntersecting) continue
          io.unobserve(e.target)
          if (!PHONE) show(e.target as HTMLElement)
          else batch.push(e.target as HTMLElement)
        }
        if (!batch.length) return
        if (gated) queue.push(...batch)
        else showBatch(batch)
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )

    let fallback = 0
    const release = () => {
      if (!gated) return
      gated = false
      window.clearTimeout(fallback)
      // Ekrandan chiqib ketganlari (sahifa aylantirilgan bo'lsa) darhol ko'rinadi
      const visible = queue.filter((el) => el.getBoundingClientRect().top < window.innerHeight)
      queue = []
      if (visible.length) showBatch(visible)
    }
    if (splash) {
      window.addEventListener('splash-out', release, { once: true })
      fallback = window.setTimeout(release, 6000)
    }

    const inView = (el: Element) => {
      const r = el.getBoundingClientRect()
      return r.top < window.innerHeight && r.bottom > 0
    }

    /** initial = sahifa birinchi ochilishi: ekrandagi elementlar animatsiyasiz qoladi. */
    const scan = (initial: boolean) => {
      // Telefonda data-reveal belgili ichki element ham alohida chiqadi
      const own = (el: HTMLElement) => PHONE && el.hasAttribute('data-reveal')
      const found = [...main.querySelectorAll<HTMLElement>(SELECTOR)].filter(
        (el) =>
          !el.classList.contains('reveal') &&
          !el.dataset.revealDone &&
          !el.closest('[data-no-reveal]') &&
          (own(el) || !el.parentElement?.closest('.reveal, [data-reveal-done]')),
      )
      // Ichma-ich elementlardan faqat eng tashqisi animatsiya qilinadi
      const targets = found.filter(
        (el) => own(el) || !found.some((o) => o !== el && o.contains(el)),
      )
      const steps = new Map<Element, number>()
      for (const el of targets) {
        // data-stagger ichida elementlar ota-onasidan qat'i nazar shu blok tartibida ketma-ket chiqadi
        const group = el.parentElement?.closest('[data-stagger]') ?? el.parentElement
        const n = steps.get(group!) ?? 0
        steps.set(group!, n + 1)
        if (initial && inView(el) && !splash) {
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
      window.removeEventListener('splash-out', release)
      window.clearTimeout(fallback)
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
  window.setTimeout(
    () => {
      el.dataset.revealDone = '1'
      el.classList.remove('reveal', 'is-revealed')
      el.style.removeProperty('--reveal-step')
    },
    PHONE ? 500 + step * 55 : 800 + step * 90,
  )
}

/** "1 450+" kabi qiymatlarni 0 dan sanab chiqadi; raqam bo'lmasa tegilmaydi. */
function countUp(scope: HTMLElement, instant: boolean) {
  const els = scope.matches('[data-countup]')
    ? [scope]
    : [...scope.querySelectorAll<HTMLElement>('[data-countup]')]
  for (const el of els) {
    if (el.dataset.counted) continue
    el.dataset.counted = '1'
    const text = el.textContent ?? ''
    const m = text.match(/^(\D*)([\d\s ]+)(.*)$/)
    if (!m || instant) continue
    const target = Number(m[2].replace(/\D/g, ''))
    if (!target) continue
    const fmt = (n: number) =>
      m[1] + (target >= 1000 ? n.toLocaleString('ru-RU').replace(/,/g, ' ') : String(n)) + m[3]
    // Kichik sonlar (3, 5, 14) ham sanaladi, lekin qisqaroq
    const duration = target < 10 ? 700 : target < 100 ? 1000 : 1400
    const start = performance.now()
    el.style.fontVariantNumeric = 'tabular-nums'
    // Sanash paytida eni yakuniy qiymatnikicha qoladi — yonidagi birlik va matn siljimaydi
    el.style.minWidth = `${el.getBoundingClientRect().width}px`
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
