'use client'

import { useEffect, useRef } from 'react'

/** The logo's butterfly, flying from heading to heading on every public page. Purely decorative. */
export function ButterflyGuide() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let stop: (() => void) | undefined
    let gone = false
    // Let the page itself load first
    const wait = setTimeout(() => {
      import('./scene/guide')
        .then((m) => {
          if (!gone && canvas.current) stop = m.startGuide(canvas.current)
        })
        .catch(() => {})
    }, 1200)
    return () => {
      gone = true
      clearTimeout(wait)
      stop?.()
    }
  }, [])

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40 h-0 w-0" />
}
