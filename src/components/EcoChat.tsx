'use client'

import type { CSSProperties } from 'react'
import Image from 'next/image'
import Chatbot from '@/chatbot/Chatbot'
import { ecoBot } from '@/chatbot/eco'
import type { BotLead, LeadResult } from '@/chatbot/types'
import { formatSlot } from '@/components/booking/slots'
import { BOOKING } from '@/lib/booking-config'
import { visitTrail } from '@/lib/consent'
import { SITE } from '@/lib/constants'

const post = async (url: string, data: unknown) => {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
  return { ok: res.ok, body: await res.json().catch(() => ({})) }
}

/** Call back requests go the same way as the enquiry form. */
const sendLead = async ({ name, phone, service, message, website }: BotLead): Promise<LeadResult> => {
  const { ok } = await post('/api/contact', {
    name,
    phone,
    kind: /plant/i.test(service) ? 'plants' : 'landscaping',
    plant: service,
    projectType: service,
    message,
    company_site: website,
    trail: visitTrail(),
  })
  return ok
    ? { ok, text: 'Thank you. We’ve got your details and will call you back.' }
    : { ok, text: `That didn’t send. Please call us on ${SITE.phone}.` }
}

/** Bookings go the same way as the booking page, which checks the time again before saving. */
const sendBooking = async (booking: Record<string, unknown>): Promise<LeadResult> => {
  const { ok, body } = await post('/api/booking', { ...booking, trail: visitTrail() })
  if (!ok) return { ok, text: body.error ?? `That didn’t go through. Please call us on ${SITE.phone}.` }
  const when = body.booking ? formatSlot(BOOKING, body.booking.date, body.booking.time) : 'your chosen time'
  return {
    ok,
    text: `Booked for ${when}.${body.booking ? ` Your booking ID is ${body.booking.id}.` : ''}${body.emailed?.customer ? ' We’ve emailed you the details.' : ''}`,
  }
}

/** Where each falling leaf starts, its size and its delay. */
const LEAVES = [
  ['0px', '16px', '0.2s'],
  ['58px', '12px', '0.9s'],
  ['112px', '18px', '0.5s'],
  ['168px', '13px', '1.3s'],
  ['222px', '16px', '0.7s'],
]

/** A leaf that folds into the butterfly, with small leaves drifting down around it. */
const Leaves = () => (
  <>
    <span className="cb-arrive cb-leaf" aria-hidden="true">
      <b>
        <i />
        <i />
      </b>
    </span>
    <span className="cb-arrive cb-leaves" aria-hidden="true">
      {LEAVES.map(([x, s, d]) => (
        <i key={x} style={{ '--x': x, '--s': s, '--d': d } as CSSProperties} />
      ))}
    </span>
  </>
)

export function EcoChat() {
  return (
    <Chatbot
      config={ecoBot}
      icon={<Image src="/brand/logo-butterfly.png" alt="" width={44} height={42} />}
      arrival={<Leaves />}
      onLead={sendLead}
      onBook={sendBooking}
    />
  )
}
