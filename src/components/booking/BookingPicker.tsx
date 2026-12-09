'use client'

import { Calendar } from './Calendar'
import { TimeSlots } from './TimeSlots'
import { formatDate, hasOpenSlot, isDayClosed, lastDate, nowIn, slotsFor, type BookingConfig, type DateKey, type Taken, type TimeKey } from './slots'

export interface BookingValue {
  date: DateKey | null
  time: TimeKey | null
}

export interface BookingPickerProps {
  config: BookingConfig
  value: BookingValue
  onChange: (v: BookingValue) => void
  /** Slots already full, by date. Load it for the visible month with onMonthChange. */
  taken?: Taken
  loading?: boolean
  onMonthChange?: (year: number, month: number) => void
  /** Back-to-back slots one booking needs (default 1). With 2, only start times with 2 free slots in a row are offered. */
  span?: number
  className?: string
}

/**
 * Calendar + time slots. Pick a date, then a time.
 * Generic: all rules come from `config` and `taken`; it doesn't fetch or submit anything itself.
 */
export function BookingPicker({ config, value, onChange, taken = {}, loading, onMonthChange, span = 1, className = '' }: BookingPickerProps) {
  const today = nowIn(config.timeZone).date
  const slots = value.date ? slotsFor(config, value.date, taken, undefined, span) : []

  return (
    // Lays out by its own width (container query), so it fits a page, a sidebar or a modal.
    <div className={`@container ${className}`}>
      <div className="grid gap-6 @[36rem]:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <Calendar
          value={value.date}
          today={today}
          min={today}
          max={lastDate(config)}
          locale={config.locale}
          weekStartsOn={config.weekStartsOn}
          isDisabled={(d) => isDayClosed(config, d) || !hasOpenSlot(config, d, taken, undefined, span)}
          onChange={(date) => onChange({ date, time: date === value.date ? value.time : null })}
          onMonthChange={onMonthChange}
        />
        <div aria-busy={loading} className="min-w-0">
          {value.date ? (
            <>
              <p className="mb-3 font-semibold text-[var(--bk-ink,#1c2420)]">
                {formatDate(config, value.date, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </p>
              <TimeSlots slots={slots} value={value.time} onChange={(time) => onChange({ ...value, time })} className={loading ? 'opacity-50' : ''} />
            </>
          ) : (
            <p className="flex h-full min-h-24 items-center justify-center rounded-2xl border border-dashed border-[var(--bk-border,rgba(31,58,43,0.15))] p-4 text-center text-sm text-[var(--bk-muted,#7a6e66)]">
              Pick a date to see the available times.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
