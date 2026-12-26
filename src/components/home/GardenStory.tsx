'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CARE_SERVICES, PRICE_TIERS, SERVICES, SITE } from '@/lib/constants'
import type { StoryScene } from './scene'

/** Our tallest Areca Palms, in feet. */
const FULL_HEIGHT = 10

/** One picture of each chapter, for visitors who turn motion off. The first is also what everyone sees while the 3D loads. */
function Still({ name, alt }: { name: string; alt: string }) {
  return (
    <picture>
      <source media="(max-aspect-ratio: 85/100)" srcSet={`/3d/still-${name}-tall.webp`} />
      { }
      <img src={`/3d/still-${name}.webp`} alt={alt} loading="lazy" width={1920} height={1080} className="story-still" />
    </picture>
  )
}

/**
 * The opening of the homepage, landscaping first: a finished garden in late sun, then at dusk, then close up at
 * night, and last the farm its plants come from. Text is ordinary HTML over the live 3D scene in ./scene.
 */
export function GardenStory() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ruler = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current!
    const cv = canvas.current!
    const html = document.documentElement
    const header = document.querySelector<HTMLElement>('.nav-glass')
    const still = () => {
      el.classList.add('is-still')
      html.dataset.story = 'past'
    }
    // Also for visitors who asked their browser to save data
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (saving || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      still()
      return () => void delete html.dataset.story
    }

    gsap.registerPlugin(ScrollTrigger)
    let scene: StoryScene | null = null
    let gone = false
    let onScreen = true
    const state = { p: 0, intro: 0 }
    const tone = () => {
      // The header turns solid as soon as the story starts to scroll away, so its words pass behind the logo, not under it
      const past = el.firstElementChild!.getBoundingClientRect().top < -2
      html.dataset.story = past ? 'past' : state.p > 0.1 ? 'dusk' : 'day'
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.7, onUpdate: tone },
        onUpdate: () => {
          scene?.setProgress(state.p)
          // The glint on the glass header moves across with the light
          header?.style.setProperty('--glint', state.p.toFixed(3))
          tone()
        },
      })
      tl.to(state, { p: 1, duration: 1 }, 0)
      const show = (sel: string, from: number, to: number | null) => {
        tl.fromTo(sel, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.035, ease: 'power2.out', immediateRender: true }, from)
        if (to) tl.to(sel, { autoAlpha: 0, y: -10, duration: 0.03, ease: 'power1.in' }, to)
      }
      tl.to('[data-panel=hero]', { autoAlpha: 0, y: -10, duration: 0.035, ease: 'power1.in' }, 0.07)
      show('[data-panel=services]', 0.11, 0.35)
      show('[data-panel=care]', 0.38, 0.635)
      show('[data-panel=farm]', 0.675, null)
      tl.fromTo('.story-ruler', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, 0.715)
      ScrollTrigger.create({ trigger: el, start: 'bottom bottom+=80', end: 'bottom top', onUpdate: tone, onToggle: tone, onRefresh: tone })
    }, el)

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      scene?.setActive(onScreen && !document.hidden)
    })
    io.observe(el)
    const vis = () => scene?.setActive(onScreen && !document.hidden)
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') scene?.setPointer((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    }
    document.addEventListener('visibilitychange', vis)
    window.addEventListener('pointermove', move, { passive: true })

    const coarse = window.matchMedia('(pointer: coarse)').matches
    const high = !coarse && innerWidth >= 900 && (navigator.hardwareConcurrency ?? 8) > 4
    import('./scene')
      .then(async (m) => {
        if (gone) return
        const s = await m.createStoryScene(cv, {
          high,
          onGrow: ({ x, top, bottom, palm, size }) => {
            const r = ruler.current
            if (!r) return
            r.dataset.on = ''
            r.style.transform = `translate(${x}px, ${top}px)`
            r.style.height = `${bottom - top}px`
            const mark = r.lastElementChild as HTMLElement
            mark.style.transform = `translateY(${(bottom - top) * (1 - size)}px)`
            mark.style.setProperty('--reach', `${x - palm}px`)
            const label = `${Math.round(size * FULL_HEIGHT)} ft`
            const tag = mark.firstElementChild!
            if (tag.textContent !== label) tag.textContent = label
          },
          onReady: () => {
            if (gone) return
            cv.classList.add('is-ready')
            gsap.to(state, { intro: 1, duration: 2.6, ease: 'power3.out', onUpdate: () => scene?.setIntro(state.intro) })
          },
        })
        if (gone) return s.dispose()
        scene = s
        s.setProgress(state.p)
        s.setIntro(state.intro)
        s.setActive(onScreen && !document.hidden)
      })
      .catch((err) => {
        if (gone) return
        console.warn('3D scene unavailable, showing pictures instead', err)
        ctx.revert()
        still()
      })

    return () => {
      gone = true
      gsap.killTweensOf(state)
      io.disconnect()
      document.removeEventListener('visibilitychange', vis)
      window.removeEventListener('pointermove', move)
      ctx.revert()
      scene?.dispose()
      delete html.dataset.story
    }
  }, [])

  return (
    <section ref={root} className="story" aria-label="From our farm to your garden">
      <div className="story-stage">
        <picture>
          <source media="(max-aspect-ratio: 85/100)" srcSet="/3d/still-hero-tall.webp" />
          { }
          <img src="/3d/still-hero.webp" alt="" fetchPriority="high" width={1920} height={1080} className="story-poster" />
        </picture>
        <canvas ref={canvas} aria-hidden className="story-canvas" />

        {/* A height scale beside the farm's palm; the marker climbs with its top leaf as it grows */}
        <div ref={ruler} aria-hidden className="story-ruler">
          {Array.from({ length: FULL_HEIGHT + 1 }, (_, ft) => (
            <i key={ft} style={{ bottom: `${(ft / FULL_HEIGHT) * 100}%` }}>
              {ft && ft % 2 === 0 ? ft : null}
            </i>
          ))}
          <b>
            <span>3 ft</span>
          </b>
        </div>

        <div data-panel="hero" className="story-panel">
          <Still name="hero" alt="A finished garden in late sun: an Areca Palm bed edged with white pebbles, a lawn and stepping stones" />
          <div className="story-copy">
            <h1 className="display text-[clamp(3rem,6.9vw,7rem)]">We build gardens that keep growing.</h1>
            <p className="mt-5 max-w-[34rem] text-pretty text-lg leading-snug text-forest-deep/85 md:mt-7 md:text-[1.35rem]">
              Landscaping for homes, hotels and offices in Bengaluru, designed, planted and looked after by our own team since {SITE.established}.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 md:mt-9">
              <a href="#estimate" className="btn btn-solid">
                Price my garden
              </a>
              <Link href="/projects" className="btn btn-line">
                See our gardens
              </Link>
            </div>
          </div>
        </div>

        <div data-panel="services" className="story-panel story-later story-night">
          <Still name="services" alt="The same garden after dark, lit by low lamps" />
          <div className="story-copy">
            <h2 className="display text-[clamp(2.5rem,5.2vw,5.25rem)]">Homes, offices, hotels, even one balcony.</h2>
            <ul className="mt-6 max-w-md md:mt-9">
              {SERVICES.map((s) => (
                <li key={s.id} className="story-service">
                  <span>{s.title}</span>
                  <span>from ₹{s.rate.min} / sq ft</span>
                </li>
              ))}
            </ul>
            <Link href="/landscaping" className="btn btn-light mt-6 md:mt-8">
              See landscaping
            </Link>
          </div>
        </div>

        <div data-panel="care" className="story-panel story-later story-night">
          <Still name="care" alt="Ferns, red cordylines and white pebbles beside a garden lamp at night" />
          <div className="story-copy">
            <h2 className="display text-[clamp(2.5rem,5.2vw,5.25rem)]">Then we look after it.</h2>
            <ul className="mt-6 max-w-md md:mt-9">
              {CARE_SERVICES.slice(0, 5).map((s) => (
                <li key={s.id} className="story-service">
                  <span>{s.title}</span>
                </li>
              ))}
            </ul>
            <Link href="/landscaping#care" className="btn btn-light mt-6 md:mt-8">
              See garden care
            </Link>
          </div>
        </div>

        <div data-panel="farm" className="story-panel story-later story-night">
          <Still name="farm" alt="Rows of Areca Palms in grow bags under tall areca nut trees" />
          <div className="story-copy">
            <h2 className="display max-w-[11ch] text-[clamp(2.5rem,5.2vw,5.25rem)]">We grow the plants too.</h2>
            <p className="mt-4 max-w-[30rem] text-pretty text-lg leading-snug text-[#f3f6e9]/90 md:mt-6 md:text-xl">
              Our farm in Kaggalipura supplies our gardens, and sells plants in bulk.
            </p>
            <ul className="mt-5 hidden max-w-2xl gap-x-8 min-[900px]:flex">
              {PRICE_TIERS.map((t) => (
                <li key={t.name}>
                  <span className="block text-2xl font-semibold">{t.qty}</span>
                  <span className="block max-w-[10.5rem] text-[15px] leading-snug text-[#f3f6e9]/80">{t.text}</span>
                </li>
              ))}
            </ul>
            <Link href="/plants#pricing" className="btn btn-light mt-5 md:mt-8">
              Bulk plant prices
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
