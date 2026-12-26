'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { SITE } from '@/lib/constants'

/*
 * The logo, with its own butterfly able to fly. The one logo file is shown four times, each clipped to a part of the
 * drawing: the lettering, the back wings, the front wings and the body. At rest they line up into the normal logo.
 */

/** Outlines run through the white gaps of the drawing, in sixths of a pixel of the 1344 x 224 file. */
const clip = (points: number[][]) => `polygon(${points.map(([x, y]) => `${((x / 8064) * 100).toFixed(2)}% ${((y / 1344) * 100).toFixed(2)}%`).join(', ')})`
const WING_GAP = [[405, 500], [429, 600], [473, 690], [498, 727], [575, 800], [650, 850], [728, 873]]
const TAIL_GAP = [[735, 900], [700, 938], [650, 982], [600, 1012], [565, 1030]]
const HEAD_GAP = [[960, 0], [960, 420], [950, 500], [925, 630], [870, 760], [792, 830], [735, 900]]
const BACK = clip([[0, 500], ...WING_GAP, ...TAIL_GAP, [540, 1100], [0, 1100]])
const FRONT = clip([[380, 0], ...HEAD_GAP, ...WING_GAP.toReversed(), [380, 500]])
const BODY = clip([...HEAD_GAP.slice(1), ...TAIL_GAP.slice(1), [540, 1100], [1240, 1100], [1240, 420]])
const WORDS = 'inset(0 0 0 15.4%)'

const BEAT = 170
const FLIGHT = BEAT * 26

/** 0 before a, 1 after b, eased between. */
const ease = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

/**
 * Out over the top of the lettering until it is past the last letter, a turn, back underneath facing the way it
 * flies, then a second turn just above its place before it settles. The head stays up all the way.
 */
function path() {
  const frames: Keyframe[] = []
  for (let i = 0; i <= 90; i++) {
    const u = i / 90
    const a = ease(0, 0.84, u) * Math.PI * 2
    const away = ease(0, 0.08, u) * (1 - ease(0.88, 1, u))
    const hover = ease(0.62, 0.82, u) * (1 - ease(0.9, 1, u))
    const x = 52 * (1 - Math.cos(a))
    const y = -30 * Math.sin(a) - 18 * hover + Math.sin(u * 42) * 4 * away
    // The turn is a half spin seen from the side: 1 faces right, -1 faces left
    const face = Math.cos(Math.PI * (ease(0.37, 0.47, u) - ease(0.82, 0.91, u)))
    const tilt = -14 * away
    frames.push({ transform: `translate(${x.toFixed(2)}%, ${y.toFixed(2)}%) scaleX(${face.toFixed(3)}) rotate(${tilt.toFixed(1)}deg)` })
  }
  return frames
}

/** Wings fold around the line of the body. */
const fold = (deg: number) => ({ transform: `perspective(160px) rotate3d(0.77, -0.64, 0, ${deg}deg)` })

/** Give it both a height and a width (6 times the height): Safari can't work out the width by itself. */
export function Logo({ className = '' }: { className?: string }) {
  const root = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = root.current!
    const link = el.closest('a') ?? el
    const [fly, back, front] = ['fly', 'back', 'front'].map((p) => el.querySelector<HTMLElement>(`[data-part=${p}]`)!)
    let flight: Animation | null = null
    const go = () => {
      if (flight?.playState === 'running' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      flight = fly.animate(path(), { duration: FLIGHT })
      for (const [wing, lag, deg] of [[front, 0, 68], [back, 28, 58]] as const) {
        wing.animate([fold(0), fold(deg), fold(0)], { duration: BEAT, delay: lag, iterations: FLIGHT / BEAT, easing: 'ease-in-out' })
        // Two slow beats as it settles
        wing.animate([fold(0), fold(deg * 0.55), fold(0)], { duration: 620, delay: FLIGHT + lag, iterations: 2, easing: 'ease-in-out' })
      }
    }
    link.addEventListener('click', go)
    return () => link.removeEventListener('click', go)
  }, [])

  const part = (name: string, clipPath: string) => (
    <Image
      src="/brand/logo-full.png"
      alt=""
      width={1344}
      height={224}
      loading="eager"
      data-part={name}
      className="absolute inset-0 h-full w-full max-w-none"
      style={{ clipPath, transformOrigin: '9.3% 67.4%' }}
    />
  )

  return (
    <span ref={root} className={`relative block aspect-[6/1] ${className}`}>
      <Image src="/brand/logo-full.png" alt={SITE.name} width={1344} height={224} priority className="logo-words h-full w-full max-w-none" style={{ clipPath: WORDS }} />
      {/* For clear glass over dark scenes: the same greens, with the dark letters made light */}
      <Image src="/brand/logo-light.png" alt="" width={1344} height={224} loading="eager" className="logo-words-light absolute inset-0 h-full w-full max-w-none opacity-0" style={{ clipPath: WORDS }} />
      <span aria-hidden data-part="fly" className="pointer-events-none absolute inset-0" style={{ transformOrigin: '7% 40%' }}>
        {part('back', BACK)}
        {part('front', FRONT)}
        {part('body', BODY)}
      </span>
    </span>
  )
}
