import type { NextConfig } from 'next'

import createNextIntlPlugin from 'next-intl/plugin'

const year = 31536000

const config: NextConfig = {
  async redirects() {
    return [
      { source: '/en', destination: '/', permanent: true },
      { source: '/en/:path+', destination: '/:path+', permanent: true }
    ]
  },
  async rewrites() {
    return {
      fallback: [
        // Keep links from previously shared English cards working.
        {
          source: '/images/aa85dbc22a063a1f623f.png',
          destination: '/social/en.png'
        },
        {
          source: '/images/2b65bcfe09b0a3566b81.jpg',
          destination: '/social/7-things-you-probably-missed-in-gta-6/en.jpg'
        }
      ],
      beforeFiles: [
        '/',
        '/about',
        '/blog/:slug*',
        '/:topic(best-side-quests|secrets|map|easter-eggs|random-encounters)'
      ].map((source) => ({
        source,
        destination: source === '/' ? '/en' : '/en' + source
      }))
    }
  },
  images: {
    localPatterns: [{ pathname: '/images/**', search: '' }],
    formats: ['image/webp'],
    minimumCacheTTL: year,
    qualities: [82, 90],
    deviceSizes: [384, 480, 640, 768, 960, 1200, 1600, 1920],
    imageSizes: [256, 320]
  },
  async headers() {
    return ['/images/:path*', '/tiles/:path*', '/overview-:hash.webp'].map(
      (source) => ({
        source,
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          },
          {
            key: 'Vercel-CDN-Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      })
    )
  }
}
export default createNextIntlPlugin('./app/request.ts')(config)
