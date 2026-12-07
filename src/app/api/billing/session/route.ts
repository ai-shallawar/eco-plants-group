import { cookies } from 'next/headers'
import { devLoginEnabled, makeSession, SESSION_COOKIE, verifyGoogleCredential } from '@/lib/billing-server'

/** Sign in: exchange a Google ID token (or the local test login) for a session cookie. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  let email: string | null = null
  if (body.dev && devLoginEnabled()) email = 'dev@localhost'
  else email = await verifyGoogleCredential(String(body.credential ?? ''))
  if (!email) return Response.json({ ok: false, error: 'This Google account is not allowed.' }, { status: 403 })

  const { value, maxAge } = makeSession(email)
  ;(await cookies()).set(SESSION_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  })
  return Response.json({ ok: true, email })
}

/** Sign out. */
export async function DELETE() {
  ;(await cookies()).delete(SESSION_COOKIE)
  return Response.json({ ok: true })
}
