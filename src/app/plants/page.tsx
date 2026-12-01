import type { Metadata } from 'next'
import Image from 'next/image'
import { Container, Eyebrow, PageHero, PlantCard, SectionHeading } from '@/components/Blocks'
import { EnquiryForm } from '@/components/EnquiryForm'
import { CheckIcon, LeafIcon, TruckIcon, WhatsAppIcon } from '@/components/Icons'
import { Reveal } from '@/components/Reveal'
import { FarmPhoto, PlantTicker } from '@/components/Media'
import { BUYERS, PLANTS, SITE, waLink } from '@/lib/constants'
import { FARM_PHOTO } from '@/lib/media'

export const metadata: Metadata = {
  alternates: { canonical: '/plants' },
  title: 'Bulk Areca Palm & Air-Purifying Plants Supplier, Bengaluru — Eco Plants Hub',
  description:
    'Farm-direct bulk supply of Areca Palm (up to 10 ft), Snake Plant, Spider Plant, Peace Lily, Money Plant, Fern and Ribbon Grass for offices, builders, hotels and nurseries in Bengaluru.',
}

export default function PlantsPage() {
  return (
    <>
      <PageHero
        eyebrow={`${SITE.hubName} · by Eco Plants Group`}
        title="Air-purifying plants, farm-direct in bulk"
        text="We grow a short list of the best indoor air-purifying plants in large numbers — led by our specialty, the Areca Palm."
        media={<Image src={FARM_PHOTO.src} alt={FARM_PHOTO.alt} fill priority sizes="40vw" className="kenburns object-cover" />}
      >
        <a
          href={waLink('Hi Eco Plants Hub, I need plants in bulk. Plant: __ , Quantity: __ , Size: __ , Location: __')}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-2 rounded-full bg-leaf px-6 py-3.5 font-semibold text-forest-deep"
        >
          <WhatsAppIcon /> Get bulk price on WhatsApp
        </a>
      </PageHero>
      <PlantTicker />

      <section className="py-16 md:py-24">
        <Container>
          <div className="flex items-center gap-4">
            <Image src="/brand/logo-butterfly.png" alt="" width={56} height={53} className="flutter h-12 w-auto" />
            <SectionHeading eyebrow="Our range" title="What we grow" />
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLANTS.map((p, i) => (
              <PlantCard key={p.id} plant={p} index={i} />
            ))}
          </div>
          <p className="mt-6 text-sm text-bark">
            Stock changes with the season — message us for current availability and prices.
          </p>
        </Container>
      </section>

      <section className="bg-white py-16 md:py-24">
        <Container className="grid gap-10 md:grid-cols-2">
          <Reveal>
            <Eyebrow>Why buy from the farm</Eyebrow>
            <h2 className="mt-3 text-3xl text-forest md:text-5xl">Grower prices. Healthy plants.</h2>
            <ul className="mt-8 space-y-5">
              {[
                { Icon: LeafIcon, t: 'Grown by us', d: 'Acclimatised plants that settle in fast indoors.' },
                { Icon: CheckIcon, t: 'Consistent quality', d: 'Uniform sizes for projects that need to match.' },
                { Icon: TruckIcon, t: 'Delivered', d: 'Across Bengaluru, and further for large orders.' },
              ].map(({ Icon, t, d }) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-leaf-soft text-leaf-dark">
                    <Icon />
                  </span>
                  <div>
                    <p className="font-display text-lg text-forest">{t}</p>
                    <p className="text-bark">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <FarmPhoto className="aspect-[4/3] md:aspect-auto md:h-full md:min-h-[420px]" />
          </Reveal>
        </Container>
        <Container className="mt-12">
          <Reveal>
            <div className="rounded-3xl bg-cream p-6 md:p-8">
              <Eyebrow>Who buys from us</Eyebrow>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {BUYERS.map((b) => (
                  <li key={b} className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-forest">
                    <CheckIcon className="h-4 w-4 text-leaf-dark" /> {b}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow>Bulk enquiry</Eyebrow>
            <h2 className="mt-3 text-3xl text-forest md:text-5xl">Get a bulk price</h2>
            <p className="mt-4 text-lg text-bark">
              Tell us the plant, quantity and size. We&apos;ll reply with price and availability.
            </p>
          </div>
          <EnquiryForm defaultKind="plants" />
        </Container>
      </section>
    </>
  )
}
