import type { Metadata } from 'next'
import Image from 'next/image'
import { Container, Eyebrow, SectionHeading } from '@/components/Blocks'
import { GiftQuote } from '@/components/GiftQuote'
import { AirIcon, CheckIcon, SunIcon, WhatsAppIcon } from '@/components/Icons'
import { PlantsSwitch } from '@/components/PlantsSwitch'
import { Reveal } from '@/components/Reveal'
import { waLink } from '@/lib/constants'
import { GIFT_FAQS, GIFT_MIN, GIFT_PACKS, GIFT_PLANTS } from '@/lib/gifting'
import { breadcrumbSchema, JsonLd } from '@/lib/seo'

export const metadata: Metadata = {
  alternates: { canonical: '/gifting' },
  title: 'Corporate Gift Plants in Bulk, Bengaluru — Eco Plants Hub',
  description: `Gift a plant in place of a bouquet: Areca Palm, Snake Plant, Peace Lily, Jade and Syngonium for weddings, functions, special guests and teams. Potted and packed, with your logo if you like. From ${GIFT_MIN} plants, delivered in Bengaluru.`,
}

const STEPS = [
  { title: 'Tell us the plan', text: 'Plants, quantity and the date you need them.' },
  { title: 'Get a quotation', text: 'With the pack and, for Premium, how your logo will look.' },
  { title: 'Confirm with half', text: 'Pay 50% in advance and we start preparing your order.' },
  { title: 'We pack and deliver', text: 'To your office, venue or site, ready to hand over.' },
]

const FOR = [
  { title: 'Weddings and receptions', text: 'Return gifts that guests take home and keep.' },
  { title: 'Functions and special guests', text: 'Inaugurations, award nights and celebrity visits, in place of flower bouquets.' },
  { title: 'Companies and IT teams', text: 'Joining kits, work anniversaries, Women’s Day and Diwali.' },
  { title: 'Builders', text: 'A plant with the keys, at every flat handover.' },
]

export default function GiftingPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Gifting', path: '/gifting' }])} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: GIFT_FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
        }}
      />

      <section className="page-hero relative overflow-hidden bg-forest text-cream">
        <Container className="grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2">
          <div className="col-span-full -mb-2">
            <PlantsSwitch at="/gifting" />
          </div>
          <div>
            <h1 className="rise-in text-4xl leading-tight [animation-delay:100ms] md:text-6xl">A gift that keeps growing</h1>
            <p className="rise-in mt-5 max-w-xl text-lg text-cream/75 [animation-delay:200ms]">
              A bouquet lasts a few days. A plant stays for years. For weddings, functions, special guests and teams, potted, packed and delivered from {GIFT_MIN} plants.
            </p>
            <div className="rise-in mt-8 flex flex-wrap gap-3 [animation-delay:300ms]">
              <a href="#quote" className="inline-flex items-center gap-2 rounded-full bg-leaf px-6 py-3.5 font-semibold text-forest-deep">
                Get gift price
              </a>
              <a href="#plants" className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-6 py-3.5 font-semibold">
                See the plants
              </a>
            </div>
          </div>
          <div className="rise-in relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-cream/10 [animation-delay:250ms]">
            <Image
              src="/images/gifting/hero.webp"
              alt="A potted plant tied with a green ribbon, passed from one person to another"
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        </Container>
      </section>

      <section id="plants" className="scroll-mt-24 py-16 md:py-24">
        <Container>
          <SectionHeading eyebrow="The plants" title="Plants worth giving" text="A short list, so every plant in a large order looks the same and arrives healthy." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GIFT_PLANTS.map((p, i) => (
              <Reveal key={p.id} delay={i * 70} className={i ? 'h-full' : 'h-full sm:col-span-2'}>
                <article
                  data-look={`${p.name} (gift)`}
                  className={`flex h-full flex-col overflow-hidden rounded-3xl border border-forest/10 bg-white ${i ? '' : 'sm:grid sm:grid-cols-[1.25fr_1fr]'}`}
                >
                  <div className={`relative aspect-[4/5] bg-leaf-soft ${i ? '' : 'sm:aspect-auto sm:min-h-96'}`}>
                    <Image src={p.photo} alt={p.alt} fill sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw" className="object-cover" />
                  </div>
                  <div className={`flex flex-1 flex-col ${i ? 'p-5' : 'p-5 sm:justify-center sm:p-8'}`}>
                    <h3 className={`text-forest ${i ? 'text-xl' : 'text-2xl md:text-3xl'}`}>{p.name}</h3>
                    <p className="text-xs italic text-bark">{p.botanical}</p>
                    <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{p.line}</p>
                    <ul className={`space-y-1.5 text-sm text-bark ${i ? 'mt-auto pt-4' : 'mt-4'}`}>
                      <li className="flex items-center gap-2">
                        <SunIcon className="h-4 w-4 shrink-0 text-leaf-dark" /> {p.light}
                      </li>
                      <li className="flex items-center gap-2">
                        <AirIcon className="h-4 w-4 shrink-0 text-leaf-dark" /> Water: {p.water.toLowerCase()}
                      </li>
                    </ul>
                    <p className="mt-4 border-t border-forest/10 pt-4 text-sm font-semibold text-forest">Good for: {p.bestFor}</p>
                    <p className="mt-1 text-sm text-bark">{p.source}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-16 md:py-24">
        <Container className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="The packs" title="Two ways to pack them" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {GIFT_PACKS.map((p) => (
                <div key={p.id} className="rounded-3xl bg-cream p-6">
                  <h3 className="text-2xl text-forest">{p.name}</h3>
                  <p className="mt-1 text-bark">{p.text}</p>
                  <ul className="mt-5 space-y-2.5">
                    {p.includes.map((x) => (
                      <li key={x} className="flex gap-2 text-[15px] text-ink/85">
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-leaf-dark" /> {x}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Who it is for" title="Made for large orders" />
            <ul className="mt-8 divide-y divide-forest/10">
              {FOR.map((f) => (
                <li key={f.title} className="py-5 first:pt-0">
                  <p className="font-display text-xl text-forest">{f.title}</p>
                  <p className="mt-1 text-bark">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section id="quote" className="scroll-mt-20 bg-forest py-16 text-cream md:py-24">
        <Container className="grid items-start gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow light>Gift price</Eyebrow>
            <h2 className="mt-3 text-3xl leading-tight md:text-5xl">Tell us what you need</h2>
            <p className="mt-4 max-w-md text-lg text-cream/75">The price depends on the plant, pack and quantity. The more you order, the lower the price per plant.</p>
            <ol className="mt-8 space-y-5">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-leaf font-semibold text-forest-deep">{i + 1}</span>
                  <div>
                    <p className="font-display text-lg">{s.title}</p>
                    <p className="text-cream/70">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <GiftQuote />
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading eyebrow="Questions" title="Good to know" />
            <a
              href={waLink('Hi Eco Plants Hub, I have a question about gift plants.')}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-forest underline underline-offset-4 hover:text-leaf-dark"
            >
              <WhatsAppIcon className="h-4 w-4" /> Ask us on WhatsApp
            </a>
          </div>
          <div className="divide-y divide-forest/10 self-start rounded-3xl border border-forest/10 bg-white">
            {GIFT_FAQS.map((f) => (
              <details key={f.q} className="group p-5 md:p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg text-forest">
                  {f.q}
                  <span className="text-2xl text-leaf-dark transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-bark">{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
