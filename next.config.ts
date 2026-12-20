import type { NextConfig } from 'next'

const year = 31536000

const config: NextConfig = {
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
export default config
