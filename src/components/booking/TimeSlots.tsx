'use client'

import type { SlotState, TimeKey } from './slots'

export interface TimeSlotsProps {
  slots: SlotState[]
  value: TimeKey | null
  onChange: (time: TimeKey) => void
  /** Show "past" slots (greyed) instead of hiding them. */
  showPast?: boolean
  labels?: { full?: string; empty?: string }
  className?: string
}

/** Grid of time buttons. Generic: just renders the states it's given. */
export function TimeSlots({ slots, value, onChange, showPast = false, labels = {}, className = '' }: TimeSlotsProps) {
  const list = showPast ? slots : slots.filter((s) => s.status !== 'past')
  if (!list.length || list.every((s) => s.status !== 'open'))
    return <p className={`text-sm text-[var(--bk-muted,#7a6e66)] ${className}`}>{labels.empty ?? 'No free times on this day. Please pick another date.'}</p>

  return (
    <div role="radiogroup" aria-label="Available times" className={`grid grid-cols-[repeat(auto-fill,minmax(5.75rem,1fr))] gap-2 ${className}`}>
      {list.map((s) => {
        const selected = s.time === value
        const disabled = s.status !== 'open'
        return (
          <button
            key={s.time}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(s.time)}
            className={[
              'whitespace-nowrap rounded-xl border px-2 py-2.5 text-sm font-semibold transition',
              'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bk-ring,#76b83b)]',
              selected
                ? 'border-[var(--bk-accent,#1f3a2b)] bg-[var(--bk-accent,#1f3a2b)] text-[var(--bk-on-accent,#f7f5ee)]'
                : disabled
                  ? 'cursor-not-allowed border-transparent bg-[var(--bk-disabled,#ece7da)] text-[var(--bk-muted,#7a6e66)] line-through'
                  : 'border-[var(--bk-border,rgba(31,58,43,0.15))] bg-white text-[var(--bk-ink,#1c2420)] hover:border-[var(--bk-ring,#76b83b)] hover:bg-[var(--bk-soft,#e8f3dc)]',
            ].join(' ')}
          >
            {s.label}
            {s.status === 'full' && <span className="sr-only"> – {labels.full ?? 'booked'}</span>}
          </button>
        )
      })}
    </div>
  )
}
