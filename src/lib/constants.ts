// Eco Plants Group — single source of truth for site content.
// Edit rates, plants and contact details here; every page reads from this file.

export const SITE = {
  name: 'Eco Plants Group',
  hubName: 'Eco Plants Hub',
  tagline: 'Make Your Dream Garden A Reality',
  established: 2007,
  location: 'Kaggalipura, Bengaluru',
  phone: '+91 86600 39954',
  phoneRaw: '+918660039954',
  whatsappNumber: '918660039954',
  email: 'contact@ecoplantsgroup.com',
  url: 'https://ecoplantsgroup.com',
} as const

export const STATS = [
  { value: 'Since 2007', label: 'Growing & landscaping' },
  { value: '2,000+', label: 'Happy clients' },
  { value: '500+', label: 'Gardens built' },
  { value: 'Farm-direct', label: 'Our own nursery' },
] as const

/** Build a WhatsApp link with a ready-made message. */
export const waLink = (message: string) =>
  `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`

export const NAVIGATION = [
  { name: 'Landscaping', href: '/landscaping' },
  { name: 'Bulk Plants', href: '/plants' },
  { name: 'Projects', href: '/projects' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
] as const

// ── Landscaping ─────────────────────────────────────────────

export type ServiceId =
  | 'villa'
  | 'office'
  | 'hotel'
  | 'vertical'
  | 'terrace'
  | 'indoor'

/** Rates are ₹ per sq ft, "starting from" ranges. Confirm before going live. */
export const SERVICES: {
  id: ServiceId
  title: string
  short: string
  description: string
  rate: { min: number; max: number }
}[] = [
  {
    id: 'villa',
    title: 'Villa & Home Gardens',
    short: 'Lawns, palms & pathways',
    description:
      'Complete garden design for villas and independent homes — lawns, Areca palm borders, pathways, lighting and irrigation.',
    rate: { min: 180, max: 500 },
  },
  {
    id: 'office',
    title: 'Office & Corporate',
    short: 'Green workspaces',
    description:
      'Indoor plant styling, reception greenery and campus landscaping, with monthly maintenance contracts.',
    rate: { min: 200, max: 550 },
  },
  {
    id: 'hotel',
    title: 'Hotels & Resorts',
    short: 'Lobbies to poolside',
    description:
      'Premium planting for lobbies, courtyards and poolside areas, built to look perfect every day.',
    rate: { min: 250, max: 700 },
  },
  {
    id: 'vertical',
    title: 'Vertical Gardens',
    short: 'Living green walls',
    description:
      'Modular living walls with drip irrigation, indoors or outdoors. Big impact on small floor space.',
    rate: { min: 450, max: 900 },
  },
  {
    id: 'terrace',
    title: 'Terrace & Balcony',
    short: 'Rooftop retreats',
    description:
      'Waterproof-safe terrace and balcony gardens with planters, lawns and seating corners.',
    rate: { min: 150, max: 450 },
  },
  {
    id: 'indoor',
    title: 'Indoor Plant Styling',
    short: 'Cleaner air inside',
    description:
      'Air-purifying plants placed and potted for homes and offices, with optional care visits.',
    rate: { min: 120, max: 350 },
  },
]

export const PROCESS = [
  { title: 'Free site visit', text: 'We see the space and listen to what you want.' },
  { title: 'Design & quote', text: 'A clear design and a per-sq-ft quote. No surprises.' },
  { title: 'We build it', text: 'Our own team plants with stock from our own farm.' },
  { title: 'Care after', text: 'Maintenance plans so it stays green for years.' },
] as const

// ── Plants (Eco Plants Hub) ─────────────────────────────────
// Keep this list short (5–8). Areca Palm is always first.

export type PlantId = 'areca' | 'snake' | 'spider' | 'peace-lily' | 'money-plant'

export const PLANTS: {
  id: PlantId
  name: string
  botanical: string
  benefit: string
  light: string
  sizes: string[]
  featured?: boolean
}[] = [
  {
    id: 'areca',
    name: 'Areca Palm',
    botanical: 'Dypsis lutescens',
    benefit: 'Our specialty. A natural humidifier that freshens large rooms and lobbies.',
    light: 'Bright, indirect light',
    sizes: ['2 ft', '3 ft', '4 ft', '5 ft', '6 ft+'],
    featured: true,
  },
  {
    id: 'snake',
    name: 'Snake Plant',
    botanical: 'Sansevieria',
    benefit: 'Releases oxygen at night. Almost impossible to kill.',
    light: 'Low to bright light',
    sizes: ['1 ft', '2 ft', '3 ft'],
  },
  {
    id: 'spider',
    name: 'Spider Plant',
    botanical: 'Chlorophytum comosum',
    benefit: 'Fast-growing and great in hanging pots and desks.',
    light: 'Bright, indirect light',
    sizes: ['Small', 'Medium', 'Hanging'],
  },
  {
    id: 'peace-lily',
    name: 'Peace Lily',
    botanical: 'Spathiphyllum',
    benefit: 'Elegant white blooms that thrive in office light.',
    light: 'Low to medium light',
    sizes: ['1 ft', '2 ft', '3 ft'],
  },
  {
    id: 'money-plant',
    name: 'Money Plant',
    botanical: 'Epipremnum aureum (Pothos)',
    benefit: 'Trailing, hardy and loved in Indian homes.',
    light: 'Low to bright light',
    sizes: ['Small', 'Medium', 'Totem / Moss stick'],
  },
]

export const BUYERS = [
  'Offices & IT parks',
  'Hotels & restaurants',
  'Builders & apartments',
  'Nurseries & resellers',
  'Event decorators',
  'Corporate gifting',
] as const

// ── Projects ─────────────────────────────────────────────────
// Real project photos + details go here when available.

export const PROJECT_CATEGORIES = [
  { id: 'villa', title: 'Villas & homes', text: 'Lawns, palm borders, pathways and lighting.' },
  { id: 'office', title: 'Offices', text: 'Reception greenery, desks and campus courtyards.' },
  { id: 'hotel', title: 'Hotels & resorts', text: 'Lobbies, courtyards and poolside planting.' },
  { id: 'vertical', title: 'Vertical gardens', text: 'Living walls indoors and outdoors.' },
] as const

export const FAQS = [
  {
    q: 'Do you supply plants without landscaping?',
    a: 'Yes. Eco Plants Hub supplies plants in bulk straight from our farm to offices, builders, nurseries and decorators — no landscaping job needed.',
  },
  {
    q: 'What is the minimum order for bulk plants?',
    a: 'Tell us what you need on WhatsApp. We quote for small bulk orders too, and prices drop as quantity goes up.',
  },
  {
    q: 'How is landscaping priced?',
    a: 'Per square foot, depending on the type of garden, plants and materials. The site visit and quote are free.',
  },
  {
    q: 'Which areas do you serve?',
    a: 'All of Bengaluru and nearby towns for landscaping. Bulk plants can be delivered across Karnataka and neighbouring states.',
  },
  {
    q: 'Do you maintain the garden afterwards?',
    a: 'Yes, we offer weekly or monthly maintenance plans for homes, offices and hotels.',
  },
] as const
