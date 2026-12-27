import { CARE_SERVICES, FAQS, PLANTS, SERVICES, SITE, TESTIMONIALS } from './constants'

export const abs = (path = '/') => new URL(path, SITE.url).toString()

/** The business itself — shown in Google Maps / knowledge panel. */
export const businessSchema = {
  '@context': 'https://schema.org',
  '@type': ['LandscapingBusiness', 'GardenStore'],
  '@id': abs('/#business'),
  name: SITE.name,
  alternateName: SITE.hubName,
  slogan: SITE.tagline,
  description:
    'Landscaping company and Areca Palm farm in Bengaluru. Gardens for villas, hotels and offices, and bulk supply of air-purifying plants.',
  url: SITE.url,
  logo: abs('/brand/logo-full.png'),
  image: abs('/opengraph-image'),
  foundingDate: String(SITE.established),
  telephone: SITE.phoneRaw,
  hasMap: SITE.google.maps,
  sameAs: [SITE.google.profile],
  email: [SITE.email, SITE.altEmail],
  priceRange: '₹₹',
  areaServed: [{ '@type': 'City', name: 'Bengaluru' }, { '@type': 'State', name: 'Karnataka' }],
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.city,
    addressRegion: SITE.address.region,
    postalCode: SITE.address.pincode,
    addressCountry: 'IN',
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Landscaping services, bulk plants and gift plants',
    itemListElement: [
      ...SERVICES.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.title, description: s.description },
      })),
      ...CARE_SERVICES.map((c) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: c.title, description: c.text },
      })),
      ...PLANTS.map((p) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Product', name: p.name, description: p.benefit },
      })),
      {
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: 'Gift plants', description: 'Potted and packed plants as gifts for weddings, functions and teams.' },
      },
    ],
  },
  review: TESTIMONIALS.map((t) => ({
    '@type': 'Review',
    author: { '@type': 'Person', name: t.name },
    reviewRating: { '@type': 'Rating', ratingValue: 5, bestRating: 5 },
    reviewBody: t.quote,
  })),
}

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE.name,
  url: SITE.url,
  publisher: { '@id': abs('/#business') },
}

export const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
}

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: abs(it.path),
  })),
})

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
