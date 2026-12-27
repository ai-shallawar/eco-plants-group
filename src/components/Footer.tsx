import Image from 'next/image'
import Link from 'next/link'
import { CookieSettings } from './CookieChoice'
import { NAVIGATION, PLANTS, SERVICES, SITE, waLink } from '@/lib/constants'

export function Footer() {
  return (
    <footer className="bg-forest-deep text-cream/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 md:px-6">
        <div className="md:col-span-1">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image src="/brand/logo-butterfly.png" alt="" width={48} height={46} className="h-11 w-auto" />
            <span className="font-display text-xl leading-tight text-cream">
              Eco Plants
              <br />
              Group
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed">
            Landscaping and farm-direct air-purifying plants in Bengaluru since {SITE.established}.
          </p>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-leaf">Landscaping</p>
          <ul className="space-y-2 text-sm">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <Link href="/landscaping" className="hover:text-cream">
                  {s.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/landscaping#care" className="hover:text-cream">
                Garden Care &amp; Gardeners
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-leaf">Bulk Plants</p>
          <ul className="space-y-2 text-sm">
            {PLANTS.map((p) => (
              <li key={p.id}>
                <Link href="/plants" className="hover:text-cream">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-leaf">Contact</p>
          <ul className="space-y-2 text-sm">
            <li>
              <a href={`tel:${SITE.phoneRaw}`} className="hover:text-cream">
                {SITE.phone}
              </a>
            </li>
            <li>
              <a href={waLink('Hi Eco Plants Group!')} target="_blank" rel="noopener" className="hover:text-cream">
                WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="hover:text-cream">
                {SITE.email}
              </a>
            </li>
            <li>
              <a href={SITE.google.maps} target="_blank" rel="noopener" className="hover:text-cream">
                {SITE.address.street}, {SITE.address.city} {SITE.address.pincode}
              </a>
            </li>
            <li>
              {SITE.visits} ·{' '}
              <Link href="/book" className="underline hover:text-cream">
                book a consultation
              </Link>
            </li>
            <li>
              <a href={SITE.google.profile} target="_blank" rel="noopener" className="hover:text-cream">
                ★ {SITE.google.rating} Google rating
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-cream/50 md:flex-row md:justify-between md:px-6">
          <p>
            © {new Date().getFullYear()} {SITE.name}. {SITE.tagline}.
          </p>
          <nav className="flex flex-wrap gap-4">
            {NAVIGATION.map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-cream">
                {n.name}
              </Link>
            ))}
            <Link href="/privacy" className="hover:text-cream">
              Privacy
            </Link>
            <CookieSettings />
          </nav>
        </div>
      </div>
    </footer>
  )
}
