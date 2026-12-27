import Link from 'next/link'

const TABS = [
  { name: 'Plants in bulk', href: '/plants' },
  { name: 'Gift packs', href: '/gifting' },
] as const

/** At the top of the Bulk Plants and Gifting pages, so someone on the wrong one is a tap away from the right one. */
export function PlantsSwitch({ at }: { at: (typeof TABS)[number]['href'] }) {
  return (
    <nav aria-label="Bulk plants or gifts" className="inline-flex rounded-full bg-cream/10 p-1 ring-1 ring-cream/15">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === at ? 'page' : undefined}
          className={`whitespace-nowrap rounded-full px-5 py-2.5 text-[15px] font-semibold transition-colors ${
            t.href === at ? 'bg-cream text-forest-deep' : 'text-cream hover:bg-cream/10'
          }`}
        >
          {t.name}
        </Link>
      ))}
    </nav>
  )
}
