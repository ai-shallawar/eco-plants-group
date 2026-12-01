import Image from 'next/image'
import Link from 'next/link'
import { PLANTS, SITE } from '@/lib/constants'
import { ArrowIcon, CheckIcon } from './Icons'
import { FARM_PHOTO, PLANT_PHOTOS, VIDEOS } from '@/lib/media'
import { AutoVideo } from './AutoVideo'

/**
 * Two doors on one screen: Landscaping (left) and Bulk plants (right).
 * Anyone opening a shared link sees both offers in the first glance.
 */
export function SplitHero() {
  return (
    <section className="relative">
      {/* Brand line */}
      <div className="bg-cream">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 pb-6 pt-8 text-center md:flex-row md:justify-between md:px-6 md:pb-8 md:pt-12 md:text-left">
          <div className="flex items-center gap-4">
            <Image
              src="/brand/logo-butterfly.png"
              alt=""
              width={80}
              height={76}
              priority
              className="flutter hidden h-16 w-auto md:block"
            />
            <h1 className="rise-in text-[2rem] leading-[1.1] text-forest md:text-5xl">
              Beautiful gardens. <span className="italic text-leaf-dark">Cleaner air.</span>
            </h1>
          </div>
          <p className="rise-in max-w-sm text-bark [animation-delay:150ms] md:text-right">
            Bengaluru&apos;s Areca Palm farm &amp; landscaping team, since {SITE.established}. Choose what you need:
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2">
        {/* LEFT — Landscaping */}
        <Link
          href="/landscaping"
          className="group relative isolate flex min-h-[340px] flex-col justify-end overflow-hidden px-6 py-7 text-cream md:min-h-[560px] md:p-12"
        >
          <AutoVideo
            src={VIDEOS.driveway.src}
            poster={VIDEOS.driveway.poster}
            label="A villa garden landscaped by Eco Plants Group"
            className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-1000 group-hover:scale-105"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep via-forest-deep/55 to-forest-deep/10" />
          <span className="w-fit rounded-full bg-cream/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur">
            Eco Plants Group · Landscaping
          </span>
          <h2 className="mt-3 text-[2rem] leading-tight md:mt-4 md:text-5xl">
            Gardens for villas, hotels &amp; offices
          </h2>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-cream/85">
            {['Indoor', 'Outdoor', 'Vertical gardens', 'Terrace'].map((t) => (
              <li key={t} className="flex items-center gap-1.5 text-sm">
                <CheckIcon className="h-4 w-4 text-leaf" /> {t}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-leaf px-6 py-3.5 font-semibold text-forest-deep transition group-hover:gap-3">
              Get free estimate <ArrowIcon />
            </span>
            <span className="text-sm text-cream/70">From ₹150 / sq ft</span>
          </div>
        </Link>

        {/* RIGHT — Bulk plants */}
        <Link
          href="/plants"
          className="group relative isolate flex min-h-[340px] flex-col justify-end overflow-hidden px-6 py-7 text-forest md:min-h-[560px] md:p-12"
        >
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <Image
              src={FARM_PHOTO.src}
              alt={FARM_PHOTO.alt}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="kenburns object-cover"
            />
          </div>
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-cream via-cream/85 to-cream/5" />
          <span className="w-fit rounded-full bg-forest px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cream">
            Eco Plants Hub · Bulk supply
          </span>
          <h2 className="mt-3 text-[2rem] leading-tight md:mt-4 md:text-5xl">
            Air-purifying plants, farm-direct in bulk
          </h2>
          <div className="mt-5 flex -space-x-3">
            {PLANTS.map((p, i) => (
              <div
                key={p.id}
                title={p.name}
                className="pop relative h-12 w-12 overflow-hidden rounded-full border-[3px] border-cream shadow-md transition-all duration-500 group-hover:mx-1 group-hover:-translate-y-1 md:h-16 md:w-16"
                style={{ animationDelay: `${400 + i * 90}ms`, transitionDelay: `${i * 40}ms` }}
              >
                <Image src={PLANT_PHOTOS[p.id].src} alt="" fill sizes="64px" className="object-cover" />
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm text-bark">
            {PLANTS.map((p) => p.name).join(' · ')}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 font-semibold text-cream transition group-hover:gap-3">
              Get bulk price <ArrowIcon />
            </span>
            <span className="text-sm text-bark">Any quantity · Delivered</span>
          </div>
        </Link>
      </div>
    </section>
  )
}
