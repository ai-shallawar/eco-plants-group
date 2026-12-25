import * as THREE from 'three'
import { butterfly } from './butterfly'
import { perch } from './perch'

const { lerp } = THREE.MathUtils

/*
 * The butterfly that travels down every public page with the visitor. It is drawn on its own small canvas, which is
 * moved around the window, so it costs very little and can fly over any section.
 *
 * On the homepage it starts on the garden's plants. From there on it lands beside whichever heading is being read, in a spot that is measured to be free of text. On long
 * stretches between headings it finds any clear spot on screen, so it is always there, and
 * now and then it takes a short flight to another clear spot and back.
 */

type Box = { l: number; t: number; r: number; b: number }
/** A resting place, measured from the element's top left corner so it moves with the page. */
type Spot = { el: HTMLElement; dx: number; dy: number; size: number }

const WINGSPAN = 0.86 // share of the canvas width to keep clear for the open wings
const hits = (a: Box, b: Box) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t

/** Boxes of the actual lines of text inside an element. */
function textLines(root: Element) {
  const out: Box[] = []
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  while (walk.nextNode()) {
    if (!walk.currentNode.textContent?.trim() || !walk.currentNode.parentElement?.checkVisibility({ visibilityProperty: true })) continue
    range.selectNodeContents(walk.currentNode)
    for (const r of range.getClientRects()) out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom })
  }
  return out
}

function besideHeading(el: HTMLElement, full: number): Spot | null {
  const lines = textLines(el)
  const avoid = textLines(el.closest('.story-panel') ?? el.closest('section') ?? el)
  if (!lines.length) return null
  const lh = parseFloat(getComputedStyle(el).fontSize)
  const home = el.getBoundingClientRect()
  let best: (Spot & { score: number }) | null = null
  for (const scale of [1, 0.85, 0.7, 0.58, 0.48, 0.4]) {
    const size = full * scale
    const half = (size * WINGSPAN) / 2
    lines.forEach((line, i) => {
      // The glyphs sit inside a taller line box; what matters is staying off the letters themselves
      const mid = (line.t + line.b) / 2
      for (const lift of [0, -0.35, -0.7, 0.3]) {
        const x = line.r + half + lh * 0.12
        const y = mid + lift * lh
        const box = { l: x - half, r: x + half, t: y - half * 0.95, b: y + half * 0.95 }
        if (box.r > innerWidth - 4) continue
        if (avoid.some((a) => { const cut = (a.b - a.t) * 0.14; return hits(box, { ...a, t: a.t + cut, b: a.b - cut }) })) continue
        const score = scale * 10 + i * 0.4 - Math.abs(lift)
        if (!best || score > best.score) best = { el, dx: x - home.left, dy: y - home.top, size, score }
      }
    })
    if (best) break
  }
  return best
}

/** Boxes of everything on screen that must stay readable or clickable. */
function busy() {
  const main = document.querySelector('main')!
  const out = textLines(main)
  for (const c of main.querySelectorAll('a, button, input, select, textarea, label')) {
    if (!c.checkVisibility({ visibilityProperty: true })) continue
    const q = c.getBoundingClientRect()
    if (q.height > 140) continue // a whole photo or card that opens; its words are already covered above
    out.push({ l: q.left, t: q.top, r: q.right, b: q.bottom })
  }
  return out.filter((b) => b.b > 0 && b.t < innerHeight)
}
const around = (x: number, y: number, size: number): Box => {
  const half = (size * WINGSPAN) / 2
  return { l: x - half, r: x + half, t: y - half, b: y + half }
}

/** A clear spot on screen: the one easiest to reach from (x, y), or any of them when roaming. */
function clearSpot(x: number, y: number, full: number, roam = false): Spot | null {
  const main = document.querySelector('main')!
  const home = main.getBoundingClientRect()
  const avoid = busy()
  let best: Spot | null = null
  let near = Infinity
  for (const scale of [0.85, 0.6, 0.42]) {
    const size = full * scale
    for (let u = 0.05; u < 0.96; u += 0.05)
      for (let v = 0.24; v < 0.78; v += 0.06) {
        const box = around(u * innerWidth, v * innerHeight, size)
        if (box.l < 4 || box.r > innerWidth - 4 || avoid.some((a) => hits(box, a))) continue
        // Free flights only go where the way there is clear of text too
        if (roam) {
          const way = [0.2, 0.4, 0.6, 0.8].map((k) => around(lerp(x, u * innerWidth, k), lerp(y, v * innerHeight, k), size))
          if (way.some((w) => avoid.some((a) => hits(w, a)))) continue
        }
        // A spot low on the screen lasts longer when scrolling down
        const d = Math.abs(u * innerWidth - x) + Math.abs(v * innerHeight - y) * 0.4 - v * 260
        const cost = roam ? Math.random() : d
        if (cost < near) [near, best] = [cost, { el: main, dx: u * innerWidth - home.left, dy: v * innerHeight - home.top, size }]
      }
    if (best) return best
  }
  if (best || roam) return best
  // Nowhere is clear: keep small, by the right hand edge
  const size = full * 0.42
  return { el: main, dx: innerWidth - size * 0.5 - home.left, dy: innerHeight * 0.4 - home.top, size }
}

export function startGuide(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 20)
  camera.position.z = 1.5 / Math.tan((12 * Math.PI) / 180)
  const key = new THREE.DirectionalLight(0xfff1d6, 3)
  key.position.set(-2, 3, 4)
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fc77a, 1.7), key)

  const { group, flap } = butterfly()
  group.rotation.set(-Math.PI / 2, 0, Math.PI) // back towards the viewer, head up
  const turn = new THREE.Group()
  const lean = new THREE.Group()
  turn.add(group)
  lean.add(turn)
  scene.add(lean)

  let full = 0
  let spots = new WeakMap<HTMLElement, Spot | null>()
  const resize = () => {
    full = innerWidth < 900 ? 84 : 138
    canvas.style.width = canvas.style.height = `${full}px`
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
    renderer.setSize(full, full, false)
    spots = new WeakMap()
  }
  resize()
  addEventListener('resize', resize)
  document.fonts?.ready.then(() => spots = new WeakMap())

  let headings: HTMLElement[] = []
  const seen = (el: HTMLElement) => {
    const panel = el.closest<HTMLElement>('.story-panel')
    if (!panel) return 1
    const st = getComputedStyle(panel)
    return st.visibility === 'hidden' ? 0 : parseFloat(st.opacity)
  }

  /** During the homepage's opening: a leaf to sit on, clear of the words. Null while the plants are still loading. */
  function onPlant(stage: HTMLElement): Spot | null {
    const home = stage.getBoundingClientRect()
    const size = full * 0.9
    const avoid = busy()
    const n = perch.spots.length
    for (let i = 0; i < n; i++) {
      const p = perch.spots[(leaf + i) % n]
      if (p.x > size / 2 && p.x < innerWidth - size / 2 && !avoid.some((a) => hits(around(home.left + p.x, home.top + p.y, size), a))) return { el: stage, dx: p.x, dy: p.y, size }
    }
    return null
  }

  /** The heading being read, or failing that a clear spot. */
  function choose(): Spot | null {
    const stage = document.querySelector<HTMLElement>('.story:not(.is-still) .story-stage')
    if (stage && document.documentElement.dataset.story === 'day' && (perch.spots.length || !spot)) return onPlant(stage)
    const inView = (el: HTMLElement) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.bottom > 110 && r.top < innerHeight * 0.86
    }
    let pick: HTMLElement | null = null
    let top = 0
    for (const h of headings) {
      if (!inView(h)) continue
      const r = h.getBoundingClientRect()
      const inStory = !!h.closest('.story-panel')
      const score = seen(h) * (inStory ? 1 : 2 - Math.abs((r.top + r.bottom) / 2 - innerHeight * 0.4) / innerHeight)
      if (score > top && score > 0.12) [pick, top] = [h, score]
    }
    if (pick) {
      if (!spots.has(pick)) spots.set(pick, besideHeading(pick, full))
      const s = spots.get(pick)
      // Wait for the spot itself to be on screen, not just the top of a tall heading
      if (s && pick.getBoundingClientRect().top + s.dy < innerHeight * 0.88) return s
    }
    // Between chapters of the opening it simply waits for the next heading
    const story = document.querySelector('.story')
    if (story && story.getBoundingClientRect().bottom > innerHeight * 0.9) return null
    // Stay on the spot already found while it is still on screen and clear
    if (spot?.el.tagName === 'MAIN') {
      const r = spot.el.getBoundingClientRect()
      const [x, y] = [r.left + spot.dx, r.top + spot.dy]
      if (y > innerHeight * 0.16 && y < innerHeight * 0.85 && (count % 20 || !busy().some((a) => hits(around(x, y, spot!.size), a)))) return spot
    }
    return clearSpot(Math.min(pos.x, innerWidth), Math.max(0, Math.min(pos.y, innerHeight)), full)
  }

  const pos = { x: innerWidth + full, y: innerHeight * 0.35 }
  const vel = { x: 0, y: 0 }
  let spot: Spot | null = null
  let size = full
  let angle = -0.6
  let effort = 1
  let beat = 0
  let count = 0
  let last = performance.now()
  let raf = 0
  // Short flights to elsewhere on screen while the page is still
  let trip: Spot | null = null
  let tripEnd = 0
  let nextTrip = last / 1000 + 7
  let lastScroll = scrollY
  let leaf = 0 // which of the plants' leaves it sits on

  const step = (now: number) => {
    raf = requestAnimationFrame(step)
    const dt = Math.min(0.033, (now - last) / 1000)
    last = now
    const t = now / 1000
    // Pages change underneath it, so look for the headings afresh every so often
    if (count % 30 === 0) headings = [...document.querySelectorAll<HTMLElement>('main :is(h1, h2)')]
    if (spot && !spot.el.isConnected) spot = null
    if (t > nextTrip) {
      if (perch.spots.length) leaf++ // in the garden it only moves from leaf to leaf
      else trip = clearSpot(pos.x, pos.y, full, true)
      tripEnd = t + 2.6
      nextTrip = t + 8 + Math.random() * 5
    }
    if (trip && (t > tripEnd || Math.abs(scrollY - lastScroll) > 2)) trip = null
    lastScroll = scrollY
    if (count++ % 5 === 0) spot = trip ?? choose() ?? spot

    let [tx, ty, want] = [pos.x, pos.y, size]
    if (spot) {
      const r = spot.el.getBoundingClientRect()
      tx = r.left + spot.dx
      ty = r.top + spot.dy
      want = spot.size
    }
    const dx = tx - pos.x
    const dy = ty - pos.y
    const far = Math.min(1, Math.hypot(dx, dy) / 260)
    // Never a straight line: it weaves on the way, and only drifts a little once it has arrived
    const weave = Math.sin(t * 5.2) * far * 900
    const len = Math.hypot(dx, dy) || 1
    vel.x += (dx * 17 - vel.x * 6.6 + (-dy / len) * weave) * dt
    vel.y += (dy * 17 - vel.y * 6.6 + (dx / len) * weave) * dt
    pos.x += vel.x * dt
    pos.y += vel.y * dt
    size += (want - size) * Math.min(1, dt * 4)

    const speed = Math.hypot(vel.x, vel.y)
    const flying = Math.min(1, speed / 220)
    effort += (Math.max(flying, 0.12) - effort) * Math.min(1, dt * (flying > effort ? 9 : 2.2))
    beat += dt * (2.2 + effort * 15)
    // Fast, full beats in the air; slow opening and closing when it has settled
    const wing = (at: number) => 0.5 + Math.sin(at) * (0.38 + effort * 0.42)
    flap(wing(beat), wing(beat - 0.4) * 0.92)

    // It flies in every direction, but the head never drops below sideways: going down it keeps its nose up.
    // At rest it looks to the upper right. 0 is straight up; negative turns clockwise.
    const nose = Math.atan2(-vel.x, Math.max(-vel.y, 70 + Math.abs(vel.x) * 0.3))
    const goal = lerp(-0.6, nose, flying) + Math.sin(t * 0.7) * 0.05
    angle += (goal - angle) * Math.min(1, dt * 5)
    turn.rotation.z = angle
    lean.rotation.set(-0.5, THREE.MathUtils.clamp(vel.x / 900, -0.5, 0.5) + Math.sin(t * 0.9) * 0.1, 0)
    lean.scale.setScalar(size / full)

    const bob = Math.sin(beat - 1.4) * -3 * effort + Math.sin(t * 1.6) * 1.5
    canvas.style.transform = `translate3d(${(pos.x - full / 2).toFixed(1)}px, ${(pos.y - full / 2 + bob).toFixed(1)}px, 0)`
    if (pos.y > -full && pos.y < innerHeight + full) renderer.render(scene, camera)
  }
  const wake = () => {
    cancelAnimationFrame(raf)
    last = performance.now()
    if (!document.hidden) raf = requestAnimationFrame(step)
  }
  wake()
  document.addEventListener('visibilitychange', wake)

  return () => {
    cancelAnimationFrame(raf)
    removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', wake)
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      for (const mat of [m.material].flat()) {
        ;(mat as THREE.MeshStandardMaterial | undefined)?.map?.dispose()
        mat?.dispose?.()
      }
    })
    renderer.dispose()
  }
}
