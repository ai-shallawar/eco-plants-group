import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { callScript, sheetConfigured } from './sheet-script'
import type { BillDoc } from '@/components/billing/doc'

/*
 * Documents are made in Shallavar HQ and kept in the owner's billing Google Sheet (see sheet-script.ts). Here they are only shown.
 * In local development without the script URL, they are read from .billing-dev.json.
 */

const DEV_FILE = path.join(process.cwd(), '.billing-dev.json')
const isProd = process.env.NODE_ENV === 'production'

const isValidId = (id: string) => /^[A-Z2-9]{8}$/.test(id)

async function readDev(): Promise<BillDoc[]> {
  try {
    return JSON.parse(await fs.readFile(DEV_FILE, 'utf8'))
  } catch {
    return []
  }
}

/** The document behind a customer link. */
export async function getDoc(id: string): Promise<BillDoc | null> {
  if (!isValidId(id)) return null
  if (sheetConfigured()) {
    try {
      const data = await callScript<{ doc: BillDoc }>({ action: 'get', id })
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
