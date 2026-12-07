import { cookies } from 'next/headers'
import Image from 'next/image'
import { BillingApp } from '@/components/billing/BillingApp'
import { GoogleLogin } from '@/components/billing/GoogleLogin'
import { devLoginEnabled, readSession, SESSION_COOKIE } from '@/lib/billing-server'

/** Private: create estimates, quotations and invoices. Signed-in business accounts only. */
export default async function BillingPage() {
  const session = readSession((await cookies()).get(SESSION_COOKIE)?.value)

  if (!session) {
    return (
      <div className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center px-6 text-center">
        <Image src="/brand/logo-butterfly.png" alt="" width={80} height={76} className="h-16 w-auto" />
        <h1 className="mt-5 text-3xl text-forest">Eco Plants Billing</h1>
        <p className="mt-2 text-bark">Sign in with your business Google account.</p>
        <div className="mt-6">
          <GoogleLogin clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? ''} devLogin={devLoginEnabled()} />
        </div>
      </div>
    )
  }

  return <BillingApp email={session.email} />
}
