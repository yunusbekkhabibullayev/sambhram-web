import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

// Xavfsizlik sarlavhalari. CSP'da 'unsafe-inline' qoladi: Next.js sahifaga inline skript qo'shadi,
// nonce esa har sahifani dinamik renderga majburlaydi. Admin panel va API'ga (/admin, /api) CSP qo'yilmaydi.
const isDev = process.env.NODE_ENV !== 'production'
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? ' ws: wss:' : ''}`,
  "frame-src 'self' https://www.google.com https://maps.google.com",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
]

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // Kirillcha slug lotinchaga o'zgartirilgan yangilik: eski manzil (ulashilgan havolalar) yangisiga olib boradi
  async redirects() {
    const oldSlug = encodeURI(
      '2023-йил-8-aprel-kuni-ozbekistonda-ayollar-uchun-gap-it-klubi-doirasida-yangi',
    )
    return [
      {
        source: `/:locale(uz|en|ru)/yangiliklar/${oldSlug}`,
        destination:
          '/:locale/yangiliklar/2023-yil-8-aprel-kuni-ozbekistonda-ayollar-uchun-gap-it-klubi-doirasida-yangi',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // public/media fayllari (rasm, logotip, PDF) nomi xeshsiz: brauzer 7 kun saqlaydi, keyin fonda yangilaydi
      {
        source: '/media/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' },
        ],
      },
      {
        source: '/:path((?!admin|api).*)',
        headers: [{ key: 'Content-Security-Policy', value: csp }],
      },
    ]
  },
  // Bazasiz demo rejimida kontent shu fayldan o'qiladi (src/lib/snapshot.ts)
  outputFileTracingIncludes: { '/**': ['./src/data/snapshot.json'] },
  images: {
    // Optimallashtirilgan rasm nusxasi 30 kun saqlanadi (birinchi optimallashtirish sekin)
    minimumCacheTTL: 2592000,
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      // Demo rejimidagi rasmlar (public/media, npm run snapshot)
      {
        pathname: '/media/**',
      },
      // 3D ikonkalar (public/icons)
      {
        pathname: '/icons/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false })
