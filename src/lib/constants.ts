// Eco Plants Group — single source of truth for site content.
// Edit rates, plants and contact details here; every page reads from this file.

export const SITE = {
  name: 'Eco Plants Group',
  hubName: 'Eco Plants Hub',
  tagline: 'Make Your Dream Garden A Reality',
  established: 2007,
  location: 'Kaggalipura, Bengaluru',
  address: {
    street: 'No. 147, 1st Block, Kaggalipura',
    city: 'Bengaluru',
    region: 'Karnataka',
    pincode: '560116',
  },
  phone: '+91 86600 39954',
  phoneRaw: '+918660039954',
  whatsappNumber: '918660039954',
  email: 'info@ecoplantsgroup.in',
  altEmail: 'ecoplantsgroup@gmail.com',
  url: 'https://ecoplantsgroup.in',
  google: {
    profile: 'https://share.google/5KmstBt6CVDREJgxk',
    maps: 'https://www.google.com/maps/search/?api=1&query=Eco+Plants+Group+Kaggalipura',
    rating: 4.5,
  },
  /** Farm and office visits are by appointment only (WhatsApp or call). Phone consultations are booked online at /book. */
  visits: 'Visits by appointment only',
} as const

export const STATS = [
  { value: 'Since 2007', label: 'Growing & landscaping' },
  { value: '2,000+', label: 'Happy clients' },
  { value: '500+', label: 'Gardens built' },
  { value: '4.5 ★', label: 'Google rating' },
] as const

/** Build a WhatsApp link with a ready-made message. */
export const waLink = (message: string) =>
  `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`

export const NAVIGATION = [
  { name: 'Landscaping', href: '/landscaping' },
  { name: 'Bulk Plants', href: '/plants' },
  { name: 'Gifting', href: '/gifting' },
  { name: 'Projects', href: '/projects' },
  { name: 'Guides', href: '/blog' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
  { name: 'Book a consultation', href: '/book' },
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

/**
 * Garden care and on-call work — one-time jobs or regular visits.
 * Garden maintenance and re-potting have set prices on the booking page (lib/prices.ts); the rest are quoted after photos or a visit.
 */
export const CARE_SERVICES = [
  {
    id: 'maintenance',
    title: 'Garden maintenance',
    text: 'Weekly, fortnightly or monthly visits: watering checks, weeding, trimming, feeding and replacing weak plants.',
  },
  {
    id: 'cleaning',
    title: 'Garden cleaning',
    text: 'One-time clean-up of overgrown or neglected gardens: weeds, dry leaves, debris and waste removed.',
  },
  {
    id: 'lawn',
    title: 'Lawn mowing & lawn care',
    text: 'Mowing, edging, top-dressing, patch repair and new lawn laying.',
  },
  {
    id: 'pruning',
    title: 'Hedge trimming & pruning',
    text: 'Shaping hedges, shrubs, creepers and small trees, with the cuttings cleared away.',
  },
  {
    id: 'repotting',
    title: 'Re-potting & plant care',
    text: 'Moving plants to bigger pots with fresh soil mix, root trimming, and reviving tired plants.',
  },
  {
    id: 'feeding',
    title: 'Manure, fertiliser & pest care',
    text: 'Organic manure, fertiliser and plant-safe treatment for pests and leaf disease.',
  },
  {
    id: 'gardener',
    title: 'Gardener & labour on hire',
    text: 'Trained gardeners and helpers by the day or month, for homes, apartments, offices and sites.',
  },
  {
    id: 'irrigation',
    title: 'Drip irrigation & sprinklers',
    text: 'New drip lines, timers and sprinklers, plus repair of leaking or blocked systems.',
  },
  {
    id: 'supply',
    title: 'Soil, compost, pots & pebbles',
    text: 'Red soil, potting mix, compost, pots, planters and decorative pebbles, delivered.',
  },
] as const

export const PROCESS = [
  { title: 'Site visit', text: 'We see the space and listen to what you want. Free within 5 km of our farm.' },
  { title: 'Design & quote', text: 'A clear design and a per-sq-ft quote. No surprises.' },
  { title: 'We build it', text: 'Our own team plants with stock from our own farm.' },
  { title: 'Care after', text: 'Maintenance plans so it stays green for years.' },
] as const

// ── Plants (Eco Plants Hub) ─────────────────────────────────
// Keep this list short (5–8). Areca Palm is always first.

export type PlantId = 'areca' | 'snake' | 'spider' | 'peace-lily' | 'money-plant' | 'fern' | 'ribbon-grass'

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
    sizes: ['Small · up to 1.5 ft', 'Medium · up to 4.5 ft', 'Large · 7–10 ft'],
    featured: true,
  },
  {
    id: 'snake',
    name: 'Snake Plant',
    botanical: 'Sansevieria',
    benefit: 'Releases oxygen at night. Almost impossible to kill.',
    light: 'Low to bright light',
    sizes: ['Small · 0.5–1.5 ft', 'Medium · up to 3.5 ft'],
  },
  {
    id: 'spider',
    name: 'Spider Plant',
    botanical: 'Chlorophytum comosum',
    benefit: 'Fast-growing and great in hanging pots and desks.',
    light: 'Bright, indirect light',
    sizes: ['Small · up to 1.5 ft'],
  },
  {
    id: 'peace-lily',
    name: 'Peace Lily',
    botanical: 'Spathiphyllum',
    benefit: 'Elegant white blooms that thrive in office light.',
    light: 'Low to medium light',
    sizes: ['Up to 2 ft'],
  },
  {
    id: 'money-plant',
    name: 'Money Plant',
    botanical: 'Epipremnum aureum (Pothos)',
    benefit: 'Trailing, hardy and loved in Indian homes.',
    light: 'Low to bright light',
    sizes: ['Small · up to 1.5 ft'],
  },
  {
    id: 'fern',
    name: 'Fern',
    botanical: 'Nephrolepis exaltata (Boston Fern)',
    benefit: 'Soft, lush fronds that add humidity. Lovely in hanging baskets and shaded corners.',
    light: 'Medium, indirect light',
    sizes: ['Small · up to 1.5 ft'],
  },
  {
    id: 'ribbon-grass',
    name: 'Ribbon Grass',
    botanical: 'Chlorophytum comosum (spider plant family)',
    benefit: 'Hardy striped foliage for borders, edging and mass planting.',
    light: 'Partial shade to bright light',
    sizes: ['Small · up to 1.5 ft'],
  },
]

// Bulk pricing — no fixed rupee prices on the site (prices depend on size,
// quantity and season). Tiers show that bigger orders get a better rate.
export const PRICE_TIERS = [
  { name: 'Starter', qty: 'Up to 100 plants', text: 'Homes, small offices and shops.' },
  { name: 'Bulk', qty: '100 – 500 plants', text: 'Offices, restaurants and apartment projects.', popular: true },
  { name: 'Wholesale', qty: '500+ plants', text: 'Builders, nurseries, resellers and large projects.' },
] as const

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
    q: 'Do you supply plants as gifts?',
    a: 'Yes, for weddings, functions, special guests and teams. Plants come potted and packed, with your logo if you like, from 50 plants. See the Gifting page for the plants and packs.',
  },
  {
    q: 'How is landscaping priced?',
    a: 'Per square foot, depending on the type of garden, plants and materials. The quote is free, and so is the site visit within 5 km of our farm; visits beyond 5 km are chargeable.',
  },
  {
    q: 'Which areas do you serve?',
    a: 'All of Bengaluru and nearby towns for landscaping. Bulk plants can be delivered across Karnataka and neighbouring states.',
  },
  {
    q: 'Do you maintain the garden afterwards?',
    a: 'Yes, we offer weekly or monthly maintenance plans for homes, offices and hotels.',
  },
  {
    q: 'Do you take small one-time jobs like garden cleaning or re-potting?',
    a: 'Yes. We do one-time garden cleaning, lawn mowing, hedge trimming, re-potting and plant care. Send a few photos on WhatsApp and we will quote quickly.',
  },
  {
    q: 'Can I hire a gardener or labour?',
    a: 'Yes. We provide trained gardeners and helpers by the day or month for homes, apartments, offices and sites.',
  },
] as const

// ── Client reviews (real, provided by the business) ─────────

export const TESTIMONIALS = [
  {
    quote:
      'The experts here truly know their plants! They helped me design a beautiful garden with the perfect plants for my space. Their knowledge and advice made all the difference. My garden has become my favorite place to unwind!',
    name: 'Nischitha R',
    role: 'Fashion Designer',
  },
  {
    quote:
      'I’m amazed at how quickly they transformed my garden! The team was professional, skilled, and left everything spotless. They worked efficiently without any disruption to our daily routine. I can’t wait to work with them again for future projects!',
    name: 'Rajesh K',
    role: 'Manager',
  },
  {
    quote:
      'Fast, clean, and efficient! My lawn has never looked better, and they took care of everything from start to finish. The team exceeded my expectations in every way. I’m definitely recommending them to all my neighbors!',
    name: 'Bindu M',
    role: 'Software Engineer',
  },
  {
    quote:
      'Exceptional work and attention to detail! They not only planted everything beautifully but also provided great tips on long-term garden care. Their follow-up service was fantastic, checking in to make sure everything was thriving. I couldn’t have asked for a better experience!',
    name: 'Sowmya',
    role: 'Freelancer',
  },
] as const
