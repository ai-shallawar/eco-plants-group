import * as THREE from 'three'
import { farm } from './farm'
import { garden } from './garden'
import { clamp01, lerp, shared, smooth } from './live'
import { perch } from './perch'

/*
 * The homepage story, driven by one number: progress 0 → 1. Landscaping leads; the farm closes it.
 *   0.00–0.12  the finished garden in late sun
 *   0.12–0.40  dusk falls, the lamps come on
 *   0.40–0.63  close to the planting at night
 *   0.63–0.74  the camera draws back and the garden dissolves into morning on the farm, among young palms
 *   0.70–0.97  one young palm grows to full size as you scroll, while the camera barely moves
 * There is a full picture on screen at every point: the change of place is a dissolve, never a fade to nothing.
 */
const DISSOLVE = [0.63, 0.74] as const
/** Places on the garden's plants for the butterfly to sit while the opening words are up: two palm fronds and a cordyline. */
const PERCHES = [[-0.95, 1.95, 0.35], [0.95, 2.0, 0.3], [-1.0, 0.85, 0.7]]
const OPENING = 0.085
/** Camera stops: position, what it looks at, and how far to slide the picture right (wide) or down (phone) to leave room for words. */
type Shot = { p: number; pos: number[]; at: number[]; slide: number }
const WIDE: Shot[] = [
  { p: 0, pos: [1.7, 1.5, 7.2], at: [0.05, 1.42, 0], slide: 0.17 },
  { p: 0.36, pos: [-0.9, 1.25, 6.5], at: [0.1, 1.42, 0], slide: 0.17 },
  { p: 0.6, pos: [-1.5, 0.8, 4.7], at: [0.1, 1.0, 0], slide: 0.18 },
  { p: 0.71, pos: [-1.6, 1.5, 8.3], at: [0.1, 1.6, -0.6], slide: 0.17 },
  { p: 1, pos: [-1.1, 1.35, 8.0], at: [0.1, 1.72, -0.6], slide: 0.17 },
]
const TALL: Shot[] = [
  { p: 0, pos: [1.8, 1.75, 11.5], at: [0.05, 1.5, 0], slide: 0.17 },
  { p: 0.36, pos: [-0.8, 1.4, 10.6], at: [0.1, 1.5, 0], slide: 0.17 },
  { p: 0.6, pos: [-1.4, 1.0, 7.9], at: [0.05, 1.1, 0], slide: 0.19 },
  { p: 0.71, pos: [-1.3, 1.5, 10.3], at: [0.1, 0.95, -0.6], slide: 0.15 },
  { p: 1, pos: [-0.9, 1.45, 10.1], at: [0.1, 1.1, -0.6], slide: 0.17 },
]

/** Where the height scale belongs on screen, in pixels, and how big the palm is now (0 to 1). */
export type Ruler = { x: number; top: number; bottom: number; palm: number; size: number }

export type StoryScene = {
  setProgress: (p: number) => void
  setIntro: (v: number) => void
  setPointer: (x: number, y: number) => void
  setActive: (on: boolean) => void
  dispose: () => void
}

export async function createStoryScene(canvas: HTMLCanvasElement, { high, onReady, onGrow }: { high: boolean; onReady: () => void; onGrow: (r: Ruler) => void }): Promise<StoryScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.AgXToneMapping
  // Drawn at the screen's own resolution, so leaf edges are as crisp as the text beside them
  const maxDpr = Math.min(window.devicePixelRatio || 1, high ? 2 : 1.75)
  let dpr = maxDpr

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80)
  const loader = new THREE.TextureLoader()
  const textures: THREE.Texture[] = []
  const load = async (name: string, color = true) => {
    const t = await loader.loadAsync(`/3d/${name}`)
    if (color) {
      t.colorSpace = THREE.SRGBColorSpace
      t.wrapS = t.wrapT = THREE.RepeatWrapping
    }
    t.anisotropy = high ? 8 : 4
    textures.push(t)
    return t
  }
  const gardenSet = await garden(load, high)
  let farmSet: Awaited<ReturnType<typeof farm>> | null = null
  scene.add(gardenSet)

  // For the dissolve: a snapshot of the garden, wiped away over the farm in a soft, uneven sweep
  let snapshot = new THREE.FramebufferTexture(1, 1)
  const wipe = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uShot: { value: snapshot }, uT: { value: 0 }, uAspect: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D uShot; uniform float uT; uniform float uAspect;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec2 q = vec2(vUv.x * uAspect, vUv.y); float m = (1.0 - vUv.x) * 0.55 + n(q * 3.0) * 0.3 + n(q * 8.0) * 0.15;
float e = uT * 1.5; float a = smoothstep(e - 0.5, e, m); gl_FragColor = vec4(texture2D(uShot, vUv).rgb, a); }`,
  })
  const wipeScene = new THREE.Scene()
  const wipeQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), wipe)
  wipeQuad.frustumCulled = false
  wipeScene.add(wipeQuad)

  let progress = 0
  let grown = 1
  let intro = 0
  let active = true
  let disposed = false
  const pointer = new THREE.Vector2()
  const eased = new THREE.Vector2()
  const size = { w: 1, h: 1 }
  const camPos = new THREE.Vector3()
  const camAt = new THREE.Vector3()
  const a = new THREE.Vector3()

  const resize = () => {
    size.w = canvas.clientWidth || 1
    size.h = canvas.clientHeight || 1
    renderer.setPixelRatio(dpr)
    renderer.setSize(size.w, size.h, false)
    snapshot.dispose()
    snapshot = new THREE.FramebufferTexture(renderer.domElement.width, renderer.domElement.height)
    wipe.uniforms.uShot.value = snapshot
    wipe.uniforms.uAspect.value = size.w / size.h
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  /** Draw one of the two places as it looks at progress p. */
  function view(p: number, inGarden: boolean) {
    const portrait = size.w / size.h < 0.85
    gardenSet.visible = inGarden
    if (farmSet) {
      farmSet.group.visible = !inGarden
      grown = farmSet.setGrowth(smooth(0.72, 0.97, p))
    }
    if (inGarden) {
      const gold = smooth(0.03, 0.2, p)
      const night = smooth(0.2, 0.36, p)
      shared.uMix.value.set(1 - gold, gold * (1 - night), night)
    } else shared.uMix.value.set(1, 0, 0)

    const shots = portrait ? TALL : WIDE
    let i = 0
    while (i < shots.length - 2 && p > shots[i + 1].p) i++
    const [s0, s1] = [shots[i], shots[i + 1]]
    const t = smooth(s0.p, s1.p, p)
    camPos.fromArray(s0.pos).lerp(a.fromArray(s1.pos), t)
    camAt.fromArray(s0.at).lerp(a.fromArray(s1.at), t)
    camPos.sub(camAt).multiplyScalar(lerp(1.12, 1, intro)).add(camAt)
    const slide = lerp(s0.slide, s1.slide, t)
    const near = camPos.distanceTo(camAt)
    // The view leans with the pointer, so near leaves slide over far ones
    camPos.x += eased.x * near * 0.06
    camPos.y += eased.y * near * 0.022
    camera.position.copy(camPos)
    camera.lookAt(camAt)
    camera.aspect = size.w / size.h
    camera.setViewOffset(size.w, size.h, portrait ? 0 : -slide * size.w, portrait ? -slide * size.h : 0, size.w, size.h)
    renderer.render(scene, camera)
  }

  /** A place in the scene, in pixels on the canvas. */
  const px = (x: number, y: number, z: number) => {
    a.set(x, y, z).project(camera)
    return { x: ((a.x + 1) / 2) * size.w, y: ((1 - a.y) / 2) * size.h }
  }

  /** Works out where the height scale stands: beside the palm, from the soil to its full height. */
  function rule() {
    const { ground, tip } = farmSet!
    const wide = size.w / size.h >= 0.85
    const foot = px(wide ? 1.9 : 1.05, ground, 0)
    const top = px(0, tip, 0)
    onGrow({ x: Math.min(foot.x, size.w - (wide ? 72 : 50)), bottom: foot.y, top: top.y, palm: top.x, size: grown })
  }

  function frame(time: number) {
    shared.uTime.value = time
    eased.lerp(pointer, 0.05)
    const t = farmSet ? clamp01((progress - DISSOLVE[0]) / (DISSOLVE[1] - DISSOLVE[0])) : 0
    if (t < 1) view(progress, true)
    perch.spots = progress < OPENING ? PERCHES.map(([x, y, z]) => px(x, y, z)) : []
    if (t === 0) return
    if (t < 1) renderer.copyFramebufferToTexture(snapshot)
    view(progress, false)
    rule()
    if (t === 1) return
    wipe.uniforms.uT.value = t
    renderer.autoClear = false
    renderer.render(wipeScene, camera)
    renderer.autoClear = true
  }

  // Drop resolution if a device can't keep up
  let slow = 0
  let prev = 0
  const clock = { t: 0 }
  const tick = (now: number) => {
    const dt = Math.min(0.1, (now - prev) / 1000)
    prev = now
    clock.t += dt
    if (dt > 0.026 && dt < 0.1) slow++
    else slow = Math.max(0, slow - 0.5)
    if (slow > 40 && dpr > 0.8) {
      dpr = Math.max(0.8, dpr * 0.82)
      slow = 0
      resize()
    }
    frame(clock.t)
  }
  const setActive = (on: boolean) => {
    if (disposed) return
    active = on
    prev = performance.now()
    renderer.setAnimationLoop(on ? tick : null)
  }

  frame(0)
  await renderer.compileAsync(scene, camera)
  if (disposed) throw new Error('disposed')
  setActive(active)
  onReady()

  // The farm comes later in the story, so it is built once the opening has settled
  const later = async () => {
    await new Promise((r) => setTimeout(r, 1200))
    // Phones fetch the farm only once the visitor starts to scroll, which saves their data
    while (!high && progress < 0.01 && !disposed) await new Promise((r) => setTimeout(r, 150))
    if (disposed) return
    const plants = await farm(load, high)
    const set = plants.group
    if (disposed) return
    set.visible = false
    await renderer.compileAsync(set, camera, scene)
    if (disposed) return
    scene.add(set)
    // Draw each part once ahead of time, a piece per frame, so nothing stalls when the farm appears.
    // Each warm-up draw is painted over by the real view before the browser shows it.
    for (const part of [...set.children]) {
      await new Promise((r) => requestAnimationFrame(r))
      if (disposed) return
      const others = set.children.filter((o) => o !== part)
      others.forEach((o) => (o.visible = false))
      farmSet = plants
      view(0.9, false)
      others.forEach((o) => (o.visible = true))
      farmSet = null
      set.visible = false
      frame(clock.t)
    }
    renderer.copyFramebufferToTexture(snapshot)
    farmSet = plants
  }
  later().catch((err) => console.warn('Farm scene could not load', err))

  return {
    setProgress: (v) => (progress = clamp01(v)),
    setIntro: (v) => (intro = v),
    setPointer: (x, y) => pointer.set(x, y),
    setActive,
    dispose() {
      disposed = true
      perch.spots = []
      renderer.setAnimationLoop(null)
      ro.disconnect()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        for (const mat of [m.material].flat()) mat?.dispose?.()
      })
      textures.forEach((t) => t.dispose())
      snapshot.dispose()
      wipe.dispose()
      renderer.dispose()
    },
  }
}
