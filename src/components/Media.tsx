import Image from 'next/image'
import Link from 'next/link'
import { PLANTS } from '@/lib/constants'
import { FARM_PHOTO, PLANT_PHOTOS, VIDEOS } from '@/lib/media'
import { AutoVideo } from './AutoVideo'
import { Container, SectionHeading } from './Blocks'
import { ArrowIcon } from './Icons'
import { Reveal } from './Reveal'

/** Three vertical clips of finished gardens. Swipe on mobile, row on desktop. */
export function WorkReels({ dark = false }: { dark?: boolean }) {
  const reels = [VIDEOS.driveway, VIDEOS.arecaBed, VIDEOS.pergola, VIDEOS.balcony]
  return (
    <section className={`overflow-hidden py-16 md:py-24 ${dark ? 'bg-forest-deep text-cream' : 'bg-sand/50'}`}>
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          {dark ? (
            <Reveal className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-leaf">Our work in motion</p>
              <h2 className="mt-3 text-3xl leading-tight md:text-5xl">Real gardens, finished and growing</h2>
            </Reveal>
          ) : (
            <SectionHeading eyebrow="Our work in motion" title="Real gardens, finished and growing" />
          )}
          <Link
            href="/projects"
            className={`inline-flex items-center gap-2 font-semibold hover:gap-3 ${dark ? 'text-leaf' : 'text-forest'}`}
          >
            See all projects <ArrowIcon />
          </Link>
        </div>

        <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
          {reels.map((v, i) => (
            <Reveal key={v.src} delay={i * 120} className="w-[72%] shrink-0 snap-center sm:w-[46%] md:w-auto">
              <figure className="group">
                <div className="wipe relative aspect-[9/16] overflow-hidden rounded-3xl bg-forest shadow-xl ring-1 ring-black/5">
                  <AutoVideo
                    src={v.src}
                    poster={v.poster}
                    label={v.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-16 text-cream">
                    <p className="font-display text-xl">{v.title}</p>
                    <p className="mt-1 text-sm text-cream/75">{v.caption}</p>
                  </div>
                </div>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

/** Endless strip of the plant range — a quiet bit of motion between sections. */
export function PlantTicker() {
  const items = [...PLANTS, ...PLANTS]
  return (
    <div className="marquee-wrap overflow-hidden border-y border-forest/10 bg-white py-4" aria-hidden>
      <div className="marquee flex w-max items-center gap-10">
        {items.map((p, i) => (
          <span key={i} className="flex items-center gap-3 whitespace-nowrap font-display text-xl text-forest md:text-2xl">
            <span className="relative h-10 w-10 overflow-hidden rounded-full ring-2 ring-leaf-soft">
              <Image src={PLANT_PHOTOS[p.id].src} alt="" fill sizes="40px" className="object-cover" />
            </span>
            {p.name}
            <span className="text-leaf">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

/** Farm photo with scroll-linked parallax, used in the "From our farm" story. */
export function FarmPhoto({ className = '' }: { className?: string }) {
  return (
    <div className={`wipe relative overflow-hidden rounded-3xl ${className}`}>
      <Image src={FARM_PHOTO.src} alt={FARM_PHOTO.alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="parallax object-cover" />
      <span className="absolute bottom-4 left-4 rounded-full bg-cream/90 px-3 py-1.5 text-xs font-semibold text-forest backdrop-blur">
        Areca Palms at our farm
      </span>
    </div>
  )
}
