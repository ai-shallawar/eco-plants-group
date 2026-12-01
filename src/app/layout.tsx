import type { Metadata, Viewport } from 'next'
import { Fraunces, Inter } from 'next/font/google'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { MobileActionBar } from '@/components/MobileActionBar'
import { SITE } from '@/lib/constants'
import './globals.css'

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' })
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
    siteName: SITE.name,
  },
}

export const viewport: Viewport = { themeColor: '#1f3a2b' }

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LandscapingBusiness',
  name: SITE.name,
  slogan: SITE.tagline,
  foundingDate: String(SITE.established),
  telephone: SITE.phoneRaw,
  email: SITE.email,
  url: SITE.url,
  areaServed: 'Bengaluru',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Kaggalipura, Bengaluru',
    addressRegion: 'Karnataka',
    addressCountry: 'IN',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Navbar />
        <main className="pb-16 md:pb-0">{children}</main>
        <Footer />
        <MobileActionBar />
      </body>
    </html>
  )
}
