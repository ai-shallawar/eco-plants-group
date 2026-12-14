// Billing: rough estimates, quotations and invoices.
// Shared by the private form (/billing), the customer link (/q/[id]) and the API.

import { CARE_SERVICES, PLANTS, SITE } from './constants'
import {
  MAINTENANCE_EXTRAS,
  MAINTENANCE_INCLUDES,
  MAINTENANCE_SLABS,
  MANURE_10KG,
  MONTHLY_PLANS,
  MONTHLY_VISITS,
  REPOT_PACKAGE,
  REPOT_RATES,
  TRANSPORT,
} from './prices'

export type DocType = 'estimate' | 'quotation' | 'invoice'

export type Line = {
  desc: string
  detail?: string
  qty: number
  unit: string
  rate: number
  /** HSN/SAC code, shown on invoices only. */
  hsn?: string
}

/** A priced choice for the customer, e.g. "At your home +₹800" / "At our farm −₹800". */
export type PriceOption = { title: string; note: string; delta: number }

export type BillDoc = {
  id: string
  type: DocType
  number: string
  /** ISO date, YYYY-MM-DD */
  date: string
  validDays: number
  customer: { name: string; phone: string; address: string; work: string }
  lines: Line[]
  discount: { kind: 'pct' | 'amt'; value: number }
  options: PriceOption[]
  /** Add CGST + SGST on top (on by default). If off, the document says 18% GST is extra. */
  gst: boolean
  notIncluded: string[]
  nextSteps: string[]
  note: string
  terms: boolean
  /** Invoices only */
  amountReceived: number
  quoteRef: string
}

/** Business details printed on every document. */
export const BILLING_BUSINESS = {
  name: SITE.name,
  address: `${SITE.address.street}, ${SITE.address.city} ${SITE.address.pincode}`,
  phone: SITE.phone,
  email: SITE.email,
  website: 'ecoplantsgroup.in',
  // From the old estimate sheet — to be confirmed by the owner before invoices are issued.
  gstin: '29OVZPS7941Q1ZI',
  placeOfSupply: 'Karnataka (29)',
  farm: 'Thattuguppe',
}

export const CGST_RATE = 0.09
export const SGST_RATE = 0.09

/** Shown on every document: GST applies to all services (as a GST-registered business). */
export const GST_NOTE = '18% GST (9% CGST + 9% SGST) is applicable on all our services, as per government rules.'

export const DOC_LABELS: Record<DocType, { title: string; short: string; prefix: string; days: number }> = {
  estimate: { title: 'Rough Estimate', short: 'estimate', prefix: 'EST', days: 7 },
  quotation: { title: 'Quotation', short: 'quotation', prefix: 'QT', days: 14 },
  invoice: { title: 'Tax Invoice', short: 'invoice', prefix: 'INV', days: 0 },
}

export const TERMS: string[] = [
  'Scope of work & quantities: Plant quantities and densities in this quotation are based on the proposed layout and measurements. Minor variations may occur depending on final site conditions, design adjustments, spacing requirements and aesthetic considerations.',
  'Site safety & structural liability: Eco Plants Group is not responsible for wall strength, structural stability, dampness, seepage or waterproofing issues at the installation site. Any structural reinforcement, waterproofing or civil modification needed before installation is the client’s sole responsibility and cost.',
  'Underground utilities & clearances: The client is responsible for identifying and marking all underground utilities (water pipes, electrical cables, gas lines, etc.) before work starts. Eco Plants Group is not liable for accidental damage to unmarked underground utilities.',
  'Plant availability & variations: Plant varieties may vary with seasonal availability and site conditions. If a specific plant is unavailable, a suitable alternative of equal value and look will be provided with the client’s approval.',
  'Additional costs: Pebbles, decorative stones and accessories not explicitly listed are optional and charged separately. Any additional civil, electrical, scaffolding or structural work is also charged separately.',
  'Design changes: Additional plantation or design changes requested after approval are charged extra, based on the revised material and labour.',
  'Validity & pricing: This quotation is valid for 14 days from the date of issue. Prices may vary with seasonal or raw-material fluctuations. Final costing is confirmed after site inspection and measurement.',
  'Payment terms: 25% advance is required to confirm the order; 25% is due after the items are delivered; the remaining 50% is due immediately on completion. Work starts only after the advance is received.',
  'Site access & working hours: The client must ensure unrestricted access to the site during standard working hours. Delays caused by restricted access, lack of permissions or other contractors may result in additional labour charges.',
  'Client responsibilities: The client must provide accessible water and electricity at the site during installation.',
  'Waste disposal & cleanup: Eco Plants Group will leave the site reasonably clean, but disposal of major existing garden debris, old soil or construction waste is not included unless explicitly stated.',
  'Logistics: Transportation charges may vary depending on the final site distance and accessibility.',
  'Maintenance & handover: Maintenance is not included unless mentioned separately. Eco Plants Group is not responsible for plant damage due to improper care, lack of watering, extreme weather, pets, pests or third-party interference after handover.',
  '30-day service scope: Where "Service for 30 days" is included, it covers a maximum of two scheduled site visits (bi-weekly or once a month), limited to basic plant health checks and standard fertiliser or pesticide application. It excludes plant replacements, extra materials, soil top-ups and new installations. Dead, damaged or stolen plants are not replaced free and are billed separately if replacement is requested.',
  `Taxes: ${GST_NOTE} GST is charged on the service whether or not a GST invoice is required.`,
  'Cancellations: Cancellation after confirmation attracts a charge of 50% of the approved project value to cover procured materials and labour scheduling.',
  'Force majeure: Natural calamities, government restrictions, strikes or severe weather may affect timelines; Eco Plants Group is not liable for such delays.',
]

// ── Price list (rate 0 = type the rate in the form) ─────────

export type Preset = { group: string; desc: string; detail?: string; unit: string; rate: number; hsn?: string }

const REPOT_DETAIL =
  'Fresh potting mix of red soil with compost and cow/goat dung manure, root trimming where needed, watering and clean-up after work.'
const MAINT_DETAIL = `Standard package: ${MAINTENANCE_INCLUDES.join(', ').toLowerCase()}. ${MAINTENANCE_EXTRAS}`

export const PRESETS: Preset[] = [
  // Prices come from lib/prices.ts (same as the booking page).
  {
    group: 'Repotting',
    desc: `Repotting package – up to ${REPOT_PACKAGE.maxPots} pots (up to ${REPOT_PACKAGE.maxPotInches}")`,
    detail: `${REPOT_PACKAGE.includes.join('; ')}.`,
    unit: 'package',
    rate: REPOT_PACKAGE.price,
  },
  ...REPOT_RATES.map((r) => ({ group: 'Repotting', desc: `Repotting – ${r.label}`, detail: REPOT_DETAIL, unit: 'pot', rate: r.rate })),
  { group: 'Repotting', desc: 'Composted cow/goat dung manure – 10 kg', detail: 'Compost and organic manure to feed the plants after repotting.', unit: 'bag', rate: MANURE_10KG },
  { group: 'Repotting', desc: 'Transport', detail: 'Team visit, transport of materials, and taking back old soil and waste.', unit: 'trip', rate: TRANSPORT },
  ...MAINTENANCE_SLABS.map((m) => ({ group: 'Garden maintenance', desc: `Garden maintenance (one-time) – ${m.label}`, detail: MAINT_DETAIL, unit: 'sq ft', rate: m.rate })),
  ...MONTHLY_PLANS.map((m) => ({
    group: 'Garden maintenance',
    desc: `Monthly maintenance plan – ${m.label}, ${MONTHLY_VISITS} visits a month`,
    detail: MAINT_DETAIL,
    unit: 'month',
    rate: m.price,
  })),
  ...CARE_SERVICES.map((c) => ({ group: 'Garden care', desc: c.title, detail: c.text, unit: 'job', rate: 0 })),
  ...PLANTS.flatMap((p) =>
    p.sizes.map((s) => ({
      group: 'Bulk plants',
      desc: `${p.name} – ${s.replace(' · ', ' ')}`,
      unit: 'plant',
      rate: 0,
      hsn: '0602',
    })),
  ),
  { group: 'Landscaping', desc: 'Buffalo grass mat', unit: 'sq ft', rate: 45 },
  { group: 'Landscaping', desc: 'Shrubs 1–1.5 ft (Ribbon grass, Fern, Dianella, Chlorophytum)', unit: 'sq ft', rate: 99, hsn: '0602' },
  { group: 'Landscaping', desc: 'Plants 2–3 ft (Philodendron, Calathea, Alpinia)', unit: 'sq ft', rate: 149, hsn: '0602' },
  { group: 'Landscaping', desc: 'Seasonal flower plants (~1 ft)', unit: 'sq ft', rate: 139, hsn: '0602' },
  { group: 'Landscaping', desc: 'Vertical garden (installed)', unit: 'sq ft', rate: 0 },
  { group: 'Landscaping', desc: 'Labour & installation', unit: 'sq ft', rate: 45 },
  { group: 'Materials', desc: 'Red soil (one tractor load)', unit: 'load', rate: 5999 },
  { group: 'Materials', desc: 'Goat manure organic fertiliser', unit: 'sack', rate: 749 },
  { group: 'Materials', desc: 'Organic cocopeat (20 kg sack)', unit: 'sack', rate: 499 },
  { group: 'Materials', desc: 'Pebbles & decorative stones (25 kg sack)', unit: 'sack', rate: 120 },
  { group: 'Materials', desc: 'Pesticides & plant care', unit: 'unit', rate: 2499 },
  { group: 'Materials', desc: 'Transportation of plants & materials', unit: 'lot', rate: 6499 },
]

export const HOME_FARM_OPTIONS: PriceOption[] = [
  { title: 'Option 1 – At your home', note: 'Team visit & transport', delta: 800 },
  { title: 'Option 2 – At our farm', note: `Farm drop-off discount (near ${BILLING_BUSINESS.farm})`, delta: -800 },
]

export const DEFAULT_NOT_INCLUDED = [
  'New or bigger pots – available on request, charged as per size.',
  'Replacement plants for any that are dead or badly damaged.',
]

export const DEFAULT_NEXT_STEPS = [
  'Reply on WhatsApp to confirm (and your preferred option, if any).',
  'After you confirm, assigning our team may take 24–48 hours. Our team will then contact you to fix a convenient date and time.',
  'The final amount is confirmed after we see the site; any change will be told to you before work starts.',
  'Payment on completion of work.',
]

export function blankDoc(type: DocType): BillDoc {
  return {
    id: '',
    type,
    number: '',
    date: todayISO(),
    validDays: DOC_LABELS[type].days,
    customer: { name: '', phone: '', address: '', work: '' },
    lines: [],
    discount: { kind: 'pct', value: 0 },
    options: [],
    gst: true,
    notIncluded: type === 'invoice' ? [] : [...DEFAULT_NOT_INCLUDED],
    nextSteps: type === 'estimate' ? [...DEFAULT_NEXT_STEPS] : [],
    note:
      type === 'estimate'
        ? 'This is a rough estimate based on the details shared, for your reference only. The final price is confirmed after the site visit.'
        : '',
    terms: type === 'quotation',
    amountReceived: 0,
    quoteRef: '',
  }
}

// ── Maths ───────────────────────────────────────────────────

const round = (n: number) => Math.round(n)

export type Totals = {
  subtotal: number
  discount: number
  afterDiscount: number
  /** One row per option, or a single row when there are no options. */
  rows: { title: string; note: string; delta: number; taxable: number; cgst: number; sgst: number; total: number }[]
}

export function computeTotals(doc: BillDoc): Totals {
  const subtotal = round(doc.lines.reduce((s, l) => s + (Number(l.qty) || 0) * (Number(l.rate) || 0), 0))
  const dv = Number(doc.discount.value) || 0
  const discount = Math.min(subtotal, round(doc.discount.kind === 'pct' ? (subtotal * dv) / 100 : dv))
  const afterDiscount = subtotal - discount
  const base = doc.options.length ? doc.options : [{ title: '', note: '', delta: 0 }]
  const rows = base.map((o) => {
    const taxable = Math.max(0, afterDiscount + (Number(o.delta) || 0))
    const cgst = doc.gst ? round(taxable * CGST_RATE) : 0
    const sgst = doc.gst ? round(taxable * SGST_RATE) : 0
    return { title: o.title, note: o.note, delta: Number(o.delta) || 0, taxable, cgst, sgst, total: taxable + cgst + sgst }
  })
  return { subtotal, discount, afterDiscount, rows }
}

// ── Formatting ──────────────────────────────────────────────

export const inr = (n: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n))
export const rupees = (n: number) => `₹${inr(n)}`

/** "23 pots", "1 pot", "120 sq ft" */
export const qtyUnit = (qty: number, unit: string) =>
  `${qty} ${qty !== 1 && /^[a-z]+$/i.test(unit) && !unit.endsWith('s') ? `${unit}s` : unit}`

export function todayISO() {
  // Business runs in India; date in IST regardless of server time zone.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
}

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export const prettyDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })

export const validTill = (doc: BillDoc) => (doc.validDays > 0 ? addDays(doc.date, doc.validDays) : '')

/** True once the validity period is over (end of the last valid day, IST). */
export function isExpired(doc: BillDoc) {
  if (doc.type === 'invoice' || doc.validDays <= 0) return false
  return todayISO() > validTill(doc)
}

/** Short total for the register: "₹4,056 / ₹2,456". */
export const totalSummary = (t: Totals) => t.rows.map((r) => rupees(r.total)).join(' / ')

/** Ready-to-paste WhatsApp text for a created document. */
export function whatsappMessage(doc: BillDoc, link: string) {
  const t = computeTotals(doc)
  const name = doc.customer.name.trim() || 'Sir/Madam'
  const label = DOC_LABELS[doc.type].short
  const lines = [`Namaskara ${name} 🙏`, '']
  if (doc.type === 'invoice') {
    lines.push(`Please find attached your invoice ${doc.number} from Eco Plants Group.`)
    const r = t.rows[0]
    const balance = r.total - (Number(doc.amountReceived) || 0)
    lines.push('', `Total: ${rupees(r.total)}${doc.gst ? ' (including 18% GST)' : ''}`)
    if (doc.amountReceived) lines.push(`Received: ${rupees(doc.amountReceived)}`, `Balance due: ${rupees(balance)}`)
    lines.push('', 'Thank you for choosing Eco Plants Group. 🌿')
    return lines.join('\n')
  }
  lines.push(`Please find your ${label} from Eco Plants Group here:`, link, '')
  if (t.rows.length > 1) {
    t.rows.forEach((r, i) => lines.push(`${i + 1}️⃣ ${r.title.replace(/^Option \d+ – /, '')} – ${rupees(r.total)}`))
  } else {
    lines.push(`Total: ${rupees(t.rows[0].total)}`)
  }
  lines.push(doc.gst ? '(including 18% GST)' : '(plus 18% GST)')
  lines.push(
    '',
    `You can view it and download the PDF from the link (valid till ${prettyDate(validTill(doc))}).`,
    '',
    'Once you confirm, assigning our team may take 24–48 hours, and our team will contact you to fix a convenient date and time. 🌿',
  )
  return lines.join('\n')
}

// ── Validation (server) ─────────────────────────────────────

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')
const num = (v: unknown, min = -1e9, max = 1e9) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : 0
}

/** Accept only known fields with sane sizes from the browser. */
export function sanitizeDoc(input: unknown): BillDoc | null {
  if (!input || typeof input !== 'object') return null
  const d = input as Record<string, unknown>
  const type = d.type
  if (type !== 'estimate' && type !== 'quotation' && type !== 'invoice') return null
  const c = (d.customer ?? {}) as Record<string, unknown>
  const lines = Array.isArray(d.lines) ? d.lines.slice(0, 60) : []
  const options = Array.isArray(d.options) ? d.options.slice(0, 4) : []
  const list = (v: unknown) => (Array.isArray(v) ? v.slice(0, 12).map((x) => str(x, 400)).filter(Boolean) : [])
  const disc = (d.discount ?? {}) as Record<string, unknown>
  const doc: BillDoc = {
    id: '',
    type,
    number: '',
    date: /^\d{4}-\d{2}-\d{2}$/.test(str(d.date, 10)) ? str(d.date, 10) : todayISO(),
    validDays: type === 'invoice' ? 0 : num(d.validDays, 1, 60),
    customer: {
      name: str(c.name, 120),
      phone: str(c.phone, 40),
      address: str(c.address, 300),
      work: str(c.work, 200),
    },
    lines: lines.map((l) => {
      const x = (l ?? {}) as Record<string, unknown>
      return {
        desc: str(x.desc, 200),
        detail: str(x.detail, 400),
        qty: num(x.qty, 0, 1e6),
        unit: str(x.unit, 20),
        rate: num(x.rate, 0, 1e8),
        hsn: str(x.hsn, 12),
      }
    }).filter((l) => l.desc),
    discount: { kind: disc.kind === 'amt' ? 'amt' : 'pct', value: num(disc.value, 0, disc.kind === 'amt' ? 1e9 : 100) },
    options: options.map((o) => {
      const x = (o ?? {}) as Record<string, unknown>
      return { title: str(x.title, 80), note: str(x.note, 120), delta: num(x.delta, -1e7, 1e7) }
    }).filter((o) => o.title),
    gst: Boolean(d.gst),
    notIncluded: list(d.notIncluded),
    nextSteps: list(d.nextSteps),
    note: str(d.note, 600),
    terms: Boolean(d.terms),
    amountReceived: num(d.amountReceived, 0, 1e9),
    quoteRef: str(d.quoteRef, 40),
  }
  if (!doc.customer.name || !doc.lines.length) return null
  return doc
}
