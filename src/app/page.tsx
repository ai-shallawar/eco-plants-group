import Link from 'next/link'
import {
  Container,
  CtaBand,
  Eyebrow,
  Faq,
  PlantCard,
  SectionHeading,
  ServiceGrid,
  StatsStrip,
  Testimonials,
} from '@/components/Blocks'
import { EnquiryForm } from '@/components/EnquiryForm'
import { Estimator } from '@/components/Estimator'
import { ArrowIcon, CheckIcon, LeafIcon, TruckIcon } from '@/components/Icons'
import { FarmPhoto, PlantTicker, WorkReels } from '@/components/Media'
import { Reveal } from '@/components/Reveal'
import { SplitHero } from '@/components/SplitHero'
import type { Metadata } from 'next'
import { BUYERS, PLANTS, PROCESS, SITE } from '@/lib/constants'
import { faqSchema, JsonLd } from '@/lib/seo'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default function Home() {
  return (
    <>
      <JsonLd data={faqSchema} />
      <SplitHero />
      <StatsStrip />

      {/* Landscaping */}
      <section id="landscaping" className="py-16 md:py-24">
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Landscaping"
              title="Any space, made green"
              text="Design, planting and care for homes and businesses — using plants grown on our own farm."
            />
            <Link href="/landscaping" className="inline-flex items-center gap-2 font-semibold text-forest hover:gap-3">
              All landscaping services <ArrowIcon />
            </Link>
          </div>
          <div className="mt-10">
            <ServiceGrid />
          </div>
          <Link
            href="/landscaping#care"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-sand/50 px-5 py-4 text-forest transition hover:border-leaf"
          >
            <span>
              <span className="font-semibold">Already have a garden?</span> Cleaning, lawn mowing, re-potting, pruning
              and gardeners on hire.
            </span>
            <span className="inline-flex items-center gap-2 font-semibold">
              Garden care <ArrowIcon />
            </span>
          </Link>

          <div className="mt-16 grid items-start gap-10 lg:grid-cols-2">
            <Reveal>
              <Eyebrow>How it works</Eyebrow>
              <h3 className="mt-3 text-3xl text-forest md:text-4xl">Four simple steps</h3>
              <ol className="mt-8 space-y-6">
                {PROCESS.map((p, i) => (
                  <li key={p.title} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest font-display text-cream">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-display text-lg text-forest">{p.title}</p>
                      <p className="text-bark">{p.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
            <Reveal delay={120}>
              <Estimator />
            </Reveal>
          </div>
        </Container>
      </section>

      <WorkReels dark />
      <PlantTicker />

      {/* Eco Plants Hub */}
      <section id="plants" className="bg-white py-16 md:py-24">
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Eco Plants Hub · Bulk supply"
              title="Air-purifying plants we grow & supply in bulk"
              text="A short list, grown in large numbers. Healthy, acclimatised and ready for offices, homes and projects."
            />
            <div className="flex flex-col items-start gap-3 md:items-end">
              <span className="rounded-full bg-leaf-soft px-4 py-1.5 text-sm font-semibold text-leaf-dark">
                Best farm-direct prices · bigger orders pay less
              </span>
              <Link href="/plants#pricing" className="inline-flex items-center gap-2 font-semibold text-forest hover:gap-3">
                See sizes & bulk pricing <ArrowIcon />
              </Link>
            </div>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLANTS.map((p, i) => (
              <PlantCard key={p.id} plant={p} index={i} />
            ))}
          </div>
          <Reveal className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-cream px-6 py-4 text-sm text-forest">
            <span className="font-semibold">We supply:</span>
            {BUYERS.map((b) => (
              <span key={b} className="flex items-center gap-1.5">
                <CheckIcon className="h-4 w-4 text-leaf-dark" /> {b}
              </span>
            ))}
          </Reveal>
        </Container>
      </section>

      {/* Farm story */}
      <section className="bg-forest py-16 text-cream md:py-24">
        <Container className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <Reveal>
            <Eyebrow light>From our farm</Eyebrow>
            <h2 className="mt-3 text-3xl leading-tight md:text-5xl">
              We grow it ourselves. That&apos;s the difference.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-cream/75">
              Since {SITE.established}, Eco Plants Group has grown Areca Palms on our own farm in Kaggalipura.
              The same healthy plants go into our landscaping projects and our bulk orders — no middlemen.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                { Icon: LeafIcon, t: 'Farm-grown', d: 'Healthy, acclimatised stock' },
                { Icon: TruckIcon, t: 'Delivered', d: 'Bengaluru & beyond' },
                { Icon: CheckIcon, t: 'Fair prices', d: 'Direct from the grower' },
              ].map(({ Icon, t, d }) => (
                <div key={t} className="rounded-2xl bg-cream/5 p-4 transition hover:bg-cream/10">
                  <Icon className="h-6 w-6 text-leaf" />
                  <p className="mt-2 font-display text-lg">{t}</p>
                  <p className="text-sm text-cream/60">{d}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={150}>
            <FarmPhoto className="aspect-[4/5] md:aspect-[5/6]" />
          </Reveal>
        </Container>
      </section>

      <Testimonials />

      {/* FAQ + form */}
      <section id="enquire" className="py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Questions" title="Good to know" />
            <div className="mt-8">
              <Faq />
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Enquire" title="Tell us what you need" />
            <div className="mt-8">
              <EnquiryForm />
            </div>
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  )
}
