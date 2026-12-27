import { redirect } from 'next/navigation'

/** Estimates, quotations and invoices are now made in Shallavar HQ. Bookings stay at /billing/bookings. */
export default function BillingPage() {
  redirect('https://hq.shallavar.com/billing')
}
