import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { MobileActionBar } from '@/components/MobileActionBar'
import { businessSchema, JsonLd, websiteSchema } from '@/lib/seo'

/** Public website: navigation, footer and structured data. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={businessSchema} />
      <JsonLd data={websiteSchema} />
      <Navbar />
      <main className="pb-16 md:pb-0">{children}</main>
      <Footer />
      <MobileActionBar />
    </>
  )
}
