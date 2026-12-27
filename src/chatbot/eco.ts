import { BOOKING_STEPS, FREE_VISIT_KM } from '@/lib/booking-config'
import { CARE_SERVICES, FAQS, PLANTS, PRICE_TIERS, SERVICES, SITE } from '@/lib/constants'
import { GIFT_MIN, GIFT_PACKS, GIFT_PLANTS } from '@/lib/gifting'
import {
  inrPrice,
  MAINTENANCE_INCLUDES,
  MAINTENANCE_SLABS,
  MONTHLY_ABOVE,
  MONTHLY_PLANS,
  MONTHLY_VISITS,
  REPOT_PACKAGE,
} from '@/lib/prices'
import { ecoSmart } from './eco-smart'
import type { BotConfig, BotStep } from './types'

const answer = (question: string) => {
  const found = FAQS.find((f) => f.q.startsWith(question))
  if (!found) throw new Error(`No FAQ starts with "${question}"`)
  return found.a
}
const GST = 'Prices are before 18% GST.'
const CALL = { label: 'Call me back', step: 'call' }
const BOOK = { label: 'Book a free call', ask: 'Book a call' }
const ESTIMATE = { label: 'Estimate my garden', ask: 'Estimate landscaping' }
const MENU = { label: 'Main menu', step: 'menu' }

const menu: BotStep['options'] = [
  { label: 'Landscaping', step: 'landscaping' },
  { label: 'Bulk plants', step: 'plants' },
  { label: 'Gift plants', step: 'gifting' },
  { label: 'Garden care', step: 'care' },
  { label: 'Prices', step: 'price' },
  BOOK,
  { label: 'Something else', step: 'more' },
]

/** Eco Plants Group's guided answers. Prices and facts come from lib, so the chat always matches the pages. */
export const ecoBot: BotConfig = {
  name: 'Eco Plants Group',
  tagline: 'Automatic helper',
  openLabel: 'Ask us',
  whatsapp: SITE.whatsappNumber,
  phone: SITE.phone,
  start: 'hello',
  fallback: 'unsure',
  callback: 'call',
  consent: 'We use your details only to reply to you and arrange your booking.',
  smart: ecoSmart,
  hello: {
    first: 'Chat with me',
    again: 'Need help? Chat with me',
    picks: [
      { label: 'Garden price', ask: 'Estimate landscaping' },
      { label: 'Bulk plants', step: 'plants' },
      { label: 'Gift plants', step: 'gifting' },
      { label: 'Book a call', ask: 'Book a call' },
    ],
  },
  colors: { main: '#3f7a17', dark: '#1f3a2b', soft: '#e8f3dc' },
  steps: {
    hello: { say: ['Namaskara! I can help with gardens, plants, prices and bookings. What do you need?'], options: menu },
    menu: { say: ['What would you like to know?'], options: menu },
    landscaping: {
      say: [
        'We design, plant and look after gardens for homes, offices and hotels.',
        `We build: ${SERVICES.map((s) => s.title).join(', ')}.`,
      ],
      links: [
        { label: 'See our gardens', href: '/projects' },
        { label: 'Estimate your cost', href: '/landscaping#estimate' },
      ],
      options: [{ label: 'Price per sq ft', step: 'landprice' }, { label: 'How it works', step: 'process' }, BOOK, MENU],
    },
    landprice: {
      say: [
        'Starting prices per sq ft:',
        ...SERVICES.map((s) => `${s.title}: ${inrPrice(s.rate.min)} to ${inrPrice(s.rate.max)}`),
        `${GST} The final price depends on your site, design and plants.`,
      ],
      links: [{ label: 'Estimate your cost', href: '/landscaping#estimate' }],
      options: [ESTIMATE, BOOK, CALL, MENU],
    },
    plants: {
      say: [`We grow ${PLANTS.map((p) => p.name).join(', ')}, and supply them in bulk from our farm.`, answer('What is the minimum order')],
      links: [{ label: 'See plants and sizes', href: '/plants' }],
      options: [
        { label: 'Bulk prices', step: 'plantprice' },
        { label: 'Delivery areas', step: 'areas' },
        { label: 'Get a plant quote', step: 'plantcall' },
        MENU,
      ],
    },
    gifting: {
      say: [
        `A plant is a lovely gift for weddings, functions, special guests and teams, and it lasts much longer than a bouquet. We suggest ${GIFT_PLANTS.map((p) => p.name).join(', ')}.`,
        ...GIFT_PACKS.map((p) => `${p.name} pack: ${p.includes.join(', ').toLowerCase()}.`),
        `The smallest gift order is ${GIFT_MIN} plants.`,
      ],
      links: [{ label: 'See gifts and get a price', href: '/gifting' }],
      options: [{ label: 'Get a plant quote', step: 'plantcall' }, MENU],
    },
    plantprice: {
      say: [
        'The price depends on the plant, size, quantity and season. Bigger orders cost less per plant.',
        ...PRICE_TIERS.map((t) => `${t.name}: ${t.qty}`),
      ],
      options: [{ label: 'Get a plant quote', step: 'plantcall' }, MENU],
    },
    care: {
      say: ['We take one-time jobs and regular visits:', ...CARE_SERVICES.map((c) => c.title)],
      options: [{ label: 'Maintenance price', step: 'careprice' }, { label: 'Repotting price', step: 'repot' }, BOOK, MENU],
    },
    careprice: {
      say: [
        `One-time visit, with ${MAINTENANCE_INCLUDES.join(', ').toLowerCase()}:`,
        ...MAINTENANCE_SLABS.map((s) => `${s.label}: ${inrPrice(s.rate)} per sq ft`),
        `Monthly plans, ${MONTHLY_VISITS} visits a month:`,
        ...MONTHLY_PLANS.map((p) => `${p.label}: ${inrPrice(p.price)}`),
        `${MONTHLY_ABOVE}. ${GST}`,
      ],
      options: [{ label: 'Estimate for my size', ask: 'Estimate garden maintenance' }, BOOK, CALL, MENU],
    },
    repot: {
      say: [
        `${inrPrice(REPOT_PACKAGE.price)} for up to ${REPOT_PACKAGE.maxPots} pots, up to ${REPOT_PACKAGE.maxPotInches} inches wide.`,
        `${REPOT_PACKAGE.includes.join('. ')}.`,
        `${GST} More or bigger pots get a custom quote.`,
      ],
      options: [BOOK, CALL, MENU],
    },
    price: {
      say: ['Which prices do you want to see?'],
      options: [
        { label: 'New garden', step: 'landprice' },
        { label: 'Garden maintenance', step: 'careprice' },
        { label: 'Repotting', step: 'repot' },
        { label: 'Bulk plants', step: 'plantprice' },
        MENU,
      ],
    },
    process: { say: BOOKING_STEPS.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`), options: [BOOK, MENU] },
    book: {
      say: [
        'Start with a free phone consultation. Pick a day and time, and we call you.',
        `If a site visit is needed, it is free within ${FREE_VISIT_KM} km of our farm in Kaggalipura.`,
      ],
      links: [{ label: 'Choose a time', href: '/book' }],
      options: [CALL, MENU],
    },
    more: {
      say: ['Pick a question, or type your own below.'],
      options: [
        { label: 'Which areas do you serve?', step: 'areas' },
        { label: 'Is the site visit free?', step: 'visit' },
        { label: 'Can I hire a gardener?', step: 'gardener' },
        { label: 'Can I visit the farm?', step: 'contact' },
        CALL,
        MENU,
      ],
    },
    areas: { say: [answer('Which areas do you serve')], options: [BOOK, CALL, MENU] },
    visit: {
      say: [`Yes, within ${FREE_VISIT_KM} km of our farm in Kaggalipura. Visits beyond ${FREE_VISIT_KM} km are chargeable.`],
      options: [BOOK, CALL, MENU],
    },
    gardener: { say: [answer('Can I hire a gardener')], options: [CALL, MENU] },
    contact: {
      say: [
        `Call or WhatsApp ${SITE.phone}.`,
        `Our farm and office: ${SITE.address.street}, ${SITE.address.city} ${SITE.address.pincode}. ${SITE.visits}.`,
      ],
      links: [{ label: 'Get directions', href: SITE.google.maps }],
      options: [CALL, MENU],
    },
    sick: {
      say: [
        'Send us a photo of the plant on WhatsApp, using the link below, and tell us how often you water it.',
        'We also do garden care visits for trimming, feeding and clean-up.',
      ],
      options: [{ label: 'Garden care', step: 'care' }, CALL, MENU],
    },
    unsure: {
      say: [
        'I’m an automatic helper and don’t have an answer for that. A person can help: use the WhatsApp link below, or ask us to call you.',
      ],
      options: [CALL, MENU],
    },
    call: { say: ['Leave your name and number, and we’ll call you back.'], lead: 'Call back from chat', options: [MENU] },
    plantcall: {
      say: ['Leave your name and number, and we’ll call you about plants, sizes and price.'],
      lead: 'Bulk plants',
      options: [MENU],
    },
  },
  topics: [
    {
      step: 'sick',
      words: [
        'yellow*',
        'dying',
        'dead plant*',
        'drooping',
        'disease*',
        'fungus',
        'leaves are*',
        'plant is sick',
        'brown leaves',
        'brown spots',
        'insects',
      ],
    },
    {
      step: 'price',
      words: [
        'price*',
        'pricing',
        'cost*',
        'rate',
        'rates',
        'charge*',
        'budget',
        'how much',
        'kitna',
        'eshtu',
        'bele',
        'daam',
        'keemat',
        'ಬೆಲೆ',
        'ಎಷ್ಟು',
        'कीमत',
        'कितना',
        'விலை',
        'ధర',
      ],
    },
    {
      step: 'landprice',
      words: [
        'landscaping price*',
        'landscaping cost*',
        'garden cost*',
        'garden price*',
        'cost of a garden',
        'per sq ft',
        'square feet',
        'vertical garden price*',
        'vertical garden cost*',
      ],
    },
    {
      step: 'landscaping',
      words: ['landscap*', 'garden', 'gardens', 'lawn', 'terrace', 'balcony', 'vertical garden*', 'green wall', 'villa', 'hotel', 'office'],
    },
    // "Gift" is listed three ways so it outweighs a plant's name or "price" in the same question
    { step: 'gifting', words: ['gift*', 'gift', 'gifts', 'gif*', 'gift plant*', 'plant gift*', 'corporate gift*', 'return gift*', 'joining kit*', 'diwali', 'bouquet*', 'wedding*', 'function*', 'celebrity', 'chief guest*'] },
    { step: 'plantprice', words: ['plant price*', 'plant cost*', 'bulk price*', 'price of plant*', 'areca price*', 'areca palm price*'] },
    {
      step: 'plants',
      words: [
        'plant',
        'plants',
        'areca*',
        'palm*',
        'snake plant*',
        'spider plant*',
        'peace lily',
        'money plant*',
        'fern*',
        'ribbon grass',
        'bulk',
        'wholesale',
        'nursery',
        'sapling*',
      ],
    },
    { step: 'careprice', words: ['maintenance price*', 'maintenance cost*', 'monthly plan*', 'garden maintenance'] },
    {
      step: 'care',
      words: [
        'maintain*',
        'maintenance',
        'cleaning',
        'mowing',
        'pruning',
        'trimming',
        'weed*',
        'pest*',
        'fertili*',
        'manure',
        'irrigation',
        'drip',
        'sprinkler*',
        'soil',
        'compost',
      ],
    },
    {
      step: 'repot',
      words: [
        'repot*',
        'much is repotting',
        'much for repotting',
        'repotting price*',
        'repotting cost*',
        're potting',
        're pot',
        'pots',
        'bigger pot*',
      ],
    },
    { step: 'gardener', words: ['gardener*', 'labour', 'mali', 'helper*'] },
    { step: 'visit', words: ['site visit*', 'visit free', 'free visit'] },
    { step: 'book', words: ['book', 'booking', 'appointment*', 'consult*', 'schedule', 'slot*'] },
    {
      step: 'areas',
      words: ['area', 'areas', 'deliver*', 'which place*', 'outside bangalore', 'outside bengaluru', 'mysore', 'mysuru', 'hosur'],
    },
    { step: 'process', words: ['how it works', 'process', 'how do i start', 'steps'] },
    {
      step: 'contact',
      words: [
        'contact*',
        'phone',
        'number',
        'email',
        'address',
        'whatsapp',
        'location',
        'directions',
        'farm visit',
        'visit the farm',
        'visit your farm',
        'where are you',
      ],
    },
    { step: 'call', words: ['call me', 'call back', 'callback', 'talk to*', 'speak to*'] },
    { step: 'menu', words: ['hi', 'hello', 'hey', 'menu', 'namaste', 'namaskara'] },
  ],
}
