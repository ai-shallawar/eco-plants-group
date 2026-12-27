'use client'

import { useState, type FormEvent } from 'react'
import type { BotCard, BotLead, BotLink, LeadResult } from './types'

const outside = (href: string) => /^https?:/.test(href)

export function Links({ links }: { links: BotLink[] }) {
  return (
    <ul className="cb-links">
      {links.map((l) => (
        <li key={l.href}>
          <a href={l.href} {...(outside(l.href) && { target: '_blank', rel: 'noopener noreferrer' })}>
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim()

/** Sends once, and keeps what was typed when it fails. */
function useSend(send: (form: FormData) => Promise<LeadResult>, failed: string) {
  const [state, setState] = useState<{ sending?: boolean; error?: string; done?: string }>({})
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (state.sending) return
    const form = new FormData(e.currentTarget)
    setState({ sending: true })
    const result = await send(form).catch(() => ({ ok: false, text: failed }))
    setState(result.ok ? { done: result.text } : { error: result.text })
  }
  return { ...state, submit }
}

function NameAndPhone({ phone }: { phone?: string }) {
  return (
    <>
      <label>
        Your name
        <input name="name" autoComplete="name" minLength={2} maxLength={80} required />
      </label>
      <label>
        Phone number
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={20}
          pattern="[0-9+\(\) .\-]{7,20}"
          title="Use digits only, for example 98765 43210"
          defaultValue={phone}
          required
        />
      </label>
      <label className="cb-trap" aria-hidden="true">
        Leave this empty
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </>
  )
}

export function LeadForm({
  about,
  message,
  phone,
  typed,
  consent,
  onLead,
}: {
  about: string
  message: string
  phone: string
  typed?: string
  consent: string
  onLead: (lead: BotLead) => Promise<LeadResult>
}) {
  const { sending, error, done, submit } = useSend(
    (f) =>
      onLead({
        name: text(f, 'name'),
        phone: text(f, 'phone'),
        website: text(f, 'website'),
        service: about,
        message: message.slice(0, 2000),
      }),
    `That didn’t send. Please call us on ${phone}.`,
  )
  if (done)
    return (
      <p className="cb-done" role="status">
        {done}
      </p>
    )
  return (
    <form className="cb-lead" onSubmit={submit}>
      <NameAndPhone phone={typed} />
      <button disabled={sending}>{sending ? 'Sending' : 'Call me back'}</button>
      <p className="cb-error" role="alert">
        {error}
      </p>
      <p>{consent}</p>
    </form>
  )
}

type Booking = Extract<BotCard, { kind: 'booking' }>

export function BookingForm({
  card,
  phone,
  consent,
  onBook,
}: {
  card: Booking
  phone: string
  consent: string
  onBook: (booking: Record<string, unknown>) => Promise<LeadResult>
}) {
  const [day, setDay] = useState(card.days[0])
  const [time, setTime] = useState('')
  const chosen = day.times.find((t) => t.time === time)
  const { sending, error, done, submit } = useSend(
    (f) =>
      onBook({
        ...card.booking,
        date: day.date,
        time,
        name: text(f, 'name'),
        phone: text(f, 'phone'),
        email: text(f, 'email'),
        address: text(f, 'address'),
        company_site: text(f, 'website'),
      }),
    `That didn’t go through. Please call us on ${phone}.`,
  )
  if (done)
    return (
      <p className="cb-done" role="status">
        {done}
      </p>
    )
  return (
    <form className="cb-lead cb-book" onSubmit={submit}>
      <strong>{card.title}</strong>
      <div className="cb-days" role="group" aria-label="Choose a day">
        {card.days.map((d) => (
          <button
            key={d.date}
            type="button"
            aria-pressed={d.date === day.date}
            onClick={() => {
              setDay(d)
              setTime('')
            }}
          >
            {d.label}
          </button>
        ))}
      </div>
      <div className="cb-times" role="group" aria-label="Choose a time">
        {day.times.map((t) => (
          <button key={t.time} type="button" aria-pressed={t.time === time} onClick={() => setTime(t.time)}>
            {t.label}
          </button>
        ))}
      </div>
      {chosen && (
        <>
          <NameAndPhone />
          <label>
            Email, for your confirmation
            <input name="email" type="email" autoComplete="email" maxLength={120} required />
          </label>
          {card.needsAddress && (
            <label>
              Full site address
              <input name="address" autoComplete="street-address" minLength={10} maxLength={300} required />
            </label>
          )}
          {card.summary && <p>We’ll note: {card.summary}</p>}
          <button disabled={sending}>{sending ? 'Booking' : `Book ${day.label}, ${chosen.label}`}</button>
          <p className="cb-error" role="alert">
            {error}
          </p>
          <p>{consent}</p>
        </>
      )}
    </form>
  )
}
