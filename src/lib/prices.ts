// Eco Plants Group price list – for the booking page (/book) and the website chat.
// Billing in Shallavar HQ has its own list (packages/mod-billing/src/prices.ts there): change both. All prices are before 18% GST.

import { SERVICES } from './constants'

/** What the standard garden maintenance package covers. Anything else is extra. */
export const MAINTENANCE_INCLUDES = ['Weeding', 'Trimming', 'Feeding', 'Watering check', 'Clean-up']
export const MAINTENANCE_EXTRAS = 'Lawn mowing, machine cutting and any other work outside the package are charged extra.'

/** One-time garden maintenance, per sq ft by garden size. Gardens under `minSqft` are not taken up. */
export const MAINTENANCE_MIN_SQFT = 100
export const MAINTENANCE_SLABS = [
  { label: '100 sq ft (minimum size)', upTo: 100, rate: 135 },
  { label: '101 to 200 sq ft', upTo: 200, rate: 120 },
  { label: '201 to 400 sq ft', upTo: 400, rate: 110 },
  { label: 'Above 400 sq ft', upTo: Infinity, rate: 100 },
] as const

/** Monthly maintenance plans: 2 visits a month. */
export const MONTHLY_VISITS = 2
export const MONTHLY_PLANS = [
  { label: 'Up to 100 sq ft', price: 15000 },
  { label: '101 to 200 sq ft', price: 22000 },
  { label: '201 to 300 sq ft', price: 30000 },
] as const
export const MONTHLY_ABOVE = 'Above 300 sq ft – custom quote after site visit'

/** Repotting package: a fixed price for a team visit, including transport. Bigger jobs are quoted separately. */
export const REPOT_PACKAGE = {
  price: 9999,
  maxPots: 35,
  maxPotInches: 12,
  includes: [
    'Team of 3 with transport',
    'Fresh potting mix (red soil + compost + cow/goat dung manure)',
    'Root trimming where needed and watering',
    'Clean-up, and old soil taken back',
  ],
}

/** Per-pot rates by pot size (across the top), used in custom repotting quotes. */
export const REPOT_RATES = [
  { label: '6"–11" pots', rate: 149 },
  { label: '12"–15" pots', rate: 189 },
  { label: '16"–25" pots', rate: 249 },
] as const

/**
 * Landscaping spaces on the booking form, with their ₹/sq ft range.
 * Taken straight from the rate table on the landscaping page (SERVICES in constants.ts), so both always match.
 */
export const LANDSCAPE_TYPES = SERVICES.map((s) => ({ value: s.id, label: s.title, min: s.rate.min, max: s.rate.max }))

export const TRANSPORT = 800
export const MANURE_10KG = 600

export const inrPrice = (n: number) => `₹${new Intl.NumberFormat('en-IN').format(n)}`
