'use client'

import { useEffect, useRef, useState } from 'react'

type GoogleId = {
  initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void
}

/** "Sign in with Google" button. The server checks the account is on the allowed list. */
export function GoogleLogin({ clientId, devLogin }: { clientId: string; devLogin: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')

  async function signIn(body: Record<string, unknown>) {
    setError('')
    const res = await fetch('/api/billing/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({}))
    if (data.ok) window.location.reload()
    else setError(data.error ?? 'Sign-in failed.')
  }

  useEffect(() => {
    if (!clientId) return
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = () => {
      const gid = (window as unknown as { google?: { accounts: { id: GoogleId } } }).google?.accounts.id
      if (!gid || !ref.current) return
      gid.initialize({ client_id: clientId, callback: (r) => signIn({ credential: r.credential }) })
      gid.renderButton(ref.current, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with' })
    }
    document.head.appendChild(s)
    return () => s.remove()
  }, [clientId])

  return (
    <div className="flex flex-col items-center gap-3">
      {clientId ? <div ref={ref} /> : <p className="text-sm text-bark">Google sign-in is not set up yet.</p>}
      {devLogin && (
        <button type="button" onClick={() => signIn({ dev: true })} className="rounded-full border border-forest/20 px-5 py-2.5 text-sm font-semibold text-forest">
          Test login (local only)
        </button>
      )}
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  )
}
