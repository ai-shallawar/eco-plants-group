import 'server-only'

/*
 * The owner's Google Sheet, through one small Apps Script web app
 * (eco-plants-business/billing-apps-script.gs). Used by the customer document pages and bookings.
 * Env:
 *   BILLING_SCRIPT_URL     – the deployed web app URL
 *   BILLING_SCRIPT_SECRET  – shared secret, same value as the script's SECRET property
 * Without these (local development) callers fall back to a local JSON file.
 */

const SCRIPT_URL = process.env.BILLING_SCRIPT_URL
const SCRIPT_SECRET = process.env.BILLING_SCRIPT_SECRET ?? ''

export const sheetConfigured = () => !!SCRIPT_URL

export async function callScript<T = Record<string, unknown>>(body: Record<string, unknown>): Promise<T & { ok: true }> {
  const res = await fetch(SCRIPT_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...body, secret: SCRIPT_SECRET }),
    redirect: 'follow',
    cache: 'no-store',
  })
  const data = await res.json().catch(() => null)
  if (!data?.ok) throw Object.assign(new Error(data?.error ?? `Sheet error (${res.status})`), { code: data?.code })
  return data
}
