import type { Metadata } from 'next'
import { CareGrid, Container, CtaBand, Eyebrow, PageHero, SectionHeading, ServiceGrid, Testimonials } from '@/components/Blocks'
import { EnquiryForm } from '@/components/EnquiryForm'
import { Estimator } from '@/components/Estimator'
import Link from 'next/link'
import { PhoneIcon, WhatsAppIcon } from '@/components/Icons'
import { AutoVideo } from '@/components/AutoVideo'
import { WorkReels } from '@/components/Media'
import { Reveal } from '@/components/Reveal'
import { VIDEOS } from '@/lib/media'
import { PROCESS, SERVICES, waLink } from '@/lib/constants'

export const metadata: Metadata = {
  alternates: { canonical: '/landscaping' },
  title: 'Landscaping Company in Bengaluru — Villas, Hotels, Offices & Vertical Gardens',
  description:
    'Indoor, outdoor and vertical garden landscaping in Bengaluru, plus garden maintenance, cleaning, lawn care, re-potting and gardeners on hire. Free site visit within 5 km.',
}

export default function LandscapingPage() {
  return (
    <>
      <PageHero
        eyebrow="Eco Plants Group · Landscaping"
        title="Landscaping for villas, hotels & offices"
        text="Indoor, outdoor and vertical gardens across Bengaluru — designed, planted and maintained by our own team."
        media={
          <AutoVideo
            src={VIDEOS.pergola.src}
            poster={VIDEOS.pergola.poster}
            label={VIDEOS.pergola.title}
            className="h-full w-full object-cover"
          />
        }
      >
        {/* Two ways to start: a site visit fixed on WhatsApp, or a free phone consultation booked on /book */}
        <a
          href={waLink('Hi Eco Plants Group, I would like a site visit for landscaping.')}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-2 rounded-full bg-leaf px-6 py-3.5 font-semibold text-forest-deep"
        >
          <WhatsAppIcon /> Book site visit on WhatsApp
        </a>
        <Link href="/book?service=landscaping" className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-6 py-3.5 font-semibold">
          <PhoneIcon /> Book free phone consultation
        </Link>
        <a href="#estimate" className="self-center px-2 py-3.5 font-semibold text-cream/80 underline underline-offset-4 hover:text-cream">
          Estimate cost
        </a>
      </PageHero>

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeading eyebrow="Services" title="What we build" />
          <div className="mt-10">
            <ServiceGrid />
          </div>
        </Container>
      </section>

      <section id="care" className="scroll-mt-24 bg-sand/40 py-16 md:py-24">
        <Container>
          <SectionHeading
            eyebrow="Garden care & on-call work"
            title="Cleaning, re-potting, gardeners and more"
            text="Already have a garden? We take one-time jobs and regular care. Send a few photos on WhatsApp and we'll quote quickly."
          />
          <div className="mt-10">
            <CareGrid />
          </div>
        </Container>
      </section>

      <WorkReels />

      <section id="estimate" className="scroll-mt-24 bg-white py-16 md:py-24">
        <Container className="grid items-start gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Pricing"
              title="Simple per-sq-ft pricing"
              text="Starting rates below. The final price depends on site condition, design, plant sizes, materials and irrigation."
            />
            <Reveal className="mt-8 overflow-hidden rounded-2xl border border-forest/10">
              <table className="w-full text-left">
                <thead className="bg-cream text-sm text-bark">
                  <tr>
                    <th className="px-5 py-3 font-medium">Space</th>
                    <th className="px-5 py-3 font-medium">₹ / sq ft</th>
                  </tr>
                </thead>
                <tbody>
                  {SERVICES.map((s) => (
                    <tr key={s.id} className="border-t border-forest/10">
                      <td className="px-5 py-3 text-forest">{s.title}</td>
                      <td className="px-5 py-3 font-semibold text-forest">
                        {s.rate.min} – {s.rate.max}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          </div>
          <Reveal delay={120}>
            <Estimator />
          </Reveal>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeading eyebrow="Process" title="From site visit to green" center />
          <div className="mt-12 grid gap-4 md:grid-cols-4">
            {PROCESS.map((p, i) => (
              <Reveal key={p.title} delay={i * 80}>
                <div className="h-full rounded-3xl border border-forest/10 bg-white p-6">
                  <p className="font-display text-4xl text-leaf">0{i + 1}</p>
                  <p className="mt-3 font-display text-xl text-forest">{p.title}</p>
                  <p className="mt-2 text-bark">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <Testimonials />

      <section className="bg-white py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow>Get started</Eyebrow>
            <h2 className="mt-3 text-3xl text-forest md:text-5xl">Site visit &amp; quote</h2>
            <p className="mt-4 text-lg text-bark">
              Share a few details and we&apos;ll call you back to fix a convenient time. Site visits are free within 5 km of our farm.
            </p>
            <p className="mt-4 text-bark">
              Prefer to pick a time?{' '}
              <Link href="/book?service=landscaping" className="font-semibold text-forest underline underline-offset-4 hover:text-leaf-dark">
                Book a free phone consultation →
              </Link>{' '}
              · or{' '}
              <a
                href={waLink('Hi Eco Plants Group, I would like a site visit for landscaping.')}
                target="_blank"
                rel="noopener"
                className="font-semibold text-forest underline underline-offset-4 hover:text-leaf-dark"
              >
                Book site visit on WhatsApp
              </a>
            </p>
          </div>
          <EnquiryForm defaultKind="landscaping" />
        </Container>
      </section>

      <CtaBand />
    </>
  )
}
