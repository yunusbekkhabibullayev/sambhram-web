import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

export default createMiddleware(routing)

export const config = {
  // Payload admin, API, Next ichki fayllari va statik fayllar til prefiksisiz qoladi.
  matcher: ['/((?!admin|api|_next|_vercel|.*\..*).*)'],
}
