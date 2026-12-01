import type { Metadata } from 'next'
import Link from 'next/link'
import { Container, PageHero } from '@/components/Blocks'
import { ArrowIcon } from '@/components/Icons'
import { Reveal } from '@/components/Reveal'
import { POSTS } from '@/lib/blog'

export const metadata: Metadata = {
  title: 'Plant & Garden Guides',
  description:
    'Practical guides on air-purifying plants, Areca Palm care, and landscaping and vertical garden costs in Bangalore.',
  alternates: { canonical: '/blog' },
}

const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export default function BlogIndex() {
  return (
    <>
      <PageHero
        eyebrow="Guides"
        title="Plant & garden guides"
        text="Straight answers from growers and landscapers who have worked in Bengaluru since 2007."
      />
      <section className="py-16 md:py-24">
        <Container className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {POSTS.map((p, i) => (
            <Reveal key={p.slug} delay={i * 60} className="h-full">
              <Link
                href={`/blog/${p.slug}`}
                className="group flex h-full flex-col rounded-3xl border border-forest/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="w-fit rounded-full bg-leaf-soft px-3 py-1 text-xs font-semibold text-leaf-dark">
                  {p.category}
                </span>
                <h2 className="mt-4 text-xl leading-snug text-forest">{p.title}</h2>
                <p className="mt-2 flex-1 text-[15px] text-bark">{p.description}</p>
                <p className="mt-5 flex items-center justify-between text-sm text-bark">
                  <span>
                    {fmt(p.date)} · {p.readMins} min read
                  </span>
                  <ArrowIcon className="h-4 w-4 text-forest transition group-hover:translate-x-1" />
                </p>
              </Link>
            </Reveal>
          ))}
        </Container>
      </section>
    </>
  )
}
