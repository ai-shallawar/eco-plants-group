import 'server-only'
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { computeTotals, DOC_LABELS, totalSummary, validTill, type BillDoc } from './billing'

/*
 * Storage: the owner's billing Google Sheet, through a small Apps Script web app
 * (see eco-plants-business/billing-apps-script.gs). Env:
 *   BILLING_SCRIPT_URL     – the deployed web app URL
 *   BILLING_SCRIPT_SECRET  – shared secret, same value as the script's SECRET property
 * In local development without these, documents are kept in .billing-dev.json.
 */

const SCRIPT_URL = process.env.BILLING_SCRIPT_URL
const SCRIPT_SECRET = process.env.BILLING_SCRIPT_SECRET ?? ''
const DEV_FILE = path.join(process.cwd(), '.billing-dev.json')
const isProd = process.env.NODE_ENV === 'production'

const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export function newId(len = 8) {
  const bytes = randomBytes(len)
  return Array.from(bytes, (b) => ID_ALPHABET[b % ID_ALPHABET.length]).join('')
}

export const isValidId = (id: string) => /^[A-Z2-9]{8}$/.test(id)

/** Flat summary written to the sheet row, next to the full JSON. */
function summary(doc: BillDoc) {
  const t = computeTotals(doc)
  const r = t.rows[0]
  return {
    type: doc.type,
    date: doc.date,
    customer: doc.customer.name,
    phone: doc.customer.phone,
    work: doc.customer.work,
    total: totalSummary(t),
    validTill: validTill(doc),
    taxable: r.taxable,
    gst: r.cgst + r.sgst,
    grand: r.total,
    received: doc.amountReceived,
    balance: r.total - doc.amountReceived,
    quoteRef: doc.quoteRef,
  }
}

async function callScript(body: Record<string, unknown>) {
  const res = await fetch(SCRIPT_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...body, secret: SCRIPT_SECRET }),
    redirect: 'follow',
    cache: 'no-store',
  })
  const data = await res.json().catch(() => null)
  if (!data?.ok) throw new Error(data?.error ?? `Sheet error (${res.status})`)
  return data
}

async function readDev(): Promise<BillDoc[]> {
  try {
    return JSON.parse(await fs.readFile(DEV_FILE, 'utf8'))
  } catch {
    return []
  }
}

/** Save a new document. Returns it with its id and running number. */
export async function saveDoc(doc: BillDoc, link: (id: string) => string): Promise<BillDoc> {
  const id = newId()
  const year = doc.date.slice(0, 4)
  const prefix = `${DOC_LABELS[doc.type].prefix}-${year}-`

  if (SCRIPT_URL) {
    const data = await callScript({
      action: 'create',
      id,
      prefix,
      link: doc.type === 'invoice' ? '' : link(id),
      summary: summary(doc),
      doc: { ...doc, id },
    })
    return { ...doc, id, number: data.number }
  }

  if (isProd) throw new Error('Billing storage is not configured (BILLING_SCRIPT_URL).')
  const all = await readDev()
  const n = all.filter((d) => d.number.startsWith(prefix)).length + 1
  const saved = { ...doc, id, number: `${prefix}${String(n).padStart(3, '0')}` }
  await fs.writeFile(DEV_FILE, JSON.stringify([...all, saved], null, 2))
  return saved
}

export async function getDoc(id: string): Promise<BillDoc | null> {
  if (!isValidId(id)) return null
  if (SCRIPT_URL) {
    try {
      const data = await callScript({ action: 'get', id })
      return data.doc ?? null
    } catch {
      return null
    }
  }
  if (isProd) return null
  return (await readDev()).find((d) => d.id === id) ?? null
}

// ── Login session ───────────────────────────────────────────
/*
 * Env:
 *   GOOGLE_CLIENT_ID / NEXT_PUBLIC_GOOGLE_CLIENT_ID – OAuth web client for "Sign in with Google"
 *   BILLING_ALLOWED_EMAILS – comma-separated Google accounts allowed in
 *   BILLING_SESSION_SECRET – long random string used to sign the session cookie
 *   BILLING_DEV_LOGIN=1    – local development only: shows a one-click test login
 */

export const SESSION_COOKIE = 'epg_billing'
const SESSION_DAYS = 30

const sessionSecret = () => {
  const s = process.env.BILLING_SESSION_SECRET
  if (!s && isProd) throw new Error('BILLING_SESSION_SECRET is not set.')
  return s ?? 'dev-only-secret'
}

const sign = (payload: string) => createHmac('sha256', sessionSecret()).update(payload).digest('base64url')

export function makeSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + SESSION_DAYS * 864e5 })).toString('base64url')
  return { value: `${payload}.${sign(payload)}`, maxAge: SESSION_DAYS * 86400 }
}

export function readSession(value: string | undefined): { email: string } | null {
  if (!value) return null
  const [payload, sig] = value.split('.')
  if (!payload || !sig) return null
  const expected = Buffer.from(sign(payload))
  const given = Buffer.from(sig)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (typeof data.email !== 'string' || data.exp < Date.now()) return null
    return isAllowed(data.email) ? { email: data.email } : null
  } catch {
    return null
  }
}

export const allowedEmails = () =>
  (process.env.BILLING_ALLOWED_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)

export const isAllowed = (email: string) =>
  devLoginEnabled() ? true : allowedEmails().includes(email.toLowerCase())

export const devLoginEnabled = () => !isProd && process.env.BILLING_DEV_LOGIN === '1'

/** Check a Google ID token (from "Sign in with Google") and return the email if allowed. */
export async function verifyGoogleCredential(credential: string): Promise<string | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID ?? process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
  if (!clientId || !credential) return null
  const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, {
    cache: 'no-store',
  })
  if (!res.ok) return null
  const info = await res.json()
  const issOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com'
  if (info.aud !== clientId || !issOk || info.email_verified !== 'true' || Number(info.exp) * 1000 < Date.now()) return null
  const email = String(info.email ?? '').toLowerCase()
  return allowedEmails().includes(email) ? email : null
}
