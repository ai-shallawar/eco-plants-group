import { cookies } from 'next/headers'
import { sanitizeDoc } from '@/lib/billing'
import { readSession, saveDoc, SESSION_COOKIE } from '@/lib/billing-server'
import { SITE } from '@/lib/constants'

/** Create an estimate, quotation or invoice and record it in the billing sheet. */
export async function POST(request: Request) {
  const session = readSession((await cookies()).get(SESSION_COOKIE)?.value)
  if (!session) return Response.json({ ok: false, error: 'Please sign in again.' }, { status: 401 })

  const doc = sanitizeDoc(await request.json().catch(() => null))
  if (!doc) return Response.json({ ok: false, error: 'Add the customer name and at least one item.' }, { status: 400 })

  const origin = process.env.NODE_ENV === 'production' ? SITE.url : new URL(request.url).origin
  const link = (id: string) => `${origin}/q/${id}`
  try {
    const saved = await saveDoc(doc, link)
    return Response.json({ ok: true, doc: saved, link: saved.type === 'invoice' ? '' : link(saved.id) })
  } catch (e) {
    console.error('billing save failed', e)
    return Response.json({ ok: false, error: 'Could not save to the billing sheet. Please try again.' }, { status: 502 })
  }
}
