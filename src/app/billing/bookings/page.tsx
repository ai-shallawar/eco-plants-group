import { cookies } from 'next/headers'
import Image from 'next/image'
import { BookingsAdmin } from '@/components/billing/BookingsAdmin'
import { GoogleLogin } from '@/components/billing/GoogleLogin'
import { devLoginEnabled, readSession, SESSION_COOKIE } from '@/lib/billing-server'

/** Private: see bookings and block time. Signed-in business accounts only. */
export default async function BookingsAdminPage() {
  const session = readSession((await cookies()).get(SESSION_COOKIE)?.value)
  if (session) return <BookingsAdmin email={session.email} />
  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center px-6 text-center">
      <Image src="/brand/logo-butterfly.png" alt="" width={80} height={76} className="h-16 w-auto" />
      <h1 className="mt-5 text-3xl text-forest">Eco Plants Bookings</h1>
      <p className="mt-2 text-bark">Sign in with your business Google account.</p>
      <div className="mt-6">
        <GoogleLogin clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? ''} devLogin={devLoginEnabled()} />
      </div>
    </div>
  )
}
