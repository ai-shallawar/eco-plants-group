import type { Metadata } from 'next'
import { Container, CtaBand, PageHero } from '@/components/Blocks'
import { AutoVideo } from '@/components/AutoVideo'
import { SERVICE_ICONS, WhatsAppIcon } from '@/components/Icons'
import { Reveal } from '@/components/Reveal'
import { WorkGallery } from '@/components/WorkGallery'
import { PROJECT_CATEGORIES, waLink } from '@/lib/constants'
import { VIDEOS } from '@/lib/media'

export const metadata: Metadata = {
  alternates: { canonical: '/projects' },
  title: 'Projects — Villa, Balcony & Vertical Garden Landscaping',
  description:
    'Photos and videos of villa gardens, balcony gardens and vertical gardens by Eco Plants Group, Bengaluru.',
}

export default function ProjectsPage() {
  // Categories we don't have photos of yet — invite people to ask on WhatsApp.
  const askFor = PROJECT_CATEGORIES.filter((c) => c.id === 'office' || c.id === 'hotel')

  return (
    <>
      <PageHero
        eyebrow="Our work"
        title="Gardens we've built"
        text="Villa gardens, balconies and living walls. Tap any photo or clip to see it full screen."
        media={
          <AutoVideo
            src={VIDEOS.driveway.src}
            poster={VIDEOS.driveway.poster}
            label={VIDEOS.driveway.title}
            className="h-full w-full object-cover"
          />
        }
      />
      <section className="py-16 md:py-24">
        <Container>
          <WorkGallery />
        </Container>
      </section>

      <section className="bg-white py-14">
        <Container className="grid gap-4 md:grid-cols-2">
          {askFor.map((c, i) => {
            const Icon = SERVICE_ICONS[c.id]
            return (
              <Reveal key={c.id} delay={i * 80}>
                <div className="flex h-full items-center gap-5 rounded-3xl border border-forest/10 bg-cream p-6">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-leaf-soft text-leaf-dark">
                    <Icon className="h-7 w-7" />
                  </span>
                  <div>
                    <h2 className="text-xl text-forest">{c.title}</h2>
                    <p className="text-bark">{c.text}</p>
                    <a
                      href={waLink(`Hi Eco Plants Group, can you share photos of your ${c.title.toLowerCase()} projects?`)}
                      target="_blank"
                      rel="noopener"
                      className="mt-2 inline-flex items-center gap-2 font-semibold text-forest hover:text-leaf-dark"
                    >
                      <WhatsAppIcon className="h-4 w-4" /> Ask for photos
                    </a>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </Container>
      </section>
      <CtaBand />
    </>
  )
}
