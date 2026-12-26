import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Container, Eyebrow } from '@/components/Blocks'
import { ArrowIcon, PhoneIcon, WhatsAppIcon } from '@/components/Icons'
import { getPost, POSTS, type Block } from '@/lib/blog'
import { SITE, waLink } from '@/lib/constants'
import { abs, breadcrumbSchema, JsonLd } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
    },
  }
}

function Render({ block }: { block: Block }) {
  switch (block.type) {
    case 'p':
      return <p className="mt-5 text-lg leading-relaxed text-ink/85">{block.text}</p>
    case 'h2':
      return <h2 className="mt-12 text-2xl text-forest md:text-3xl">{block.text}</h2>
    case 'h3':
      return <h3 className="mt-8 text-xl text-forest">{block.text}</h3>
    case 'ul':
      return (
        <ul className="mt-5 list-disc space-y-2 pl-6 text-lg leading-relaxed text-ink/85 marker:text-leaf-dark">
          {block.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      )
    case 'table':
      return (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-forest/10 bg-white">
          <table className="w-full text-left">
            <thead className="bg-cream text-sm text-bark">
              <tr>
                {block.head.map((h) => (
                  <th key={h} className="px-4 py-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r) => (
                <tr key={r[0]} className="border-t border-forest/10">
                  {r.map((c, i) => (
                    <td key={i} className={`px-4 py-3 ${i === 0 ? 'font-medium text-forest' : 'text-ink/80'}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'cta':
      return (
        <div className="mt-10 rounded-3xl bg-forest p-6 text-cream md:p-8">
          <p className="font-display text-xl md:text-2xl">{block.text}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={waLink(
                block.kind === 'plants'
                  ? 'Hi Eco Plants Hub, I read your guide and need plants in bulk. Plant: __ , Qty: __'
                  : 'Hi Eco Plants Group, I read your guide and would like a site visit.',
              )}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 rounded-full bg-leaf px-5 py-3 font-semibold text-forest-deep"
            >
              <WhatsAppIcon /> {block.kind === 'plants' ? 'Get bulk price' : 'Book a site visit'}
            </a>
            <Link
              href={`/book?service=${block.kind === 'plants' ? 'plants' : 'landscaping'}`}
              className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-5 py-3 font-semibold"
            >
              <PhoneIcon /> Book a free call
            </Link>
          </div>
          <Link
            href={block.kind === 'plants' ? '/plants' : '/landscaping'}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-cream/80 underline-offset-4 hover:text-cream hover:underline"
          >
            {block.kind === 'plants' ? 'See our plants' : 'See landscaping'} <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>
      )
  }
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug)
  if (!post) notFound()

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    mainEntityOfPage: abs(`/blog/${post.slug}`),
    image: abs('/opengraph-image'),
    author: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    publisher: { '@id': abs('/#business') },
  }

  const more = POSTS.filter((p) => p.slug !== post.slug).slice(0, 2)

  return (
    <>
      <JsonLd data={articleSchema} />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Guides', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      <article>
        <header className="page-hero bg-forest text-cream">
          <Container className="max-w-3xl py-14 md:py-20">
            <nav className="mb-4 text-sm text-cream/60" aria-label="Breadcrumb">
              <Link href="/" className="hover:text-cream">
                Home
              </Link>{' '}
              /{' '}
              <Link href="/blog" className="hover:text-cream">
                Guides
              </Link>
            </nav>
            <Eyebrow light>{post.category}</Eyebrow>
            <h1 className="mt-3 text-3xl leading-tight md:text-5xl">{post.title}</h1>
            <p className="mt-5 text-cream/70">
              By {SITE.name} · {new Date(post.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} ·{' '}
              {post.readMins} min read
            </p>
          </Container>
        </header>
        <Container className="max-w-3xl py-12 md:py-16">
          <p className="text-xl leading-relaxed text-bark">{post.description}</p>
          {post.body.map((b, i) => (
            <Render key={i} block={b} />
          ))}
        </Container>
      </article>

      <section className="border-t border-forest/10 bg-white py-14">
        <Container className="max-w-3xl">
          <Eyebrow>Keep reading</Eyebrow>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {more.map((p) => (
              <Link
                key={p.slug}
                href={`/blog/${p.slug}`}
                className="rounded-2xl border border-forest/10 p-5 font-display text-lg text-forest hover:border-leaf"
              >
                {p.title}
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
