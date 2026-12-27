import type { Metadata } from 'next'
import Image from 'next/image'
import { Container, Eyebrow, PageHero, PlantCard, SectionHeading } from '@/components/Blocks'
import { EnquiryForm } from '@/components/EnquiryForm'
import Link from 'next/link'
import { CheckIcon, LeafIcon, PhoneIcon, TruckIcon, WhatsAppIcon } from '@/components/Icons'
import { PlantsSwitch } from '@/components/PlantsSwitch'
import { Reveal } from '@/components/Reveal'
import { FarmPhoto, PlantTicker } from '@/components/Media'
import { BUYERS, PLANTS, PRICE_TIERS, SITE, waLink } from '@/lib/constants'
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
        top={<PlantsSwitch at="/plants" />}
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
        <Link href="/book?service=plants" className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-6 py-3.5 font-semibold">
          <PhoneIcon /> Book free phone consultation
        </Link>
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

      {/* Bulk pricing — tiers, no fixed prices */}
      <section id="pricing" className="scroll-mt-24 bg-forest py-16 text-cream md:py-24">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <Eyebrow light>Bulk pricing</Eyebrow>
            <h2 className="mt-3 text-3xl leading-tight md:text-5xl">The best price, straight from the grower</h2>
            <p className="mt-4 text-lg text-cream/75">
              No nursery or middleman in between, so our prices are among the best in the market. The more you
              order, the lower the price per plant.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {PRICE_TIERS.map((t, i) => (
              <Reveal key={t.name} delay={i * 100} className="h-full">
                <div
                  className={`relative flex h-full flex-col rounded-3xl p-7 transition hover:-translate-y-1 ${
                    'popular' in t && t.popular ? 'bg-leaf text-forest-deep shadow-2xl' : 'bg-cream/5 ring-1 ring-cream/10'
                  }`}
                >
                  {'popular' in t && t.popular && (
                    <span className="absolute -top-3 left-7 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-forest">
                      Most popular
                    </span>
                  )}
                  <p className="text-sm font-semibold uppercase tracking-wider opacity-70">{t.name}</p>
                  <p className="mt-2 font-display text-3xl">{t.qty}</p>
                  <p className={`mt-2 flex-1 ${'popular' in t && t.popular ? 'text-forest-deep/80' : 'text-cream/70'}`}>{t.text}</p>
                  <p className="mt-5 flex items-center gap-2 text-sm font-semibold">
                    <CheckIcon className="h-4 w-4" />
                    {i === 0 ? 'Farm-direct price' : i === 1 ? 'Lower price per plant' : 'Our lowest price per plant'}
                  </p>
                  <a
                    href={waLink(`Hi Eco Plants Hub, I need ${t.qty.toLowerCase()}. Plant: __ , Size: __ , Location: __`)}
                    target="_blank"
                    rel="noopener"
                    className={`mt-6 flex items-center justify-center gap-2 rounded-full py-3 font-semibold transition ${
                      'popular' in t && t.popular
                        ? 'bg-forest-deep text-cream hover:bg-forest'
                        : 'bg-cream text-forest hover:bg-white'
                    }`}
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Get my price
                  </a>
                  <Link
                    href="/book?service=plants"
                    className={`mt-2 flex items-center justify-center gap-1.5 py-1.5 text-sm font-semibold underline-offset-4 hover:underline ${
                      'popular' in t && t.popular ? 'text-forest-deep' : 'text-cream/80 hover:text-cream'
                    }`}
                  >
                    <PhoneIcon className="h-4 w-4" /> or book a call
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-cream/60">
            Prices depend on plant, size and quantity. Send us your list on WhatsApp and we&apos;ll reply with a quote.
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
              <p className="mt-5 text-bark">
                Buying plants as gifts?{' '}
                <Link href="/gifting" className="font-semibold text-forest underline underline-offset-4 hover:text-leaf-dark">
                  See our gift plants and packs
                </Link>
              </p>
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
            <p className="mt-4 text-bark">
              Prefer to pick a time?{' '}
              <Link href="/book?service=plants" className="font-semibold text-forest underline underline-offset-4 hover:text-leaf-dark">
                Book a free phone consultation →
              </Link>{' '}
              · or{' '}
              <a
                href={waLink('Hi Eco Plants Hub, I need plants in bulk. Plant: __ , Quantity: __ , Size: __ , Location: __')}
                target="_blank"
                rel="noopener"
                className="font-semibold text-forest underline underline-offset-4 hover:text-leaf-dark"
              >
                Get bulk price on WhatsApp
              </a>
            </p>
          </div>
          <EnquiryForm defaultKind="plants" />
        </Container>
      </section>
    </>
  )
}
