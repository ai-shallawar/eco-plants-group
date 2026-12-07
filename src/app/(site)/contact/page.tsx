import type { Metadata } from 'next'
import { Container, PageHero } from '@/components/Blocks'
import { EnquiryForm } from '@/components/EnquiryForm'
import { PhoneIcon, WhatsAppIcon } from '@/components/Icons'
import { SITE, waLink } from '@/lib/constants'

export const metadata: Metadata = {
  alternates: { canonical: '/contact' },
  title: 'Contact — Free Site Visit & Bulk Plant Quotes',
  description: 'Call or WhatsApp Eco Plants Group for landscaping quotes and bulk plant prices in Bengaluru.',
}

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let's talk greenery"
        text="Landscaping or bulk plants — WhatsApp is the fastest way to reach us."
      />
      <section className="py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-4">
            <a
              href={waLink('Hi Eco Plants Group, I have an enquiry.')}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-4 rounded-3xl bg-[#25D366] p-6 text-white"
            >
              <WhatsAppIcon className="h-8 w-8" />
              <div>
                <p className="font-display text-xl">WhatsApp</p>
                <p className="text-white/85">Usually replies within minutes</p>
              </div>
            </a>
            <a href={`tel:${SITE.phoneRaw}`} className="flex items-center gap-4 rounded-3xl bg-white p-6 text-forest">
              <PhoneIcon className="h-8 w-8 text-leaf-dark" />
              <div>
                <p className="font-display text-xl">{SITE.phone}</p>
                <p className="text-bark">Call us</p>
              </div>
            </a>
            <div className="rounded-3xl bg-white p-6 text-forest">
              <p className="font-display text-xl">Farm &amp; office</p>
              <p className="text-bark">
                {SITE.address.street}, {SITE.address.city}, {SITE.address.region} {SITE.address.pincode}
              </p>
              <p className="mt-4 text-sm font-semibold">{SITE.visits}.</p>
              <p className="text-sm text-bark">Please book on WhatsApp before you come, so our team is ready for you.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={waLink('Hi Eco Plants Group, I would like to book a visit to your farm.')}
                  target="_blank"
                  rel="noopener"
                  className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white"
                >
                  Book a visit
                </a>
                <a href={SITE.google.maps} target="_blank" rel="noopener" className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-cream">
                  Get directions
                </a>
                <a href={SITE.google.profile} target="_blank" rel="noopener" className="rounded-full border border-forest/15 px-4 py-2 text-sm font-semibold">
                  ★ {SITE.google.rating} on Google
                </a>
              </div>
              <a href={`mailto:${SITE.email}`} className="mt-2 block text-leaf-dark">
                {SITE.email}
              </a>
              <a href={`mailto:${SITE.altEmail}`} className="block text-leaf-dark">
                {SITE.altEmail}
              </a>
            </div>
          </div>
          <EnquiryForm />
        </Container>
      </section>
    </>
  )
}
