import type { Metadata } from 'next'
import { Container, PageHero } from '@/components/Blocks'
import { BookingForm } from '@/components/BookingForm'
import { WhatsAppIcon } from '@/components/Icons'
import { SITE, waLink } from '@/lib/constants'

export const metadata: Metadata = {
  alternates: { canonical: '/book' },
  title: 'Book a Visit — Farm, Site Visit or Call',
  description: `Book a farm visit, a landscaping site visit or a call with ${SITE.name}, Bengaluru. Pick a date and a time that suits you.`,
}

export default function BookPage() {
  return (
    <>
      <PageHero eyebrow="Book a visit" title="Pick a time that suits you" text={`${SITE.visits}. Choose a date and time below and we'll be ready for you.`} />
      <section className="py-12 md:py-20">
        <Container className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <BookingForm />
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
              href={waLink('Hi Eco Plants Group, I would like to book a visit.')}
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
        </Container>
      </section>
    </>
  )
}
