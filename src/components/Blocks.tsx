import Image from 'next/image'
import Link from 'next/link'
import { HashLink } from './HashLink'
import { CARE_SERVICES, FAQS, PLANTS, SERVICES, STATS, SITE, TESTIMONIALS, waLink } from '@/lib/constants'
import { AirIcon, ArrowIcon, PhoneIcon, SERVICE_ICONS, WhatsAppIcon } from './Icons'
import { PLANT_PHOTOS } from '@/lib/media'
import { CountUp } from './CountUp'
import { Reveal } from './Reveal'

export function Container({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-4 md:px-6 ${className}`}>{children}</div>
}

export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`text-sm font-semibold uppercase tracking-[0.14em] ${light ? 'text-leaf' : 'text-leaf-dark'}`}>
      {children}
    </p>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  center = false,
}: {
  eyebrow: string
  title: React.ReactNode
  text?: string
  center?: boolean
}) {
  return (
    <Reveal className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-3 text-3xl leading-tight text-forest md:text-5xl">{title}</h2>
      {text && <p className="mt-4 text-lg leading-relaxed text-bark">{text}</p>}
    </Reveal>
  )
}

export function StatsStrip() {
  return (
    <div className="border-y border-forest/10 bg-white">
      <Container className="grid grid-cols-2 divide-forest/10 md:grid-cols-4 md:divide-x">
        {STATS.map((s) => (
          <div key={s.label} className="px-2 py-6 text-center md:py-8">
            <p className="font-display text-2xl text-forest md:text-3xl">
              <CountUp value={s.value} />
            </p>
            <p className="mt-1 text-sm text-bark">{s.label}</p>
          </div>
        ))}
      </Container>
    </div>
  )
}

export function ServiceGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {SERVICES.map((s, i) => {
        const Icon = SERVICE_ICONS[s.id]
        return (
          <Reveal key={s.id} delay={i * 60}>
            <div data-look={s.title} className="group h-full rounded-3xl border border-forest/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-leaf-soft text-leaf-dark">
                <Icon />
              </div>
              <h3 className="mt-5 text-xl text-forest">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-bark">{s.description}</p>
              <p className="mt-4 text-sm font-semibold text-forest">
                From ₹{s.rate.min}/sq ft
              </p>
            </div>
          </Reveal>
        )
      })}
    </div>
  )
}

/** Garden care and on-call jobs, each with its own WhatsApp shortcut. */
/** Garden care cards that have set prices on the booking page (CARE_SERVICES id → BOOKING_SERVICES value). */
const BOOKABLE_CARE: Record<string, string> = { maintenance: 'maintenance', repotting: 'repot' }

export function CareGrid() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CARE_SERVICES.map((c, i) => {
        const card = 'group flex h-full flex-col rounded-2xl border border-forest/10 bg-white p-5 transition hover:-translate-y-0.5 hover:border-leaf hover:shadow-md'
        const body = (
          <>
            <h3 className="font-display text-lg text-forest">{c.title}</h3>
            <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-bark">{c.text}</p>
          </>
        )
        const booking = BOOKABLE_CARE[c.id]
        return (
          <Reveal key={c.id} delay={(i % 3) * 60}>
            {booking ? (
              // Services with set prices open the booking form, with the service and its price box already chosen
              <Link href={`/book?service=${booking}`} className={card}>
                {body}
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-dark group-hover:gap-2.5">
                  See prices &amp; book <ArrowIcon className="h-4 w-4" />
                </span>
              </Link>
            ) : (
              <a href={waLink(`Hi Eco Plants Group, I need ${c.title.toLowerCase()}. Location: `)} target="_blank" rel="noopener" className={card}>
                {body}
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-dark group-hover:gap-2.5">
                  <WhatsAppIcon className="h-4 w-4" /> Ask for a quote
                </span>
              </a>
            )}
          </Reveal>
        )
      })}
    </div>
  )
}

export function PlantCard({ plant, index = 0 }: { plant: (typeof PLANTS)[number]; index?: number }) {
  return (
    <Reveal delay={index * 70} className={`h-full ${plant.featured ? 'sm:col-span-2' : ''}`}>
      <article data-look={plant.name} className="flex h-full flex-col overflow-hidden rounded-3xl border border-forest/10 bg-white">
        <div
          className={`group/photo relative overflow-hidden bg-leaf-soft ${plant.featured ? 'aspect-[4/5] sm:aspect-[8/5]' : 'aspect-[4/5]'}`}
          tabIndex={0}
        >
          <Image
            src={PLANT_PHOTOS[plant.id].src}
            alt={PLANT_PHOTOS[plant.id].alt}
            fill
            sizes="(min-width: 1280px) 20vw, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition duration-700 group-hover/photo:scale-105 group-hover/photo:opacity-0 group-focus/photo:opacity-0"
          />
          <Image
            src={PLANT_PHOTOS[plant.id].bulk}
            alt={PLANT_PHOTOS[plant.id].bulkAlt}
            fill
            sizes="(min-width: 1280px) 20vw, (min-width: 640px) 45vw, 100vw"
            className="scale-110 object-cover opacity-0 transition duration-700 group-hover/photo:scale-100 group-hover/photo:opacity-100 group-focus/photo:scale-100 group-focus/photo:opacity-100"
          />
          {plant.featured && (
            <span className="absolute left-4 top-4 rounded-full bg-forest px-3 py-1 text-xs font-semibold text-cream shadow">
              Our specialty
            </span>
          )}
          <span className="absolute bottom-3 right-3 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-forest backdrop-blur transition group-hover/photo:bg-leaf group-hover/photo:text-forest-deep">
            <span className="group-hover/photo:hidden">See it in bulk ↺</span>
            <span className="hidden group-hover/photo:inline">Grown in bulk</span>
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-xl text-forest">{plant.name}</h3>
          <p className="text-xs italic text-bark">{plant.botanical}</p>
          <p className="mt-3 flex gap-2 text-[15px] leading-relaxed text-ink/80">
            <AirIcon className="mt-0.5 h-5 w-5 shrink-0 text-leaf-dark" />
            {plant.benefit}
          </p>
          <div className="mb-auto mt-4 flex flex-wrap gap-1.5">
            {plant.sizes.map((s) => (
              <span key={s} className="rounded-full bg-cream px-2.5 py-1 text-xs text-forest">
                {s}
              </span>
            ))}
          </div>
          {/* Two ways to ask: WhatsApp now, or book a free phone consultation */}
          <div className="mt-5 grid grid-cols-2 gap-2">
            <a
              href={waLink(`Hi Eco Plants Hub, please share bulk prices for ${plant.name}. Quantity: __ , Size: __`)}
              target="_blank"
              rel="noopener"
              className="flex items-center justify-center gap-1.5 rounded-full border border-forest/15 py-2.5 text-sm font-semibold text-forest transition hover:border-[#25D366] hover:bg-[#25D366] hover:text-white"
            >
              <WhatsAppIcon className="h-4 w-4" /> Bulk price
            </a>
            <Link
              href={`/book?service=plants&plant=${plant.id}`}
              className="flex items-center justify-center gap-1.5 rounded-full border border-forest/15 py-2.5 text-sm font-semibold text-forest transition hover:border-forest hover:bg-forest hover:text-cream"
            >
              <PhoneIcon className="h-4 w-4" /> Book a call
            </Link>
          </div>
        </div>
      </article>
    </Reveal>
  )
}

export function Faq() {
  return (
    <div className="divide-y divide-forest/10 rounded-3xl border border-forest/10 bg-white">
      {FAQS.map((f) => (
        <details key={f.q} className="group p-5 md:p-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg text-forest">
            {f.q}
            <span className="text-2xl text-leaf-dark transition group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 leading-relaxed text-bark">{f.a}</p>
        </details>
      ))}
    </div>
  )
}

export function CtaBand() {
  return (
    <section className="bg-cream py-16 md:py-24">
      <Container>
        <Reveal>
          <div className="grid overflow-hidden rounded-[2rem] bg-forest md:grid-cols-2">
            <HashLink href="/landscaping#estimate" className="group border-b border-cream/10 p-8 md:border-b-0 md:border-r md:p-12">
              <p className="text-sm font-semibold uppercase tracking-wider text-leaf">Landscaping</p>
              <p className="mt-3 font-display text-3xl text-cream md:text-4xl">Planning a garden?</p>
              <p className="mt-3 text-cream/70">Site visit (free within 5 km) and a clear per-sq-ft quote.</p>
              <span className="mt-6 inline-flex items-center gap-2 font-semibold text-leaf group-hover:gap-3">
                Get free estimate <ArrowIcon />
              </span>
            </HashLink>
            <Link href="/plants" className="group p-8 md:p-12">
              <p className="text-sm font-semibold uppercase tracking-wider text-leaf">Eco Plants Hub</p>
              <p className="mt-3 font-display text-3xl text-cream md:text-4xl">Need plants in bulk?</p>
              <p className="mt-3 text-cream/70">Farm-direct prices for any quantity.</p>
              <span className="mt-6 inline-flex items-center gap-2 font-semibold text-leaf group-hover:gap-3">
                Get bulk price <ArrowIcon />
              </span>
            </Link>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}

export function PageHero({
  eyebrow,
  title,
  text,
  children,
  media,
  top,
}: {
  eyebrow: string
  title: string
  text: string
  children?: React.ReactNode
  media?: React.ReactNode
  /** A row of its own above the title */
  top?: React.ReactNode
}) {
  return (
    <section className="page-hero relative overflow-hidden bg-forest text-cream">
      <Container className={`py-14 md:py-20 ${media ? 'grid items-center gap-10 md:grid-cols-[1.3fr_1fr]' : ''}`}>
        {top && <div className="col-span-full -mb-2">{top}</div>}
        <div>
          <div className="rise-in">
            <Eyebrow light>{eyebrow}</Eyebrow>
          </div>
          <h1 className="rise-in mt-3 max-w-3xl text-4xl leading-tight [animation-delay:100ms] md:text-6xl">{title}</h1>
          <p className="rise-in mt-5 max-w-2xl text-lg text-cream/75 [animation-delay:200ms]">{text}</p>
          {children && <div className="rise-in mt-8 flex flex-wrap gap-3 [animation-delay:300ms]">{children}</div>}
        </div>
        {media && (
          <div className="rise-in relative hidden aspect-[4/5] max-h-[460px] overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-cream/10 [animation-delay:250ms] md:block">
            {media}
          </div>
        )}
      </Container>
    </section>
  )
}

export function Testimonials() {
  return (
    <section className="py-16 md:py-24">
      <Container>
        <SectionHeading eyebrow="What clients say" title="Loved by homeowners across Bengaluru" center />
        <Reveal className="mt-6 flex justify-center">
          <a
            href={SITE.google.profile}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-3 rounded-full border border-forest/10 bg-white px-5 py-2.5 text-forest hover:border-leaf"
          >
            <span className="font-display text-2xl">{SITE.google.rating}</span>
            <span className="text-[#e9b949]">★★★★★</span>
            <span className="text-sm text-bark">Google rating →</span>
          </a>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 80} className="h-full">
              <figure className="flex h-full flex-col rounded-3xl border border-forest/10 bg-white p-6 md:p-8">
                <div className="flex gap-0.5 text-[#e9b949]" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <svg key={s} viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden>
                      <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
                    </svg>
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-lg leading-relaxed text-ink/85">“{t.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-leaf-soft font-display text-lg text-leaf-dark">
                    {t.name[0]}
                  </span>
                  <span>
                    <span className="block font-semibold text-forest">{t.name}</span>
                    <span className="block text-sm text-bark">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
