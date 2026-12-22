import { author, origin, siteName } from './site'
import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import 'leaflet/dist/leaflet.css'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  applicationName: siteName,
  authors: [author]
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang='en'>
      <head>
        <link rel='describedby' href='/llms.txt' />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
