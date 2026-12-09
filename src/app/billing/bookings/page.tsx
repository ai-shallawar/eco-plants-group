import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { BookingsAdmin } from '@/components/billing/BookingsAdmin'
import { readSession, SESSION_COOKIE } from '@/lib/billing-server'

/** Private: see bookings and block time. Same sign-in as billing. */
export default async function BookingsAdminPage() {
  const session = readSession((await cookies()).get(SESSION_COOKIE)?.value)
  if (!session) redirect('/billing')
  return <BookingsAdmin email={session.email} />
}
