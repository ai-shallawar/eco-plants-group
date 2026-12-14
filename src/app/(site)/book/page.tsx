import type { Metadata } from 'next'
import { PageHero } from '@/components/Blocks'
import { BookingSection } from '@/components/BookingSection'
import { WhatsAppIcon } from '@/components/Icons'
import { serviceOf } from '@/lib/booking-config'
import { PLANTS, SERVICES, SITE, waLink } from '@/lib/constants'

export const metadata: Metadata = {
  alternates: { canonical: '/book' },
  title: 'Book a Phone Consultation or Site Visit',
  description: `Book a phone consultation or a site visit with ${SITE.name}, Bengaluru, for landscaping, garden care or office plants. Pick a date and time that suits you.`,
}

/**
 * Links can pre-fill the form: /book?service=plants&plant=areca picks "Bulk plants" and ticks Areca Palm;
 * /book?service=landscaping&space=villa&area=1000 picks Landscaping, ticks Villa & Home Gardens and fills the area.
 * Unknown values are ignored.
 */
export default async function BookPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const q = await searchParams
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''
  const service = serviceOf(one(q.service))?.value ?? ''
  const plant = service === 'plants' ? PLANTS.find((p) => p.id === one(q.plant))?.id : undefined
  const space = service === 'landscaping' ? SERVICES.find((s) => s.id === one(q.space))?.id : undefined
  const area = Math.round(Number(one(q.area)))
  return (
    <>
      <PageHero
        eyebrow="Book a consultation"
        title="Start with a phone call"
        text="Every project starts with a short call with our team. Already spoken to us? Book your site visit below."
      />
      <BookingSection initialService={service} initialPlants={plant ? [plant] : []} initialLandscape={{ types: space ? [space] : [], extra: space && area > 0 && area < 10_000_000 ? String(area) : '' }}>
        <aside className="space-y-4">
          <div className="rounded-3xl bg-white p-6 text-forest">
            <p className="font-display text-xl">Farm &amp; office</p>
            <p className="text-bark">
              {SITE.address.street}, {SITE.address.city} {SITE.address.pincode}
            </p>
            <a href={SITE.google.maps} target="_blank" rel="noopener" className="mt-3 inline-block text-sm font-semibold text-leaf-dark">
              Get directions →
            </a>
          </div>
          <a
            href={waLink('Hi Eco Plants Group, I would like to book a consultation.')}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-4 rounded-3xl bg-[#25D366] p-6 text-white"
          >
            <WhatsAppIcon className="h-8 w-8" />
            <div>
              <p className="font-display text-xl">Prefer WhatsApp?</p>
              <p className="text-white/85">Message us and we&apos;ll fix a time.</p>
            </div>
          </a>
        </aside>
      </BookingSection>
    </>
  )
}
