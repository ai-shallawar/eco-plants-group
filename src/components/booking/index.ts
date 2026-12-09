/**
 * Reusable booking picker: calendar → date → time slots.
 *
 * Self-contained: no dependencies and no imports from the rest of the app, so this folder can be
 * copied into another React + Tailwind project as is. It only picks a slot; fetching what's
 * taken and saving the booking are up to the app (here: src/lib/booking-*.ts and /api/booking).
 *
 * Usage:
 *   <BookingPicker config={config} value={v} onChange={setV} taken={taken} onMonthChange={load} />
 *
 * Theme with CSS variables on any parent (defaults shown):
 *   --bk-accent: #1f3a2b      selected day / time
 *   --bk-on-accent: #f7f5ee   text on accent
 *   --bk-ring: #76b83b        focus ring, hover border, "free" dot
 *   --bk-soft: #e8f3dc        hover background
 *   --bk-ink: #1c2420         text
 *   --bk-muted: #7a6e66       secondary text
 *   --bk-border: rgba(31,58,43,.15)
 *   --bk-disabled: #ece7da    booked slot background
 */
export { BookingPicker, type BookingPickerProps, type BookingValue } from './BookingPicker'
export { Calendar, type CalendarProps } from './Calendar'
export { TimeSlots, type TimeSlotsProps } from './TimeSlots'
export * from './slots'
