import type { Metadata } from 'next'
import { Container, CtaBand, PageHero } from '@/components/Blocks'
import { SERVICE_ICONS, WhatsAppIcon } from '@/components/Icons'
import { Reveal } from '@/components/Reveal'
import { PROJECT_CATEGORIES, waLink } from '@/lib/constants'

export const metadata: Metadata = {
  alternates: { canonical: '/projects' },
  title: 'Projects — Villa, Office, Hotel & Vertical Garden Landscaping',
  description: 'Landscaping projects by Eco Plants Group across Bengaluru.',
}

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our work"
        title="Gardens we've built"
        text="Villas, offices, hotels and green walls across Bengaluru. Ask us for photos of projects like yours."
      />
      <section className="py-16 md:py-24">
        <Container className="grid gap-4 sm:grid-cols-2">
          {PROJECT_CATEGORIES.map((c, i) => {
            const Icon = SERVICE_ICONS[c.id]
            return (
              <Reveal key={c.id} delay={i * 80}>
                <div className="flex h-full flex-col rounded-3xl border border-forest/10 bg-white p-6">
                  {/* Photo slot — replace with real project photos */}
                  <div className="flex aspect-[16/9] items-center justify-center rounded-2xl bg-gradient-to-br from-leaf-soft to-sand text-leaf-dark">
                    <Icon className="h-14 w-14" />
                  </div>
                  <h2 className="mt-5 text-2xl text-forest">{c.title}</h2>
                  <p className="mt-1 text-bark">{c.text}</p>
                  <a
                    href={waLink(`Hi Eco Plants Group, can you share photos of your ${c.title.toLowerCase()} projects?`)}
                    target="_blank"
                    rel="noopener"
                    className="mt-5 inline-flex w-fit items-center gap-2 font-semibold text-forest hover:text-leaf-dark"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Ask for photos
                  </a>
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
