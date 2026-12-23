import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import Script from 'next/script'
import { Inter, Playfair_Display } from 'next/font/google'
import { SITE } from '@/lib/constants'
import './globals.css'

const playfair = Playfair_Display({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-playfair', display: 'swap' })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'Eco Plants Group | Landscaping & Bulk Air-Purifying Plants, Bengaluru',
    template: '%s | Eco Plants Group',
  },
  description:
    'Landscaping for villas, hotels and offices, and farm-direct bulk supply of Areca Palm and air-purifying plants in Bengaluru. Since 2007.',
  keywords: [
    'landscaping company Bangalore',
    'vertical garden Bangalore',
    'areca palm wholesale Bangalore',
    'bulk indoor plants supplier Bangalore',
    'air purifying plants bulk',
    'office plants Bangalore',
  ],
  icons: { icon: '/brand/logo-butterfly.png' },
  openGraph: {
    title: 'Eco Plants Group — Landscaping & Bulk Air-Purifying Plants',
    description:
      'Gardens for villas, hotels & offices. Areca Palm and air-purifying plants in bulk, straight from our Bengaluru farm.',
    type: 'website',
    locale: 'en_IN',
    siteName: SITE.name,
  },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: true },
}

export const viewport: Viewport = { themeColor: '#1f3a2b' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body className="min-h-screen">
        {children}
        <Analytics />
        {process.env.NEXT_PUBLIC_HQ_URL && (
          <Script src={`${process.env.NEXT_PUBLIC_HQ_URL}/t.js`} data-site="eco" strategy="afterInteractive" />
        )}
      </body>
    </html>
  )
}
