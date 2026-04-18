// Eco Plants Group Constants

export const SITE_INFO = {
  name: 'Eco Plants Group',
  tagline: 'Landscaping & Areca Palm Farming',
  established: 2007,
  location: 'Kaggalipura, Bengaluru',
  phone: '+91 8660039954',
  email: 'contact@ecoplantsgroup.com',
}

export const NAVIGATION = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Services', href: '/services' },
  { name: 'Wholesale Plants', href: '/wholesale-plants' },
  { name: 'Projects', href: '/projects' },
  { name: 'Pricing', href: '/pricing' },
  { name: 'Contact', href: '/contact' },
] as const

export const SERVICES = [
  {
    id: 'indoor-gardening',
    title: 'Indoor Gardening',
    description:
      'Professional indoor plant landscaping for offices, homes, and commercial spaces with elegant plant arrangements.',
    icon: 'indoor',
  },
  {
    id: 'balcony-gardening',
    title: 'Balcony Gardening',
    description:
      'Transform your balcony into a beautiful garden with our expert landscaping and plant installation services.',
    icon: 'balcony',
  },
  {
    id: 'terrace-gardening',
    title: 'Terrace Gardening',
    description:
      'Complete terrace garden solutions including plant supply, design, and irrigation setup for your top floor.',
    icon: 'terrace',
  },
  {
    id: 'vertical-gardening',
    title: 'Vertical Gardening',
    description:
      'Innovative vertical garden installations for walls and limited spaces with eco-friendly plant solutions.',
    icon: 'vertical',
  },
  {
    id: 'landscaping',
    title: 'Landscaping',
    description:
      'Comprehensive landscaping services for villas, apartments, and commercial spaces with custom garden design.',
    icon: 'landscaping',
  },
  {
    id: 'hardscaping',
    title: 'Hardscaping',
    description:
      'Professional hardscape solutions integrating plants and natural elements with hard landscape structures.',
    icon: 'hardscaping',
  },
  {
    id: 'irrigation-setup',
    title: 'Irrigation Setup',
    description:
      'Automated irrigation systems for consistent plant health and low maintenance garden solutions.',
    icon: 'irrigation',
  },
] as const

export const WHOLESALE_PLANTS = [
  {
    id: 'areca-palm',
    name: 'Areca Palm (Dypsis lutescens)',
    description:
      'The most popular plant for modern landscaping due to elegant appearance and air-purifying properties.',
    type: 'main',
  },
  {
    id: 'red-dracaena',
    name: 'Red Dracaena',
    description:
      'Vibrant red-colored plant ideal for adding color contrast to garden designs.',
    type: 'main',
  },
  {
    id: 'fern',
    name: 'Fern',
    description:
      'Natural green plant that provides excellent texture and volume to garden landscapes.',
    type: 'main',
  },
  {
    id: 'peace-lily',
    name: 'Peace Lily',
    description:
      'Elegant white plant that brings a sophisticated look to any garden or indoor space.',
    type: 'main',
  },
] as const

export const PROJECT_TYPES = [
  { id: 'balcony-garden', name: 'Balcony Garden' },
  { id: 'terrace-garden', name: 'Terrace Garden' },
  { id: 'landscaping', name: 'Landscaping' },
  { id: 'vertical-garden', name: 'Vertical Garden' },
  { id: 'hardscaping', name: 'Hardscaping' },
] as const

export const PRICING = {
  baseRates: {
    'balcony-garden': { min: 150, max: 350 },
    'terrace-garden': { min: 200, max: 450 },
    landscaping: { min: 180, max: 500 },
    'vertical-garden': { min: 220, max: 600 },
    hardscaping: { min: 250, max: 700 },
  } as const,

  factors: [
    'Site condition and accessibility',
    'Design complexity and customization',
    'Plant selection and quality',
    'Irrigation system requirements',
    'Materials and infrastructure used',
  ] as const,
} as const

export const PROCESS_STEPS = [
  {
    step: 1,
    title: 'Site Visit',
    description:
      'Our team visits your site to assess the area and understand requirements.',
  },
  {
    step: 2,
    title: 'Area Measurement',
    description: 'Accurate square footage calculation for precise quotation.',
  },
  {
    step: 3,
    title: 'Design Planning',
    description: 'Custom garden design based on your space and preferences.',
  },
  {
    step: 4,
    title: 'Quotation',
    description: 'Detailed cost breakdown based on your requirements.',
  },
  {
    step: 5,
    title: 'Installation',
    description: 'Professional installation of plants and garden system.',
  },
  {
    step: 6,
    title: 'Maintenance Guidance',
    description: 'Ongoing support and maintenance recommendations.',
  },
] as const

export const SEO = {
  title: 'Eco Plants Group | Areca Palm Landscaping Services in Bengaluru',
  description:
    'Professional landscaping company in Bengaluru specializing in Areca Palm cultivation, balcony garden, terrace garden, vertical garden and per sqft garden development services.',
  keywords:
    'landscaping Bangalore, areca palm supplier Bangalore, terrace garden Bangalore, balcony garden Bangalore, vertical garden Bangalore',
  primaryKeywords: [
    'landscaping services Bengaluru',
    'areca palm suppliers Bangalore',
    'balcony garden setup Bangalore',
    'terrace garden designers Bangalore',
    'vertical garden installation Bangalore',
    'landscape contractors Bangalore',
    'garden development Bangalore',
    'indoor plant landscaping Bangalore',
  ],
  secondaryKeywords: [
    'areca palm wholesale Bangalore',
    'commercial landscaping Bangalore',
    'garden irrigation setup Bangalore',
    'modern landscaping Bangalore',
    'luxury garden design Bangalore',
    'hardscape contractors Bangalore',
  ],
  longTailKeywords: [
    'cost of balcony garden per sqft Bangalore',
    'terrace garden price per sqft Bangalore',
    'vertical garden installation cost Bangalore',
    'areca palm bulk supplier Bangalore',
    'landscape design cost per sqft Bangalore',
  ],
} as const

export const SOCIAL_LINKS = {
  whatsapp: 'https://wa.me/8660039954',
} as const
