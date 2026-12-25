import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { clamp01, GrowingPalm, lerp, smooth, windUniforms } from './palm'
import { farm, garden, heroBag, motes, sky, sunShafts } from './sets'

/*
 * The homepage story, driven by one number: progress 0 → 1. Landscaping leads; the farm closes it.
 *   0.00–0.12  the finished garden in late sun
 *   0.12–0.40  dusk falls, the lamps come on, the palm keeps growing
 *   0.40–0.63  close to the planting at night
 *   0.63–0.74  the garden dissolves into morning on the farm, around the same palm
 *   0.74–1.00  the camera pulls back over the rows
 * There is a full picture on screen at every point: the change of place is a dissolve, never a fade to nothing.
 */
const DISSOLVE = [0.63, 0.74] as const
const FEET = { from: 7.5, to: 10 }

const COLOR_STOPS = ['top', 'horizon', 'glow', 'sun'] as const
type Stop = { p: number; top: string; horizon: string; glow: string; sun: string; sunI: number; env: number; fog: number; through: number; night: number }
const GARDEN: Stop[] = [
  { p: 0, top: '#7fb4c4', horizon: '#f3e6c4', glow: '#ffe3a6', sun: '#ffd49a', sunI: 4.2, env: 0.95, fog: 0.012, through: 1.0, night: 0 },
  { p: 0.12, top: '#76a5b4', horizon: '#f2d9ac', glow: '#ffd28a', sun: '#ffc27a', sunI: 3.6, env: 0.75, fog: 0.014, through: 0.95, night: 0.05 },
  { p: 0.24, top: '#3f6977', horizon: '#e2a878', glow: '#ffab62', sun: '#ff9a55', sunI: 1.6, env: 0.36, fog: 0.018, through: 0.6, night: 0.6 },
  { p: 0.37, top: '#12303a', horizon: '#7b7468', glow: '#d98a55', sun: '#8fb0c4', sunI: 0.4, env: 0.18, fog: 0.02, through: 0.12, night: 1 },
  { p: 0.75, top: '#0f2a33', horizon: '#5d6660', glow: '#b97a50', sun: '#8fb0c4', sunI: 0.35, env: 0.17, fog: 0.02, through: 0.1, night: 1 },
]
const FARM: Stop[] = [
  { p: 0.6, top: '#a3c8bf', horizon: '#dfe8cd', glow: '#fff1c4', sun: '#ffe9bf', sunI: 3.9, env: 0.75, fog: 0.05, through: 1.0, night: 0 },
  { p: 1, top: '#9cc4c0', horizon: '#d8e5cb', glow: '#fff0c0', sun: '#ffedca', sunI: 4.1, env: 0.8, fog: 0.03, through: 0.9, night: 0 },
]
const parse = (stops: Stop[]) => stops.map((s) => ({ ...s, c: COLOR_STOPS.map((k) => new THREE.Color().setStyle(s[k], k === 'sun' ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace)) }))
const parsed = { garden: parse(GARDEN), farm: parse(FARM) }

/** Camera stops: position, what it looks at, and how far to slide the picture right (wide) or down (phone) to leave room for words. */
type Shot = { p: number; pos: number[]; at: number[]; slide: number }
const WIDE: Shot[] = [
  { p: 0, pos: [2.1, 1.6, 7.0], at: [0.1, 1.42, 0], slide: 0.18 },
  { p: 0.36, pos: [-0.7, 1.35, 6.7], at: [0.15, 1.42, 0], slide: 0.18 },
  { p: 0.6, pos: [-1.5, 0.85, 4.7], at: [0.1, 0.98, 0], slide: 0.19 },
  { p: 0.74, pos: [-1.5, 1.0, 5.6], at: [0.1, 1.2, 0], slide: 0.18 },
  { p: 1, pos: [-3.1, 3.1, 10.4], at: [-0.2, 0.35, -4], slide: 0.07 },
]
const TALL: Shot[] = [
  { p: 0, pos: [2.6, 1.8, 11.9], at: [0.05, 1.45, 0], slide: 0.17 },
  { p: 0.36, pos: [-0.9, 1.4, 10.8], at: [0.1, 1.45, 0], slide: 0.17 },
  { p: 0.6, pos: [-1.6, 1.0, 7.9], at: [0.05, 1.1, 0], slide: 0.19 },
  { p: 0.74, pos: [-1.6, 1.2, 9.2], at: [0.1, 1.25, 0], slide: 0.18 },
  { p: 1, pos: [-3.1, 2.8, 11.8], at: [0.35, 0.35, -4], slide: 0.19 },
]

export type StoryScene = {
  setProgress: (p: number) => void
  setIntro: (v: number) => void
  setPointer: (x: number, y: number) => void
  setActive: (on: boolean) => void
  dispose: () => void
}

export async function createStoryScene(canvas: HTMLCanvasElement, { high, onReady }: { high: boolean; onReady: () => void }): Promise<StoryScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const maxDpr = Math.min(window.devicePixelRatio || 1, high ? 1.75 : 1.5)
  let dpr = maxDpr

  const scene = new THREE.Scene()
  const fog = new THREE.FogExp2(0xffffff, 0.08)
  scene.fog = fog
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 120)

  const manager = new THREE.LoadingManager()
  const tex = new THREE.TextureLoader(manager)
  const gltf = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder)
  const plant = (n: string) => gltf.loadAsync(`/3d/${n}.glb`).then((f) => f.scene)
  const [soil, soilNormal, hdr, fern, calathea, anthurium, pot] = await Promise.all([
    tex.loadAsync('/3d/soil.webp'),
    tex.loadAsync('/3d/soil-normal.webp'),
    new HDRLoader(manager).loadAsync('/3d/daylight.hdr'),
    plant('fern_02'),
    plant('calathea_orbifolia_01'),
    plant('anthurium_botany_01'),
    plant('planter_pot_clay'),
  ])
  soil.colorSpace = THREE.SRGBColorSpace
  const pmrem = new THREE.PMREMGenerator(renderer)
  hdr.mapping = THREE.EquirectangularReflectionMapping
  const env = pmrem.fromEquirectangular(hdr).texture
  scene.environment = env
  hdr.dispose()
  pmrem.dispose()

  const heavens = sky()
  const palm = new GrowingPalm(high ? 9 : 7, high)
  const bag = heroBag()
  const gardenSet = garden(high, soil, { fern, calathea, anthurium, pot })
  let farmSet: THREE.Group | null = null
  const shafts = sunShafts()
  const dust = motes(high)
  scene.add(heavens.mesh, palm, gardenSet.group, dust.points)

  // Light count never changes, so shaders compile once
  const sun = new THREE.DirectionalLight(0xffffff, 3)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(high ? 2048 : 1024)
  sun.shadow.radius = 2.5
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.015
  scene.add(sun, sun.target)
  const uplight = new THREE.SpotLight(0xffb469, 0, 9, 0.95, 0.75, 1.4)
  uplight.position.set(0.35, 0.12, 1.15)
  uplight.target.position.set(-0.05, 1.9, -1.4)
  uplight.castShadow = high
  if (high) uplight.shadow.mapSize.setScalar(1024)
  uplight.shadow.bias = -0.002
  scene.add(uplight, uplight.target)
  const pools = Array.from({ length: high ? 4 : 2 }, () => new THREE.PointLight(0xffa552, 0, 3.2, 1.7))
  pools.forEach((l, i) => l.position.copy(gardenSet.lamps[[1, 3, 2, 4][i]]).setY(0.42))
  scene.add(...pools)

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
  let intro = 0
  let active = true
  let disposed = false
  const pointer = new THREE.Vector2()
  const eased = new THREE.Vector2()
  const size = { w: 1, h: 1 }
  const camPos = new THREE.Vector3()
  const camAt = new THREE.Vector3()
  const a = new THREE.Vector3()
  const sunDir = new THREE.Vector3()

  const resize = () => {
    size.w = canvas.clientWidth || 1
    size.h = canvas.clientHeight || 1
    renderer.setPixelRatio(dpr)
    renderer.setSize(size.w, size.h, false)
    dust.mat.uniforms.uPx.value = dpr
    snapshot.dispose()
    snapshot = new THREE.FramebufferTexture(renderer.domElement.width, renderer.domElement.height)
    wipe.uniforms.uShot.value = snapshot
    wipe.uniforms.uAspect.value = size.w / size.h
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  function light(p: number, inGarden: boolean) {
    const parsedSet = inGarden ? parsed.garden : parsed.farm
    let i = 0
    while (i < parsedSet.length - 2 && p > parsedSet[i + 1].p) i++
    const s0 = parsedSet[i]
    const s1 = parsedSet[i + 1]
    const t = clamp01((p - s0.p) / (s1.p - s0.p))
    const num = (k: 'sunI' | 'env' | 'fog' | 'through' | 'night') => lerp(s0[k], s1[k], k === 'fog' ? t * t * (3 - 2 * t) : t)
    const u = heavens.mat.uniforms
    u.uTop.value.lerpColors(s0.c[0], s1.c[0], t)
    u.uHorizon.value.lerpColors(s0.c[1], s1.c[1], t)
    u.uGlow.value.lerpColors(s0.c[2], s1.c[2], t)
    // Fog is drawn in display colours; Color stores linear, so convert once
    fog.color.copy(u.uHorizon.value).convertSRGBToLinear()
    fog.density = num('fog')
    sun.color.lerpColors(s0.c[3], s1.c[3], t)
    sun.intensity = num('sunI')
    scene.environmentIntensity = num('env')
    if (inGarden) sunDir.set(-0.62, lerp(0.66, 0.3, smooth(0.05, 0.26, p)), 0.72)
    else sunDir.set(-0.55, 0.72, -0.62)
    sunDir.normalize()
    u.uSun.value.copy(inGarden ? a.set(-0.75, 0.1, -0.65) : sunDir)
    const night = num('night')
    windUniforms.uSunGlow.value.copy(sun.color).multiplyScalar(num('through'))
    return night
  }

  /** Draw one of the two places as it looks at progress p. */
  function view(p: number, inGarden: boolean) {
    const portrait = size.w / size.h < 0.85
    const night = light(p, inGarden)
    const grown = (lerp(FEET.from, FEET.to, smooth(0, 0.38, p)) - 1.5) / 8.5
    palm.grow(grown)
    palm.position.y = 0.02
    palm.scale.setScalar(lerp(0.5, 1, intro))
    gardenSet.group.visible = inGarden
    if (farmSet) farmSet.visible = !inGarden
    dust.mat.uniforms.uAmount.value = 1 - night * 0.7

    // Garden lights come on one after another
    const glow = night * night
    gardenSet.bulbs.emissiveIntensity = glow * 3.2
    gardenSet.halos.opacity = glow * 0.95
    gardenSet.windows.color.setRGB(lerp(0.05, 1.5, glow), lerp(0.075, 0.82, glow), lerp(0.085, 0.34, glow))
    uplight.intensity = inGarden ? glow * 34 : 0
    pools.forEach((l, i) => (l.intensity = inGarden ? smooth(i * 0.12, 0.6 + i * 0.12, glow) * 1.7 : 0))

    const shots = portrait ? TALL : WIDE
    let i = 0
    while (i < shots.length - 2 && p > shots[i + 1].p) i++
    const [s0, s1] = [shots[i], shots[i + 1]]
    const t = smooth(s0.p, s1.p, p)
    camPos.fromArray(s0.pos).lerp(a.fromArray(s1.pos), t)
    camAt.fromArray(s0.at).lerp(a.fromArray(s1.at), t)
    camPos.sub(camAt).multiplyScalar(lerp(1.14, 1, intro)).add(camAt)
    const slide = lerp(s0.slide, s1.slide, t)
    const near = camPos.distanceTo(camAt)
    camPos.x += eased.x * near * 0.035
    camPos.y += eased.y * near * 0.018
    camera.position.copy(camPos)
    camera.lookAt(camAt)
    camera.aspect = size.w / size.h
    camera.setViewOffset(size.w, size.h, portrait ? 0 : -slide * size.w, portrait ? -slide * size.h : 0, size.w, size.h)

    // Sun and its shadow follow the framing
    const out = inGarden ? 0 : smooth(DISSOLVE[0], 1, p)
    const span = lerp(4.6, 9, out)
    sun.target.position.set(0, 1 - out, -3 * out)
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 14)
    const cam = sun.shadow.camera
    if (Math.abs(cam.right - span) > 0.02) {
      cam.left = cam.bottom = -span
      cam.right = cam.top = span
      cam.near = 1
      cam.far = 30
      cam.updateProjectionMatrix()
    }
    camera.updateMatrixWorld()
    windUniforms.uSunView.value.copy(sunDir).transformDirection(camera.matrixWorldInverse)
    renderer.render(scene, camera)
  }

  function frame(time: number) {
    windUniforms.uTime.value = time
    eased.lerp(pointer, 0.05)
    const t = farmSet ? clamp01((progress - DISSOLVE[0]) / (DISSOLVE[1] - DISSOLVE[0])) : 0
    if (t < 1) view(progress, true)
    if (t === 0) return
    if (t < 1) renderer.copyFramebufferToTexture(snapshot)
    view(progress, false)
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
    await new Promise((r) => setTimeout(r, 2800))
    if (disposed) return
    const set = farm(high, soil, soilNormal)
    set.add(shafts.group, bag)
    // Its ground sits a bag's height lower, so the palm stays exactly where it stood in the garden
    bag.scale.set(0.27, 0.27 * 1.72, 0.27)
    set.position.y = -0.4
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
      farmSet = set
      view(0.9, false)
      others.forEach((o) => (o.visible = true))
      farmSet = null
      set.visible = false
      frame(clock.t)
    }
    renderer.copyFramebufferToTexture(snapshot)
    farmSet = set
  }
  later().catch((err) => console.warn('Farm scene could not load', err))

  return {
    setProgress: (v) => (progress = clamp01(v)),
    setIntro: (v) => (intro = v),
    setPointer: (x, y) => pointer.set(x, y),
    setActive,
    dispose() {
      disposed = true
      renderer.setAnimationLoop(null)
      ro.disconnect()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        for (const mat of [m.material].flat()) mat?.dispose?.()
      })
      snapshot.dispose()
      wipe.dispose()
      env.dispose()
      soil.dispose()
      soilNormal.dispose()
      renderer.dispose()
    },
  }
}
