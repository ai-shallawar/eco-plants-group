'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { addDays, monthGrid, parseDateKey, toDateKey, weekday, type DateKey } from './slots'

/*
 * Month calendar. Generic: knows nothing about bookings, only which days are disabled.
 * Keyboard: arrows move by day/week, PageUp/PageDown by month, Home/End to week start/end, Enter/Space selects.
 * Colours come from CSS variables (listed in index.ts), so another app can theme it without edits.
 */

export interface CalendarProps {
  value: DateKey | null
  onChange: (date: DateKey) => void
  /** Days that can't be picked. */
  isDisabled?: (date: DateKey) => boolean
  /** Days to show a small dot under (e.g. "has free slots"). */
  isMarked?: (date: DateKey) => boolean
  /** Navigation limits. */
  min?: DateKey
  max?: DateKey
  /** Today, in the business time zone. */
  today: DateKey
  locale?: string
  weekStartsOn?: 0 | 1
  /** Called when the visible month changes (month is 1–12). */
  onMonthChange?: (year: number, month: number) => void
  className?: string
}

export function Calendar({
  value,
  onChange,
  isDisabled = () => false,
  isMarked,
  min,
  max,
  today,
  locale = 'en-IN',
  weekStartsOn = 1,
  onMonthChange,
  className = '',
}: CalendarProps) {
  const start = parseDateKey(value ?? today)
  const [view, setView] = useState({ y: start.y, m: start.m })
  const [focus, setFocus] = useState<DateKey>(value ?? today)
  const grid = useRef<HTMLDivElement>(null)

  const rows = useMemo(() => monthGrid(view.y, view.m, weekStartsOn), [view, weekStartsOn])
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(view.y, view.m - 1, 1)))
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 7 + ((i + weekStartsOn) % 7)))),
  )

  const firstOfView = toDateKey(view.y, view.m, 1)
  const canPrev = !min || firstOfView.slice(0, 7) > min.slice(0, 7)
  const canNext = !max || firstOfView.slice(0, 7) < max.slice(0, 7)

  /** Show another month. `delta` is relative to the month on screen, so fast double-clicks work. */
  function shiftMonth(delta: number) {
    setView((v) => {
      const d = new Date(Date.UTC(v.y, v.m - 1 + delta, 1))
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 }
    })
  }

  // Tell the parent when the visible month changes (not on first render).
  const shown = useRef(`${view.y}-${view.m}`)
  useEffect(() => {
    const key = `${view.y}-${view.m}`
    if (key === shown.current) return
    shown.current = key
    onMonthChange?.(view.y, view.m)
  }, [view, onMonthChange])

  function moveFocus(to: DateKey) {
    if ((min && to < min) || (max && to > max)) return
    const p = parseDateKey(to)
    if (p.y !== view.y || p.m !== view.m) setView({ y: p.y, m: p.m })
    setFocus(to)
    // Focus after render.
    requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>(`[data-date="${to}"]`)?.focus())
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, date: DateKey) {
    const wd = (weekday(date) - weekStartsOn + 7) % 7
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -wd, End: 6 - wd }
    if (e.key in moves) {
      e.preventDefault()
      moveFocus(addDays(date, moves[e.key]))
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault()
      const { y, m, d } = parseDateKey(date)
      const t = new Date(Date.UTC(y, m - 1 + (e.key === 'PageUp' ? -1 : 1), 1))
      const days = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate()
      moveFocus(toDateKey(t.getUTCFullYear(), t.getUTCMonth() + 1, Math.min(d, days)))
    }
  }

  // Keep one day tabbable: the focused one if visible, else the first enabled day.
  const visible = rows.flat().filter(Boolean) as DateKey[]
  const tabbable = visible.includes(focus) ? focus : (visible.find((d) => !isDisabled(d)) ?? visible[0])

  const navBtn =
    'flex h-9 w-9 items-center justify-center rounded-full text-[var(--bk-ink,#1c2420)] transition hover:bg-[var(--bk-soft,#e8f3dc)] disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-[var(--bk-ring,#76b83b)]'

  return (
    <div className={`select-none ${className}`}>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" className={navBtn} onClick={() => shiftMonth(-1)} disabled={!canPrev} aria-label="Previous month">
          <Chevron dir="left" />
        </button>
        <p className="font-semibold text-[var(--bk-ink,#1c2420)]" aria-live="polite">
          {monthLabel}
        </p>
        <button type="button" className={navBtn} onClick={() => shiftMonth(1)} disabled={!canNext} aria-label="Next month">
          <Chevron dir="right" />
        </button>
      </div>

      <div ref={grid} role="grid" aria-label={monthLabel}>
        <div role="row" className="grid grid-cols-7">
          {weekdays.map((w) => (
            <span key={w} role="columnheader" className="py-1 text-center text-xs font-medium text-[var(--bk-muted,#7a6e66)]">
              {w}
            </span>
          ))}
        </div>
        {rows.map((row, i) => (
          <div role="row" key={i} className="grid grid-cols-7">
            {row.map((date, j) => {
              if (!date) return <span key={j} role="gridcell" />
              const disabled = isDisabled(date)
              const selected = date === value
              const isToday = date === today
              const marked = !disabled && isMarked?.(date)
              return (
                <span key={date} role="gridcell" className="flex justify-center p-0.5">
                  <button
                    type="button"
                    data-date={date}
                    tabIndex={date === tabbable ? 0 : -1}
                    disabled={disabled}
                    aria-pressed={selected}
                    aria-current={isToday ? 'date' : undefined}
                    aria-label={new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
                      new Date(Date.UTC(view.y, view.m - 1, parseDateKey(date).d)),
                    )}
                    onClick={() => {
                      setFocus(date)
                      onChange(date)
                    }}
                    onKeyDown={(e) => onKeyDown(e, date)}
                    className={[
                      'relative flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-sm transition',
                      'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bk-ring,#76b83b)]',
                      selected
                        ? 'bg-[var(--bk-accent,#1f3a2b)] font-semibold text-[var(--bk-on-accent,#f7f5ee)]'
                        : disabled
                          ? 'cursor-not-allowed text-[var(--bk-ink,#1c2420)] opacity-30 line-through decoration-1'
                          : 'font-medium text-[var(--bk-ink,#1c2420)] hover:bg-[var(--bk-soft,#e8f3dc)]',
                      isToday && !selected ? 'ring-1 ring-[var(--bk-accent,#1f3a2b)]/40' : '',
                    ].join(' ')}
                  >
                    {parseDateKey(date).d}
                    {marked && !selected && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[var(--bk-ring,#76b83b)]" aria-hidden />}
                  </button>
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
