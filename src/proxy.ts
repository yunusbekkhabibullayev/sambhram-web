import createMiddleware from 'next-intl/middleware'
import { NextResponse, type NextRequest } from 'next/server'

import { routing } from './i18n/routing'

const intl = createMiddleware(routing)

/** Bazasiz demo rejimi (src/lib/cms.ts dagi demoMode bilan bir xil shart) */
const demoMode = !process.env.DATABASE_URL

export default function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const isCms = /^\/(admin|api)(\/|$)/.test(pathname)
  if (!isCms) return intl(req)
  if (!demoMode) return NextResponse.next()
  // Demo rejimida Payload ishga tushmaydi: 500 xato o'rniga aniq 503 javob qaytaramiz
  const headers = { 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' }
  if (pathname.startsWith('/api'))
    return NextResponse.json(
      { message: 'Demo mode: the CMS is not available.' },
      { status: 503, headers },
    )
  return new NextResponse(
    '<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin panel — demo</title><body style="font-family:system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 24px;line-height:1.6;color:#1a1a1a"><h1 style="font-size:24px">Admin panel demo rejimida o‘chirilgan</h1><p>Saytning ushbu nusxasi ma’lumotlar bazasiz ishlaydi, shuning uchun boshqaruv paneli mavjud emas.</p><p lang="en" style="color:#555">The admin panel is disabled in this demo: the site runs without a database.</p><p><a href="/" style="color:#B3132B;font-weight:700">← Bosh sahifa / Home</a></p></body></html>',
    { status: 503, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } },
  )
}

export const config = {
  // Payload admin va API faqat demo tekshiruvi uchun o'tadi; Next ichki va statik fayllar o'tmaydi.
  matcher: ['/((?!admin|api|_next|_vercel|.*\..*).*)', '/admin', '/admin/:path*', '/api/:path*'],
}
