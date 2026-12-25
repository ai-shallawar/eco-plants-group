import * as THREE from 'three'

/*
 * A procedural Areca Palm (Dypsis lutescens) that can be drawn at any age.
 * Poly Haven has no palm, so fronds are built here and bent, opened and moved by wind in the vertex shader.
 */

export const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Shared by everything that sways or glows with the sun. */
export const windUniforms = {
  uTime: { value: 0 },
  uWind: { value: 1 },
  uSunView: { value: new THREE.Vector3(0, 0, -1) },
  uSunGlow: { value: new THREE.Color(1, 1, 1) },
}

/**
 * One frond of unit length growing along +Y, upper side facing +Z.
 * `aT` is where each vertex joins the midrib; the shader bends the frond around those points.
 */
function frondGeometry({ pairs, segs, folded, seed }: { pairs: number; segs: number; folded: boolean; seed: number }) {
  const rnd = seeded(seed)
  const pos: number[] = []
  const nor: number[] = []
  const at: number[] = []
  const shade: number[] = [] // x: 0 leaf → 1 midrib, y: along the leaflet, z: random
  const idx: number[] = []
  const v = new THREE.Vector3()

  // Midrib: a thin 4-sided taper
  const ribSteps = folded ? 12 : 5
  const sides = folded ? 5 : 3
  for (let i = 0; i <= ribSteps; i++) {
    const t = i / ribSteps
    const r = lerp(0.0095, 0.0016, Math.pow(t, 0.7))
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2
      pos.push(Math.cos(a) * r, t, Math.sin(a) * r)
      nor.push(Math.cos(a), 0, Math.sin(a))
      at.push(t)
      shade.push(1, t, 0.5)
      if (i < ribSteps) {
        const b = i * sides + s
        const c = i * sides + ((s + 1) % sides)
        idx.push(b, b + sides, c, c, b + sides, c + sides)
      }
    }
  }

  const cross = folded ? 3 : 2
  for (let p = 0; p < pairs; p++) {
    for (const side of [-1, 1]) {
      const u = (p + (side > 0 ? 0.5 : 0) + rnd() * 0.35) / pairs
      const t = lerp(0.17, 0.995, Math.min(1, u))
      const len = (0.1 + 0.3 * Math.pow(Math.sin(Math.PI * (0.16 + 0.72 * u)), 0.8)) * lerp(0.9, 1.08, rnd())
      const angle = lerp(1.18, 0.34, Math.pow(u, 1.25)) + (rnd() - 0.5) * 0.13
      const lift = lerp(0.62, 0.22, u) + (rnd() - 0.5) * 0.22
      const half = (folded ? 0.0112 : 0.019) * lerp(0.85, 1.12, rnd()) * lerp(1, 0.7, u)
      const dir = new THREE.Vector3(side * Math.sin(angle) * Math.cos(lift), Math.cos(angle), Math.sin(angle) * Math.sin(lift)).normalize()
      const up = new THREE.Vector3(-side * Math.sin(lift) * 0.8, 0, 1)
      up.addScaledVector(dir, -up.dot(dir)).normalize()
      const across = new THREE.Vector3().crossVectors(dir, up).normalize()
      const droop = lerp(0.42, 0.24, u) * lerp(0.7, 1.3, rnd())
      const tone = rnd()
      const base = pos.length / 3
      for (let i = 0; i <= segs; i++) {
        const s = i / segs
        const w = half * Math.pow(Math.min(1, s * 5 + 0.28), 0.8) * Math.pow(1 - s, 0.55)
        const slope = droop * 2 * s
        const n = up.clone().addScaledVector(dir, slope * 0.7).normalize()
        for (let c = 0; c < cross; c++) {
          const e = cross === 3 ? c - 1 : c * 2 - 1
          v.copy(dir).multiplyScalar(len * s)
          v.addScaledVector(across, e * w)
          v.z -= droop * len * s * s
          if (folded) v.addScaledVector(up, Math.abs(e) * w * 0.55)
          pos.push(v.x, t + v.y, v.z)
          const nn = n.clone().addScaledVector(across, folded ? -e * 0.5 : 0).normalize()
          nor.push(nn.x, nn.y, nn.z)
          at.push(t)
          shade.push(folded && e === 0 ? 0.4 : 0, s, tone)
        }
        if (i < segs)
          for (let c = 0; c < cross - 1; c++) {
            const a = base + i * cross + c
            idx.push(a, a + 1, a + cross, a + 1, a + cross + 1, a + cross)
          }
      }
    }
  }

  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 1))
  g.setAttribute('aShade', new THREE.Float32BufferAttribute(shade, 3))
  g.setIndex(idx)
  return g
}

// iF = bend, open (0 spear → 1 full frond), wind phase, tint
const BEND = /* glsl */ `
attribute float aT;
attribute vec3 aShade;
attribute vec4 iF;
uniform float uTime;
uniform float uWind;
varying vec3 vShade;
varying float vTint;
varying float vAlong;
void bendFrond(inout vec3 p, inout vec3 n) {
  float sway = sin(uTime * 0.9 + iF.z) * 0.6 + sin(uTime * 1.7 + iF.z * 2.3) * 0.4;
  float k = max(iF.x + sway * 0.075 * uWind, 0.02);
  vec3 o = p - vec3(0.0, aT, 0.0);
  float spread = mix(0.1, 1.0, iF.y);
  o.y += abs(o.x) * (1.0 - iF.y) * 0.8;
  o.x *= spread;
  o.z *= mix(0.25, 1.0, iF.y);
  o.z += sin(uTime * 2.6 + aT * 17.0 + iF.z * 3.0) * aShade.y * aShade.y * 0.016 * uWind * (1.0 - step(0.9, aShade.x));
  float th = k * aT;
  vec3 along = vec3(0.0, cos(th), -sin(th));
  vec3 face = vec3(0.0, sin(th), cos(th));
  p = vec3(0.0, sin(th) / k, -(1.0 - cos(th)) / k) + vec3(o.x, 0.0, 0.0) + o.y * along + o.z * face;
  n = normalize(vec3(n.x, 0.0, 0.0) + n.y * along + n.z * face);
  vShade = aShade; vTint = iF.w; vAlong = aT;
}
`

function frondMaterials() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.9 })
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, windUniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${BEND}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal; vec3 bent = position; bendFrond(bent, objectNormal);')
      .replace('#include <begin_vertex>', 'vec3 transformed = bent;')
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vShade; varying float vTint; varying float vAlong;
uniform vec3 uSunView; uniform vec3 uSunGlow;`,
      )
      .replace(
        '#include <color_fragment>',
        `vec3 deep = vec3(0.028, 0.125, 0.022);
vec3 fresh = vec3(0.125, 0.29, 0.032);
vec3 rib = vec3(0.42, 0.44, 0.075);
vec3 leaf = mix(deep, fresh, clamp(vTint * 0.75 + vShade.z * 0.35 + vShade.y * 0.12, 0.0, 1.0));
leaf = mix(leaf, vec3(0.3, 0.27, 0.06), smoothstep(0.86, 1.0, vShade.y) * vShade.z * 0.6);
diffuseColor.rgb = mix(leaf, rib, vShade.x * mix(1.0, 0.45, vAlong));`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
float through = max(dot(-normal, uSunView), 0.0);
float toward = pow(max(dot(-normalize(vViewPosition), uSunView), 0.0), 4.0);
totalEmissiveRadiance += diffuseColor.rgb * vec3(1.25, 1.2, 0.55) * uSunGlow * (through * 0.5 + toward * 0.7) * (1.0 - vShade.x * 0.6);`,
      )
  }
  const depth = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide })
  depth.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, windUniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${BEND}`)
      .replace('#include <begin_vertex>', 'vec3 transformed = position; vec3 unusedN = vec3(0.0, 0.0, 1.0); bendFrond(transformed, unusedN);')
  }
  return { mat, depth }
}

/** Ringed yellow-green canes with a smooth crownshaft. Unit height, unit radius. */
function caneParts(detail: number) {
  const geo = new THREE.CylinderGeometry(0.72, 1, 1, detail, 1, true)
  geo.translate(0, 0.5, 0)
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.55, color: 0xffffff })
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vUp; varying float vMeters;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = position.y; vMeters = position.y * length(instanceMatrix[1].xyz);')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vUp; varying float vMeters;')
      .replace(
        '#include <color_fragment>',
        `float ring = smoothstep(0.42, 0.5, abs(fract(vMeters * 13.0) - 0.5));
vec3 cane = mix(vec3(0.24, 0.23, 0.07), vec3(0.36, 0.42, 0.09), smoothstep(0.0, 0.75, vUp));
cane = mix(cane, vec3(0.3, 0.3, 0.19), ring * (1.0 - smoothstep(0.7, 0.9, vUp)));
diffuseColor.rgb = mix(cane, vec3(0.17, 0.33, 0.055), smoothstep(0.74, 0.92, vUp));`,
      )
  }
  return { geo, mat }
}

const SLOTS = 7 // living fronds per cane
const UP = new THREE.Vector3(0, 1, 0)
const m4 = new THREE.Matrix4()
const q1 = new THREE.Quaternion()
const q2 = new THREE.Quaternion()
const v1 = new THREE.Vector3()
const v2 = new THREE.Vector3()
const v3 = new THREE.Vector3()
const e1 = new THREE.Euler(0, 0, 0, 'YXZ')

type EmitFrond = (m: THREE.Matrix4, bend: number, open: number, phase: number, tint: number) => void
type EmitCane = (m: THREE.Matrix4) => void

/**
 * Work out every cane and frond of one clump at growth `g` (0 = 1.5 ft sapling, 1 = 10 ft palm).
 * As g rises, new fronds open from the crown, arch over and are finally shed.
 */
function clump(g: number, seed: number, canes: number, origin: THREE.Vector3, scale: number, frond: EmitFrond, cane: EmitCane) {
  const rnd = seeded(seed)
  for (let i = 0; i < canes; i++) {
    const r1 = rnd()
    const r2 = rnd()
    const r3 = rnd()
    const r4 = rnd()
    const born = i < 3 ? -0.3 : ((i - 2) / canes) * 0.62
    const own = clamp01((g - born) / (1 - Math.max(0, born)))
    if (g <= born) continue
    const size = i < 3 ? 1 : smooth(0, 0.5, own) * lerp(0.72, 0.98, r1)
    const az = i * 2.399 + r2 * 0.7
    const ring = (0.02 + 0.055 * Math.sqrt(i)) * lerp(0.45, 1.5, g)
    const lean = (i === 0 ? 0.03 : 0.07 + r3 * 0.12) * lerp(1.5, 1, g)
    const height = (0.05 + 1.62 * Math.pow(g, 1.25)) * size * lerp(0.82, 1.05, r4) * scale
    const radius = lerp(0.0065, 0.03, Math.pow(g, 0.8)) * lerp(0.75, 1, size) * scale

    v1.set(Math.cos(az) * ring * scale, 0, Math.sin(az) * ring * scale).add(origin)
    v2.set(Math.cos(az) * Math.sin(lean), Math.cos(lean), Math.sin(az) * Math.sin(lean))
    q1.setFromUnitVectors(UP, v2)
    cane(m4.compose(v1, q1, v3.set(radius, height * 1.06, radius)))
    const crown = v1.clone().addScaledVector(v2, height)

    const length = lerp(0.4, 1.62, Math.pow(g, 0.85)) * size * scale
    const clock = g * 9 + r1 * 1 + i * 0.37
    for (let j = 0; j < SLOTS; j++) {
      const raw = (clock + j) / SLOTS
      const turn = Math.floor(raw)
      const age = raw - turn
      const jitter = Math.sin((turn * SLOTS + j) * 12.9898 + i * 78.233 + seed) * 0.5 + 0.5
      const grow = smooth(-0.04, 0.24, age) * (1 - smooth(0.93, 1, age))
      if (grow < 0.01) continue
      const heading = az * 0.5 + (j - turn * SLOTS) * 2.399 + jitter * 0.5
      const tilt = 0.05 + 0.66 * Math.pow(age, 0.95) + jitter * 0.1
      e1.set(-tilt, heading, 0)
      q2.setFromEuler(e1).premultiply(q1)
      const L = length * grow * lerp(0.86, 1.08, jitter)
      v3.copy(crown).addScaledVector(v2, -age * 0.09 * length)
      m4.compose(v3, q2, new THREE.Vector3(L, L, L))
      frond(m4, 0.16 + 1.5 * Math.pow(age, 0.9) + jitter * 0.2, smooth(0.0, 0.2, age), jitter * 6.28 + i, (1 - age) * 0.75 + jitter * 0.25)
    }
  }
}

export class GrowingPalm extends THREE.Group {
  private fronds: THREE.InstancedMesh
  private canes: THREE.InstancedMesh
  private info: THREE.InstancedBufferAttribute
  private last = -1
  private origin = new THREE.Vector3()

  constructor(private maxCanes: number, high: boolean, private seed = 11) {
    super()
    const max = maxCanes * SLOTS
    const geo = frondGeometry({ pairs: high ? 46 : 30, segs: high ? 5 : 3, folded: high, seed: 5 })
    this.info = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage)
    geo.setAttribute('iF', this.info)
    const { mat, depth } = frondMaterials()
    this.fronds = new THREE.InstancedMesh(geo, mat, max)
    this.fronds.customDepthMaterial = depth
    const c = caneParts(high ? 14 : 8)
    this.canes = new THREE.InstancedMesh(c.geo, c.mat, maxCanes)
    for (const m of [this.fronds, this.canes]) {
      m.castShadow = m.receiveShadow = true
      m.frustumCulled = false
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      this.add(m)
    }
  }

  grow(g: number) {
    if (Math.abs(g - this.last) < 0.0004) return
    this.last = g
    let f = 0
    let c = 0
    clump(g, this.seed, this.maxCanes, this.origin, 1,
      (m, bend, open, phase, tint) => {
        this.fronds.setMatrixAt(f, m)
        this.info.setXYZW(f++, bend, open, phase, tint)
      },
      (m) => this.canes.setMatrixAt(c++, m),
    )
    this.fronds.count = f
    this.canes.count = c
    this.fronds.instanceMatrix.needsUpdate = this.canes.instanceMatrix.needsUpdate = this.info.needsUpdate = true
  }
}

export type Planted = { x: number; z: number; g: number; canes: number; scale?: number; y?: number }

/** Many simpler palms in two draw calls, for the farm rows. */
export function palmField(plants: Planted[], seed: number, high: boolean) {
  const ms: THREE.Matrix4[] = []
  const info: number[] = []
  const cs: THREE.Matrix4[] = []
  plants.forEach((p, i) =>
    clump(p.g, seed + i * 31, p.canes, new THREE.Vector3(p.x, p.y ?? 0, p.z), p.scale ?? 1,
      (m, ...a) => {
        ms.push(m.clone())
        info.push(...a)
      },
      (m) => cs.push(m.clone()),
    ),
  )
  const geo = frondGeometry({ pairs: high ? 17 : 12, segs: 2, folded: false, seed: 9 })
  geo.setAttribute('iF', new THREE.InstancedBufferAttribute(new Float32Array(info), 4))
  const { mat, depth } = frondMaterials()
  const fronds = new THREE.InstancedMesh(geo, mat, ms.length)
  fronds.customDepthMaterial = depth
  ms.forEach((m, i) => fronds.setMatrixAt(i, m))
  const c = caneParts(5)
  const canes = new THREE.InstancedMesh(c.geo, c.mat, cs.length)
  cs.forEach((m, i) => canes.setMatrixAt(i, m))
  const group = new THREE.Group()
  for (const m of [fronds, canes]) {
    m.receiveShadow = true
    m.frustumCulled = false
    group.add(m)
  }
  fronds.castShadow = high
  return group
}
