import Image from 'next/image'
import Link from 'next/link'
import { Container } from '@/components/Blocks'
import SiteLayout from './(site)/layout'
import { ArrowIcon, WhatsAppIcon } from '@/components/Icons'
import { waLink } from '@/lib/constants'

export default function NotFound() {
  return (
    <SiteLayout>
    <section className="py-20 md:py-32">
      <Container className="flex flex-col items-center text-center">
        <Image src="/brand/logo-butterfly.png" alt="" width={96} height={91} className="flutter h-20 w-auto" />
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-leaf-dark">Page not found</p>
        <h1 className="mt-3 text-4xl text-forest md:text-5xl">This page has flown away</h1>
        <p className="mt-4 max-w-md text-lg text-bark">
          The link may be old or mistyped. Here&apos;s where you probably wanted to go:
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/landscaping" className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3.5 font-semibold text-cream">
            Landscaping <ArrowIcon />
          </Link>
          <Link href="/plants" className="inline-flex items-center gap-2 rounded-full bg-leaf px-6 py-3.5 font-semibold text-forest-deep">
            Bulk plants <ArrowIcon />
          </Link>
          <a
            href={waLink('Hi Eco Plants Group, I have a question.')}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 rounded-full border border-forest/15 px-6 py-3.5 font-semibold text-forest"
          >
            <WhatsAppIcon /> WhatsApp us
          </a>
        </div>
      </Container>
    </section>
    </SiteLayout>
  )
}
