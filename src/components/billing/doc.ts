/*
 * Estimates, quotations and invoices for Eco Plants Group and Shallavar Technologies: types, sums and terms.
 * doc.ts, DocView.tsx, bill.css and export.ts are the same files here and in the Eco Plants site
 * (src/components/billing there), which shows Eco Plants customers their document at /q/<id>. Change both together.
 * Shallavar customers open theirs at hq.shallavar.com/q/<id>.
 */
export type Company = 'eco' | 'shallavar'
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
  /** Whose document it is. Missing means Eco Plants Group: it was the only one until 27 Dec 2026. */
  company?: Company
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
  /** Advance asked for, in percent. Missing on documents made before 27 Dec 2026, which asked for 25%. */
  advance?: number
  /** When it was last changed after it was made (ISO time). Its number and link stay the same. */
  updated?: string
  /** Invoices only */
  amountReceived: number
  quoteRef: string
}

export type Business = {
  name: string
  /** File in /brand, with its size there. */
  logo: { src: string; width: number; height: number }
  address: string
  phone: string
  email: string
  website: string
  /** The last line of every document. */
  thanks: string
  /** Goes before EST, QT and INV. Both companies bill under one GST number, so no two invoices may share a number. */
  numberPrefix: string
  /** Customers open their document here, at this address + its id. */
  link: string
}

const ADDRESS = 'No. 147, 1st Block, Kaggalipura, Bengaluru 560116'
/** Both companies use the same address and GST number. */
export const GSTIN = '29OVZPS7941Q1ZI'
export const PLACE_OF_SUPPLY = 'Karnataka (29)'

export const BUSINESSES: Record<Company, Business> = {
  eco: {
    name: 'Eco Plants Group',
    logo: { src: '/brand/logo-full.png', width: 276, height: 46 },
    address: ADDRESS,
    phone: '+91 86600 39954',
    email: 'info@ecoplantsgroup.in',
    website: 'ecoplantsgroup.in',
    thanks: 'Thank you for choosing Eco Plants Group, growing gardens since 2007.',
    numberPrefix: '',
    link: 'https://ecoplantsgroup.in/q/',
  },
  shallavar: {
    name: 'Shallavar Technologies',
    logo: { src: '/brand/shallavar-technologies.png', width: 206, height: 46 },
    address: ADDRESS,
    phone: '+91 94821 37212',
    email: 'hello@shallavar.com',
    website: 'shallavar.com',
    thanks: 'Thank you for choosing Shallavar Technologies.',
    numberPrefix: 'ST-',
    link: 'https://hq.shallavar.com/q/',
  },
}
export const companyOf = (doc: Pick<BillDoc, 'company'>): Company => doc.company ?? 'eco'
export const businessOf = (doc: Pick<BillDoc, 'company'>) => BUSINESSES[companyOf(doc)]

export const CGST_RATE = 0.09
export const SGST_RATE = 0.09

/** Shown on every document: GST applies to all services (as a GST-registered business). */
export const GST_NOTE = '18% GST (9% CGST + 9% SGST) is applicable on all our services, as per government rules.'

export const DOC_LABELS: Record<DocType, { title: string; short: string; prefix: string; days: number }> = {
  estimate: { title: 'Rough Estimate', short: 'estimate', prefix: 'EST', days: 7 },
  quotation: { title: 'Quotation', short: 'quotation', prefix: 'QT', days: 14 },
  invoice: { title: 'Tax Invoice', short: 'invoice', prefix: 'INV', days: 0 },
}

/** Advance asked for on new documents, in percent. The rest is due on completion, or before a website or app goes live. */
export const ADVANCE = 50

const ECO_TERMS: string[] = [
  'Scope of work & quantities: Plant quantities and densities in this quotation are based on the proposed layout and measurements. Minor variations may occur depending on final site conditions, design adjustments, spacing requirements and aesthetic considerations.',
  'Site safety & structural liability: Eco Plants Group is not responsible for wall strength, structural stability, dampness, seepage or waterproofing issues at the installation site. Any structural reinforcement, waterproofing or civil modification needed before installation is the client’s sole responsibility and cost.',
  'Underground utilities & clearances: The client is responsible for identifying and marking all underground utilities (water pipes, electrical cables, gas lines, etc.) before work starts. Eco Plants Group is not liable for accidental damage to unmarked underground utilities.',
  'Plant availability & variations: Plant varieties may vary with seasonal availability and site conditions. If a specific plant is unavailable, a suitable alternative of equal value and look will be provided with the client’s approval.',
  'Additional costs: Pebbles, decorative stones and accessories not explicitly listed are optional and charged separately. Any additional civil, electrical, scaffolding or structural work is also charged separately.',
  'Design changes: Additional plantation or design changes requested after approval are charged extra, based on the revised material and labour.',
  'Validity & pricing: This quotation is valid for {days} days from the date of issue. Prices may vary with seasonal or raw-material fluctuations. Final costing is confirmed after site inspection and measurement.',
  '{payment}',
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

const SHALLAVAR_TERMS: string[] = [
  'Scope of work: We build what is listed in this quotation. Anything not listed, such as extra components, screens or features, is priced separately and agreed with you before we start it.',
  'Design and changes: You see the design before we build it. Your package says how many rounds of changes are included. More rounds, or changes after you approve the design, are charged extra.',
  'Validity & pricing: This quotation is valid for {days} days from the date of issue.',
  '{payment}',
  'What we need from you: Your logo, photos, text, business details and any logins we need. Work starts once we have these and the advance.',
  'Timeline: Delivery times count from the day work starts. Waiting for content, approvals or an app store review adds to the time.',
  'Domain, hosting and paid services: Domain, hosting, email and app store accounts are bought in your name, and you pay any fees at cost. This also covers services such as SMS, maps and payment gateways.',
  'Free maintenance: This runs from the launch for the time given in your package. It covers fixing faults in what we built. New features and redesigns are charged separately.',
  'Ownership & handover: Once paid in full, the website or app and its code are yours. Design files are handed over where your package includes them.',
  'Your content: You confirm that you have the right to use the text, photos, logos and videos you give us.',
  'Other companies’ services: We cannot promise a position on Google or a number of enquiries. We are not responsible for outages or changes at hosting companies, Google, app stores or other services.',
  `Taxes: ${GST_NOTE} GST is charged on the service whether or not a GST invoice is required.`,
  'Cancellations: Cancellation after confirmation attracts a charge of 50% of the approved project value to cover the work done and the time reserved for you.',
  'Full terms: Our Terms and Conditions at shallavar.com/terms and our Privacy Policy at shallavar.com/privacy are part of this agreement. They explain technical failures, security, backups, refunds and the limits of our responsibility.',
]

const paymentTerms = (company: Company, advance?: number) =>
  company === 'shallavar' ? `Payment: ${advance ?? ADVANCE}% advance is required to start the work; the remaining ${100 - (advance ?? ADVANCE)}% is due before the website or app goes live. Monthly plans are paid every month.`
  : advance ? `Payment terms: ${advance}% advance is required to confirm the order; the remaining ${100 - advance}% is due immediately on completion. Work starts only after the advance is received.`
  : 'Payment terms: 25% advance is required to confirm the order; 25% is due after the items are delivered; the remaining 50% is due immediately on completion. Work starts only after the advance is received.'

/** The terms, with this document's own validity and advance: a document already sent keeps the terms it was sent with. */
export const termsFor = (doc: BillDoc) => (companyOf(doc) === 'shallavar' ? SHALLAVAR_TERMS : ECO_TERMS)
  .map((x) => x.replace('{days}', String(doc.validDays || DOC_LABELS.quotation.days)).replace('{payment}', paymentTerms(companyOf(doc), doc.advance)))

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

/** The day it was last changed, in India, or '' if it never was. */
export const updatedOn = (doc: BillDoc) => (doc.updated ? new Date(Date.parse(doc.updated) + 19_800_000).toISOString().slice(0, 10) : '')

export const validTill = (doc: BillDoc) => (doc.validDays > 0 ? addDays(doc.date, doc.validDays) : '')

/** True once the validity period is over (end of the last valid day, IST). */
export function isExpired(doc: BillDoc) {
  if (doc.type === 'invoice' || doc.validDays <= 0) return false
  return todayISO() > validTill(doc)
}

/** Short total for the register: "₹4,056 / ₹2,456". */
export const totalSummary = (t: Totals) => t.rows.map((r) => rupees(r.total)).join(' / ')

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
const words = (n: number): string => {
  if (n < 20) return ONES[n]
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '')
  const [size, name] = n >= 1e7 ? [1e7, 'crore'] : n >= 1e5 ? [1e5, 'lakh'] : n >= 1000 ? [1000, 'thousand'] : [100, 'hundred']
  return `${words(Math.floor(n / size))} ${name}${n % size ? ` ${words(n % size)}` : ''}`
}
/** 11799 -> "Rupees eleven thousand seven hundred ninety-nine only" */
export const inWords = (n: number) => `Rupees ${words(Math.round(n)) || 'zero'} only`
