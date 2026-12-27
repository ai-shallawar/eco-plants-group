import { Anek_Latin } from 'next/font/google'
import { ButterflyGuide } from '@/components/home/ButterflyGuide'
import { CookieChoice } from '@/components/CookieChoice'
import { EcoChat } from '@/components/EcoChat'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { MobileActionBar } from '@/components/MobileActionBar'
import { businessSchema, JsonLd, websiteSchema } from '@/lib/seo'

const anek = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--font-anek', display: 'swap' })

/** Public website: navigation, footer and structured data. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site ${anek.variable}`}>
      <JsonLd data={businessSchema} />
      <JsonLd data={websiteSchema} />
      <Navbar />
      <main className="pb-16 md:pb-0">{children}</main>
      <Footer />
      <MobileActionBar />
      <ButterflyGuide />
      <EcoChat />
      <CookieChoice />
    </div>
  )
}
