import type { Metadata } from 'next'
import Image from 'next/image'
import { Container, CtaBand, Eyebrow, PageHero, StatsStrip } from '@/components/Blocks'
import { WorkReels } from '@/components/Media'
import { Reveal } from '@/components/Reveal'
import { FARM_PHOTO } from '@/lib/media'
import { SITE } from '@/lib/constants'

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: 'About Us — Areca Palm Growers & Landscapers Since 2007',
  description: 'Eco Plants Group: Areca Palm farm and landscaping company in Kaggalipura, Bengaluru, since 2007.',
}

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="Growers first. Landscapers second."
        text={`Growing Areca Palms and building gardens since ${SITE.established}.`}
        media={<Image src={FARM_PHOTO.src} alt={FARM_PHOTO.alt} fill priority sizes="40vw" className="kenburns object-cover" />}
      />
      <StatsStrip />
      <section className="py-16 md:py-24">
        <Container className="grid items-center gap-12 md:grid-cols-[1fr_1.4fr]">
          <Reveal className="flex justify-center">
            <Image src="/brand/logo-butterfly.png" alt="Eco Plants Group butterfly" width={320} height={305} className="flutter w-56 md:w-72" />
          </Reveal>
          <Reveal delay={120}>
            <Eyebrow>Our story</Eyebrow>
            <h2 className="mt-3 text-3xl text-forest md:text-4xl">{SITE.tagline}</h2>
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-bark">
              <p>
                Eco Plants Group started in {SITE.established} with Areca Palm farming in Kaggalipura, on the edge of
                Bengaluru. As the farm grew, so did requests to design and build the gardens our plants were going into.
              </p>
              <p>
                Today we do two things well: <strong className="text-forest">landscaping</strong> for villas, hotels and
                offices, and <strong className="text-forest">bulk supply</strong> of a focused range of air-purifying
                plants through Eco Plants Hub, which we also pack as gifts.
              </p>
              <p>Because we grow our own plants, our clients get healthier greenery and fairer prices.</p>
            </div>
          </Reveal>
        </Container>
      </section>
      <WorkReels />
      <CtaBand />
    </>
  )
}
