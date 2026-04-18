import type { Metadata } from 'next'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import './globals.css'
import '@/styles/theme.css'

export const metadata: Metadata = {
  title: 'Eco Plants Group | Areca Palm Landscaping Services in Bengaluru',
  description:
    'Professional landscaping company in Bengaluru specializing in Areca Palm cultivation, balcony garden, terrace garden, vertical garden and per sqft garden development services.',
  keywords:
    'landscaping Bangalore, areca palm supplier Bangalore, terrace garden Bangalore, balcony garden Bangalore, vertical garden Bangalore',
  authors: [{ name: 'Eco Plants Group' }],
  openGraph: {
    title: 'Eco Plants Group | Areca Palm Landscaping Services in Bengaluru',
    description:
      'Professional landscaping company since 2007 specializing in Areca Palm cultivation and garden design.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#059669" />
      </head>
      <body className="min-h-screen bg-white font-sans text-gray-900">
        <Navbar />
        <main className="pt-[80px] md:pt-[56px]">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
