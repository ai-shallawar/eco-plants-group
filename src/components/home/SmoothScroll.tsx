'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/** Calls `top` when a link to the homepage (the logo, or Home in the menu) is clicked while already on it. */
function onHomeClick(top: () => void) {
  const click = (e: MouseEvent) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if ((e.target as Element).closest('a[href="/"]')) top()
  }
  document.addEventListener('click', click)
  return () => document.removeEventListener('click', click)
}

/** Smooth wheel scrolling on the homepage, and the way back to its top. Phones keep their own native scrolling. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onHomeClick(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    gsap.registerPlugin(ScrollTrigger)
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -88 } })
    if (process.env.NODE_ENV === 'development') Object.assign(window, { __lenis: lenis })
    const tick = (t: number) => lenis.raf(t * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    const off = onHomeClick(() => lenis.scrollTo(0, { duration: 1.8, easing: (t) => 1 - (1 - t) ** 4, force: true }))
    return () => {
      off()
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])
  return null
}
