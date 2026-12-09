import type { Metadata } from 'next'
import { PageHero } from '@/components/Blocks'
import { BookingSection } from '@/components/BookingSection'
import { WhatsAppIcon } from '@/components/Icons'
import { SITE, waLink } from '@/lib/constants'

export const metadata: Metadata = {
  alternates: { canonical: '/book' },
  title: 'Book a Phone Consultation or Site Visit',
  description: `Book a phone consultation or a site visit with ${SITE.name}, Bengaluru, for landscaping, garden care or office plants. Pick a date and time that suits you.`,
}

export default function BookPage() {
  return (
    <>
      <PageHero
        eyebrow="Book a consultation"
        title="Start with a phone call"
        text="Every project starts with a short call with our team. Already spoken to us? Book your site visit below."
      />
      <BookingSection>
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
