'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Counts the first number in `value` up from zero when it scrolls into view.
 * "2,000+" → 0 … 2,000+ ; "4.5 ★" → 0.0 … 4.5 ★. Text without a number is shown as is.
 */
export function CountUp({ value, duration = 1400 }: { value: string; duration?: number }) {
  const match = value.match(/[\d,]+(\.\d+)?/)
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const el = ref.current
    if (!el || !match) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Years ("Since 2007") read oddly when counted — leave them alone.
    if (/since/i.test(value)) return

    const target = parseFloat(match[0].replace(/,/g, ''))
    const decimals = match[1] ? match[1].length - 1 : 0
    const fmt = (n: number) =>
      value.replace(match[0], n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }))

    setShown(fmt(0))
    let raf = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration)
          const eased = 1 - Math.pow(1 - t, 3)
          setShown(fmt(target * eased))
          if (t < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration])

  return (
    <span ref={ref} className="tabular-nums">
      {shown}
    </span>
  )
}
