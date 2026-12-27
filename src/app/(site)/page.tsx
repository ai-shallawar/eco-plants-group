import type { Metadata } from 'next'
import Link from 'next/link'
import { Faq } from '@/components/Blocks'
import { EnquiryForm } from '@/components/EnquiryForm'
import { Estimator } from '@/components/Estimator'
import { GardenStory } from '@/components/home/GardenStory'
import { PlantPicker } from '@/components/home/PlantPicker'
import { RealGardens } from '@/components/home/RealGardens'
import { SmoothScroll } from '@/components/home/SmoothScroll'
import { stepsFor } from '@/lib/booking-config'
import { SITE, STATS, TESTIMONIALS } from '@/lib/constants'
import { faqSchema, JsonLd } from '@/lib/seo'

export const metadata: Metadata = { alternates: { canonical: '/' } }

const wrap = 'mx-auto max-w-[88rem] px-4 md:px-10'
const heading = 'display text-[clamp(2.5rem,5.2vw,5.25rem)] text-forest-deep'

export default function Home() {
  return (
    <>
      <JsonLd data={faqSchema} />
      <SmoothScroll />
      <GardenStory />
      <RealGardens />

      <section id="estimate" className="bg-white py-20 md:py-32">
        <div className={`${wrap} grid items-start gap-12 lg:grid-cols-2 lg:gap-20`}>
          <div>
            <h2 className={heading}>Know the cost before you call.</h2>
            <ol className="mt-10 md:mt-14">
              {stepsFor('landscaping').map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2.5rem_1fr] border-t border-forest/15 pb-4 pt-5">
                  <span className="text-xl font-semibold leading-tight text-leaf-dark">{i + 1}</span>
                  <div>
                    <h3 className="text-xl leading-tight text-forest-deep">{s.title}</h3>
                    <p className="mt-1 max-w-[46ch] text-[17px] leading-snug text-forest/75">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/book?service=landscaping" className="btn btn-line mt-4">
              Book a phone consultation
            </Link>
          </div>
          <div className="lg:sticky lg:top-28">
            <Estimator />
          </div>
        </div>
      </section>

      <section className="bg-[#7d3a22] py-20 text-[#fbf1e4] md:py-32">
        <div className={wrap}>
          <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <h2 className="display max-w-[13ch] text-[clamp(2.5rem,5.2vw,5.25rem)]">Growing in Kaggalipura since {SITE.established}.</h2>
            <dl className="flex flex-wrap gap-x-12 gap-y-6">
              {STATS.slice(1).map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="text-lg text-[#fbf1e4]/80">{s.label}</dt>
                  <dd className="text-4xl font-semibold tracking-tight md:text-5xl">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mt-14 grid gap-x-16 gap-y-10 md:mt-20 md:grid-cols-2">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="border-t border-[#fbf1e4]/25 pt-6">
                <blockquote className="max-w-[56ch] text-xl leading-snug">“{t.quote}”</blockquote>
                <figcaption className="mt-4 text-[#fbf1e4]/75">
                  {t.name}, {t.role}
                </figcaption>
              </figure>
            ))}
          </div>
          <a href={SITE.google.profile} target="_blank" rel="noopener" className="btn mt-12 bg-[#fbf1e4] text-[#5a2715] hover:bg-white">
            Read our Google reviews
          </a>
        </div>
      </section>

      <section id="plants" className="bg-[#e4ebd3] py-20 md:py-32">
        <div className={wrap}>
          <h2 className={`${heading} max-w-[14ch]`}>Only need the plants?</h2>
          <p className="mt-5 max-w-[38rem] text-lg leading-snug text-forest/80 md:text-xl">
            We also sell seven indoor plants in bulk, straight from our farm, to offices, builders, nurseries and resellers. For weddings, functions and
            teams, we{' '}
            <Link href="/gifting" className="font-semibold text-forest-deep underline underline-offset-4">
              pack plants as gifts
            </Link>
            .
          </p>
          <PlantPicker />
        </div>
      </section>

      <section id="enquire" className="bg-cream py-20 md:py-32">
        <div className={`${wrap} grid gap-14 lg:grid-cols-2 lg:gap-20`}>
          <div>
            <h2 className={heading}>Tell us what you need.</h2>
            <div className="mt-10">
              <EnquiryForm />
            </div>
          </div>
          <div>
            <h2 className="text-3xl text-forest-deep lg:pt-4">Questions people ask first</h2>
            <div className="mt-8">
              <Faq />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
