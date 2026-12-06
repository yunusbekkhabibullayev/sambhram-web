import { expect, test, type Page } from '@playwright/test'

/**
 * Seed qilingan baza kerak: `npm run db:up && npm run seed && npm run seed:real`.
 * Formalar faqat tekshiruv (validatsiya) bo'yicha sinaladi — testlar bazaga ariza yozmaydi.
 */

/** seed:real yozadigan yangilik (sambhram.uz'dagi real maqola). */
const NEWS = '/yangiliklar/jizzax-sambhram-universiteti-vakillari-national-ai-hackathon-goliblari-safidan'

const PAGES = [
  '',
  '/universitet',
  '/talim',
  '/talim/bba',
  '/qabul',
  '/yangiliklar',
  NEWS,
  '/ilm-fan',
  '/xalqaro',
  '/talabalar-hayoti',
  '/ochiq-malumotlar',
  '/aloqa',
  '/qidiruv?q=it',
]
const LOCALES = ['uz', 'en', 'ru'] as const

/** Sahifa matnida tarjimasiz kalit yoki "undefined" qolmaganini tekshiradi. */
async function expectCleanText(page: Page) {
  const text = await page.locator('body').innerText()
  expect(text).not.toMatch(/\bundefined\b|\bnull\b|MISSING_MESSAGE|\b[a-z]+\.[a-z]+[A-Z][a-zA-Z]+\b/)
}

for (const locale of LOCALES) {
  test.describe(`sahifalar — ${locale}`, () => {
    for (const path of PAGES) {
      test(`${locale}${path || '/'} ochiladi`, async ({ page }) => {
        const res = await page.goto(`/${locale}${path}`)
        expect(res?.status()).toBe(200)
        await expect(page.locator('html')).toHaveAttribute('lang', locale)
        await expect(page.locator('h1').first()).toBeVisible()
        await expectCleanText(page)
      })
    }
  })
}

test("noma'lum sahifa 404 qaytaradi", async ({ page }) => {
  const res = await page.goto('/uz/bunday-sahifa-yoq')
  expect(res?.status()).toBe(404)
})

test("bosh manzil /uz ga yo'naltiradi", async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/uz$/)
})

test("til almashtirgich joriy sahifada tilni o'zgartiradi", async ({ page }) => {
  await page.goto('/uz/talim')
  await page.getByRole('group', { name: 'Til' }).first().getByRole('link', { name: 'EN' }).click()
  await expect(page).toHaveURL(/\/en\/talim$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('yangiliklar turkum filtri', async ({ page }) => {
  await page.goto('/uz/yangiliklar')
  const filter = page.getByRole('navigation', { name: "Turkum bo'yicha saralash" })
  await filter.getByRole('link', { name: 'Ilm-fan' }).click()
  await expect(page).toHaveURL(/turkum=ilm-fan/)
  await expect(filter.getByRole('link', { name: 'Ilm-fan' })).toHaveAttribute('aria-current', 'page')
})

test("ochiq ma'lumotlar bo'limlari", async ({ page }) => {
  await page.goto('/uz/ochiq-malumotlar')
  await page.getByRole('link', { name: /Moliyaviy hisobotlar/ }).click()
  await expect(page).toHaveURL(/bolim=finance/)
  await expect(page.getByRole('heading', { level: 2, name: 'Moliyaviy hisobotlar' })).toBeVisible()
})

test("yo'nalishlar daraja filtri", async ({ page }) => {
  await page.goto('/uz/talim')
  await page.getByRole('button', { name: 'Magistratura' }).click()
  await expect(page.getByRole('link', { name: /MBA/ }).first()).toBeVisible()
  await page.goto('/uz/talim/bba')
  await expect(page.locator('h1')).toContainText('BBA')
  // O'quv reja admin paneldan kiritilgan bo'lsa, kurs tablari ishlashi kerak
  const tab = page.getByRole('button', { name: /2-kurs/ })
  if (await tab.count()) {
    await tab.click()
    await expect(tab).toHaveAttribute('aria-pressed', 'true')
  }
})

test('FAQ ochiladi', async ({ page }) => {
  await page.goto('/uz/qabul')
  const item = page.locator('#faq details').first()
  await item.locator('summary').click()
  await expect(item).toHaveAttribute('open', '')
})

test('qidiruv natija beradi', async ({ page }) => {
  await page.goto('/uz/qidiruv?q=Biznes')
  await expect(page.getByRole('status')).toContainText('Biznes')
  await expect(page.locator('main ul li a').first()).toBeVisible()
})

test("ariza formasi bo'sh yuborilsa xato ko'rsatadi va qiymatni saqlaydi", async ({ page }) => {
  await page.goto('/uz/qabul')
  const form = page.locator('#ariza form')
  if (!(await form.count())) {
    // Qabul yopiq (admin panelda "Qabul ochiq" o'chirilgan): forma o'rniga xabar chiqadi
    await expect(page.locator('#ariza').getByRole('status')).toContainText('Qabul hozircha yopiq')
    return
  }
  await form.getByLabel('Familiya va ism').fill('Sinov Testov')
  await form.getByRole('button', { name: 'Arizani yuborish' }).click()
  await expect(form.getByRole('alert').first()).toBeVisible()
  await expect(form.getByLabel('Familiya va ism')).toHaveValue('Sinov Testov')
  await expect(form.getByText("Telefon raqamni to'g'ri kiriting")).toBeVisible()
})

test('murojaat formasi tekshiruvi', async ({ page }) => {
  await page.goto('/uz/aloqa')
  const form = page.locator('main form')
  await form.getByRole('button', { name: 'Yuborish' }).click()
  await expect(form.getByRole('alert').first()).toBeVisible()
})

test('mobil menyu ochiladi va yopiladi @mobile', async ({ page }) => {
  await page.goto('/uz')
  const toggle = page.getByRole('button', { name: 'Menyuni ochish' })
  await toggle.click()
  const menu = page.getByRole('navigation', { name: 'Mobil menyu' })
  await expect(menu).toBeVisible()
  await menu.getByRole('link', { name: 'Yangiliklar' }).click()
  await expect(page).toHaveURL(/\/uz\/yangiliklar$/)
  await expect(menu).toBeHidden()
})

test.describe('responsive', () => {
  const widths = [390, 768, 1024, 1440]
  const sample = ['', '/talim/bba', '/qabul', NEWS, '/ochiq-malumotlar', '/aloqa']
  for (const width of widths) {
    test(`${width}px: gorizontal toshish yo'q, tugmalar >= 44px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const path of sample) {
        await page.goto(`/uz${path}`)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        expect(overflow, `${path} toshib chiqdi`).toBeLessThanOrEqual(0)
        if (width < 721) {
          const small = await page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>('main a, main button, main select, main input:not([type=hidden]), summary')]
              .filter((e) => {
                const r = e.getBoundingClientRect()
                if (!r.width || !r.height || e.closest('[aria-hidden=true], p, td, .prose-uz, nav[aria-label=Breadcrumb]')) return false
                if (e instanceof HTMLInputElement && e.type === 'checkbox') return (e.closest('label')?.getBoundingClientRect().height ?? 0) < 44
                return getComputedStyle(e).display !== 'inline' && r.height < 44
              })
              .map((e) => `${e.tagName}:${(e.textContent || '').trim().slice(0, 30)}`),
          )
          expect(small, `${path}: kichik bosish maydonlari`).toEqual([])
        }
      }
    })
  }
})
