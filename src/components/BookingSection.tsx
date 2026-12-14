'use client'

import { useState, type ReactNode } from 'react'
import { purposeOf, stepsFor, type BookingPurpose } from '@/lib/booking-config'
import type { PickAnswer } from './ServicePrices'
import { Container } from './Blocks'
import { BookingForm } from './BookingForm'
import { CheckIcon } from './Icons'

/**
 * "How it works" steps + the booking form, sharing the customer's choices: the steps follow the service picked
 * (bulk plants have no site visit), and a new customer is at step 1 (phone consultation); one who already called
 * is at step 2 (site visit).
 * `children` is the sidebar next to the form.
 */
export function BookingSection({
  children,
  initialService = '',
  initialPlants = [],
  initialLandscape,
}: {
  children: ReactNode
  /** Pre-filled from the link, e.g. /book?service=plants&plant=areca */
  initialService?: string
  initialPlants?: string[]
  initialLandscape?: PickAnswer
}) {
  const [purpose, setPurpose] = useState<BookingPurpose>('consult')
  const [service, setService] = useState(initialService)
  const current = purposeOf(purpose)?.step ?? 0
  const steps = stepsFor(service)

  return (
    <>
      <section className="pt-12 md:pt-16" aria-labelledby="how-it-works">
        <Container>
          <h2 id="how-it-works" className="font-display text-2xl text-forest">
            How it works
          </h2>
          <ol aria-live="polite" className={`mt-5 overflow-hidden rounded-2xl bg-white sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:bg-transparent ${steps.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5'}`}>
            {steps.map((step, i) => {
              const done = i < current
              const here = i === current
              return (
                <li
                  key={step.title}
                  aria-current={here ? 'step' : undefined}
                  className={`border-forest/10 px-4 py-3 transition-colors not-first:border-t sm:rounded-2xl sm:border-0 sm:p-5 ${
                    here ? 'bg-forest text-cream' : 'bg-white text-forest'
                  } ${done ? 'opacity-70' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        here ? 'bg-cream text-forest' : done ? 'bg-leaf text-white' : 'bg-leaf-soft text-leaf-dark'
                      }`}
                    >
                      {done ? <CheckIcon className="h-4 w-4" /> : i + 1}
                    </span>
                    <p className="font-semibold">{step.title}</p>
                    {done && <span className="ml-auto text-xs font-semibold uppercase tracking-wide text-leaf-dark sm:ml-0">Done</span>}
                  </div>
                  <p className={`mt-1 pl-9 text-sm sm:mt-2 sm:pl-0 ${here ? 'text-cream/85' : 'text-bark'}`}>{step.text}</p>
                  {here && <p className="mt-2 pl-9 text-xs font-semibold uppercase tracking-wide text-leaf-soft sm:mt-3 sm:pl-0">You are here ↓</p>}
                </li>
              )
            })}
          </ol>
        </Container>
      </section>
      <section className="py-12 md:py-16">
        <Container className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <BookingForm purpose={purpose} onPurposeChange={setPurpose} service={service} onServiceChange={setService} initialPlants={initialPlants} initialLandscape={initialLandscape} />
          {children}
        </Container>
      </section>
    </>
  )
}
