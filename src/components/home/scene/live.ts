import * as THREE from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

/*
 * Live 3D with path-traced light. Blender works out sun, sky and lamp light once and stores it on every point of
 * every plant (and in light maps for wall and ground). The browser then draws the real geometry, so edges are as
 * sharp as the screen, the camera is free, and leaves move in the wind.
 */

/** Shared by all materials. uMix is how much of each stored light shows: day, golden hour, night. */
export const shared = {
  uTime: { value: 0 },
  uMix: { value: new THREE.Vector3(1, 0, 0) },
  uSun: { value: new THREE.Vector3(-0.6, 0.34, 0.72).normalize() },
  uSunColor: { value: new THREE.Color(1, 0.86, 0.66) },
}

/** A stronger S-curve after AgX, matching the look the scenes were lit with. */
export const FINISH = `
#include <tonemapping_fragment>
gl_FragColor.rgb = pow(max(gl_FragColor.rgb, 0.0), vec3(1.2)) * 1.1;
gl_FragColor.rgb = max(mix(vec3(dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722))), gl_FragColor.rgb, 1.17), 0.0);
#include <colorspace_fragment>`

export const WIND = `
vec3 sway(vec3 p, float w){
  float g = sin(uTime * 0.8 + p.x * 0.55) + 0.5 * sin(uTime * 1.55 + p.z * 1.1 + p.x);
  p.x += w * 0.07 * g;
  p.z += w * 0.035 * sin(uTime * 0.95 + p.x * 1.3);
  p.y += w * 0.05 * sin(uTime * 1.25 + p.x * 2.1 + p.z * 1.7) + w * 0.009 * sin(uTime * 5.5 + p.x * 23.0 + p.z * 29.0);
  return p;
}`

type Head = { name: string; verts: number; index: number; stride: number; lo: number[]; ext: number; uo: number[]; us: number; max: number[]; v: [number, number]; i: [number, number]; f?: [number, number]; far?: number }
export type LitSet = { group: THREE.Group; maps: Record<string, number> }
type Part = Head & { geo: THREE.BufferGeometry; farIndex?: THREE.BufferAttribute }

/** Read a packed set of lit meshes. */
export async function unpack(url: string): Promise<{ parts: Part[]; maps: Record<string, number> }> {
  await MeshoptDecoder.ready
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} ${res.status}`)
  const buf = await res.arrayBuffer()
  const len = new DataView(buf).getUint32(0, true)
  const { meshes, maps } = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))) as { meshes: Head[]; maps: Record<string, number> }
  const part = ([at, n]: [number, number]) => new Uint8Array(buf, 4 + len + at, n)
  const indexOf = (at: [number, number], n: number) => {
    const out = new Uint8Array(n * 4)
    MeshoptDecoder.decodeIndexBuffer(out, n, 4, part(at))
    return new THREE.BufferAttribute(new Uint32Array(out.buffer), 1)
  }
  // Let the page breathe between steps, so scrolling stays smooth while plants load
  const rest = () => new Promise((r) => setTimeout(r))
  const parts: Part[] = []
  for (const h of meshes) {
    await rest()
    const raw = new Uint8Array(h.verts * h.stride)
    MeshoptDecoder.decodeVertexBuffer(raw, h.verts, h.stride, part(h.v))
    const pick = async (from: number, size: number) => {
      await rest()
      const out = new Uint8Array(h.verts * size)
      for (let i = 0; i < h.verts; i++) for (let k = 0; k < size; k++) out[i * size + k] = raw[i * h.stride + from + k]
      return out.buffer
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Uint16Array(await pick(0, 8)), 4, true))
    geo.setAttribute('aN', new THREE.BufferAttribute(new Int8Array(await pick(8, 4)), 4, true))
    geo.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(await pick(12, 4)), 2, true))
    for (let l = 0; l < (h.stride - 16) / 4; l++) geo.setAttribute(`aL${l}`, new THREE.BufferAttribute(new Uint8Array(await pick(16 + l * 4, 4)), 4, true))
    await rest()
    geo.setIndex(indexOf(h.i, h.index))
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4)
    parts.push({ ...h, geo, farIndex: h.f && indexOf(h.f, h.far!) })
  }
  return { parts, maps }
}
export const partUniforms = (h: Head) => ({
  uLo: { value: new THREE.Vector3().fromArray(h.lo) },
  uExt: { value: h.ext },
  uUv: { value: new THREE.Vector3(h.uo[0], h.uo[1], h.us) },
  uMax: { value: new THREE.Vector3(h.max[0], h.max[1] ?? 0, h.max[2] ?? 0) },
})

/** Plants that stand still in one place, with day, golden and night light. `textures` gives the leaf picture where there is one. */
export async function loadLit(url: string, textures: Record<string, THREE.Texture>, gloss: Record<string, number>): Promise<LitSet> {
  const { parts, maps } = await unpack(url)
  const group = new THREE.Group()
  for (const h of parts) {
    const geo = h.geo
    const map = textures[h.name]
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      defines: map ? { TEXTURED: 1 } : {},
      uniforms: {
        ...shared,
        ...partUniforms(h),
        uMap: { value: map ?? null },
        uGloss: { value: gloss[h.name] ?? 0 },
      },
      vertexShader: `
attribute vec4 aN; attribute vec4 aL0;
attribute vec4 aL1; attribute vec4 aL2;
uniform float uTime, uExt; uniform vec3 uLo, uMax, uMix, uUv;
varying vec3 vLight, vN, vP; varying vec2 vUv; varying float vSun;
${WIND}
void main(){
  vec3 p = sway(uLo + position.xyz * uExt, aN.w);
  vLight = aL0.rgb * aL0.rgb * uMax.x * uMix.x + aL1.rgb * aL1.rgb * uMax.y * uMix.y + aL2.rgb * aL2.rgb * uMax.z * uMix.z;
  vSun = uMix.x + uMix.y * 0.7;
  vN = aN.xyz; vP = (modelMatrix * vec4(p, 1.0)).xyz; vUv = uUv.xy + uv * uUv.z;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`,
      fragmentShader: `
uniform sampler2D uMap; uniform vec3 uSun, uSunColor; uniform float uGloss;
varying vec3 vLight, vN, vP; varying vec2 vUv; varying float vSun;
void main(){
  vec3 c = vLight;
#ifdef TEXTURED
  c *= texture2D(uMap, vUv).rgb;
#endif
  // Light that depends on where you look from: a sheen that slides over the leaves as the camera moves
  vec3 v = normalize(cameraPosition - vP); vec3 n = normalize(vN); if (dot(n, v) < 0.0) n = -n;
  float lit = clamp(dot(vLight, vec3(0.4)) * 4.0, 0.0, 1.0);
  float s = pow(max(dot(n, normalize(v + uSun)), 0.0), 42.0);
  c += uGloss * (uSunColor * s * lit * vSun * 0.55 + vLight * pow(1.0 - max(dot(n, v), 0.0), 4.0) * 0.5);
  gl_FragColor = vec4(c, 1.0);
  ${FINISH}
}`,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.name = h.name
    mesh.frustumCulled = false
    group.add(mesh)
  }
  return { group, maps }
}

export type LightMap = { tex: THREE.Texture[]; max: number[]; box: [number, number, number, number] }
export const lightUniforms = (l: LightMap) => ({
  uL0: { value: l.tex[0] },
  uL1: { value: l.tex[1] ?? l.tex[0] },
  uL2: { value: l.tex[2] ?? l.tex[0] },
  uLMax: { value: new THREE.Vector3(l.max[0], l.max[1] ?? l.max[0], l.max[2] ?? l.max[0]) },
  uBox: { value: new THREE.Vector4(...l.box) },
})
/** `lightAt(q)` reads the light map at a place on the wall or ground. */
export const LIGHT_AT = `
uniform sampler2D uL0, uL1, uL2; uniform vec3 uLMax, uMix; uniform vec4 uBox;
vec3 lightAt(vec2 q){
  vec2 t = (q - uBox.xy) / (uBox.zw - uBox.xy);
  vec3 a = texture2D(uL0, t).rgb, b = texture2D(uL1, t).rgb, c = texture2D(uL2, t).rgb;
  return a * a * uLMax.x * uMix.x + b * b * uLMax.y * uMix.y + c * c * uLMax.z * uMix.z;
}`

/** A surface with a repeating photo texture under a light map. `plane` says which directions the map covers. */
export function surface({ light, map, scale, tint, plane, flat = 0.75, stain = 0 }: { light: LightMap; map: THREE.Texture; scale: number; tint: [number, number, number]; plane: 'xy' | 'xz'; flat?: number; stain?: number }) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...shared, ...lightUniforms(light), uMap: { value: map }, uScale: { value: 1 / scale }, uTint: { value: new THREE.Vector3(...tint) }, uFlat: { value: flat }, uStain: { value: stain } },
    vertexShader: `
varying vec3 vP, vN;
void main(){
#ifdef USE_INSTANCING
  mat4 m = modelMatrix * instanceMatrix;
#else
  mat4 m = modelMatrix;
#endif
  vec4 p = m * vec4(position, 1.0); vP = p.xyz; vN = normalize(mat3(m) * normal); gl_Position = projectionMatrix * viewMatrix * p;
}`,
    fragmentShader: `
uniform sampler2D uMap; uniform float uScale, uFlat, uStain; uniform vec3 uTint; varying vec3 vP, vN;
${LIGHT_AT}
void main(){
  vec3 n = abs(vN);
  vec2 t = n.y > 0.6 ? vP.xz : n.z > 0.6 ? vP.xy : vP.zy;
  vec3 c = texture2D(uMap, t * uScale).rgb;
  // The same texture much larger breaks up the repeat
  c *= mix(1.0, 0.6 + 0.8 * dot(texture2D(uMap, t.yx * uScale * 0.13 + 0.31).rgb, vec3(0.45)), 0.35 + uStain);
  vec3 l = lightAt(vP.${plane});
  float face = ${plane === 'xz' ? 'mix(uFlat, 1.0, clamp(vN.y, 0.0, 1.0))' : '1.0'};
  gl_FragColor = vec4(c * uTint * l * face, 1.0);
  ${FINISH}
}`,
  })
}

/** Small things scattered on the ground (pebbles, bark), coloured one by one and lit by the ground's light map. */
export function scattered(light: LightMap, dark: number, pale: number, side: number) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, ...lightUniforms(light), uDark: { value: new THREE.Color(dark) }, uPale: { value: new THREE.Color(pale) }, uSide: { value: side } },
    vertexShader: `
uniform vec3 uDark, uPale, uSun; uniform float uSide; varying vec3 vC;
${LIGHT_AT}
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  mat4 m = modelMatrix * instanceMatrix; vec4 p = m * vec4(position, 1.0); vec3 n = normalize(mat3(m) * normal);
  vec2 at = (m * vec4(0.0, 0.0, 0.0, 1.0)).xz;
  float face = mix(uSide, 1.0, smoothstep(-0.5, 0.8, n.y)) + max(dot(n, uSun), 0.0) * 0.55 * (uMix.x + uMix.y);
  vC = mix(uDark, uPale, h(at)) * lightAt(at) * face; gl_Position = projectionMatrix * viewMatrix * p;
}`,
    fragmentShader: `varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); ${FINISH} }`,
  })
}

/** Grass: small tufts of real blades. Each reads the ground's light where it grows. */
export function lawn(light: LightMap, spots: Float32Array, blades: number, wide: number) {
  const rnd = seeded(7)
  const pos: number[] = []
  const tone: number[] = []
  const idx: number[] = []
  for (let i = 0; i < blades; i++) {
    const [r, a] = [Math.sqrt(rnd()) * 0.055, rnd() * 6.28]
    const [bx, bz] = [Math.cos(a) * r, Math.sin(a) * r]
    const az = rnd() * 6.28
    const high = 0.03 + rnd() * 0.034
    const lean = (0.15 + rnd() * 0.85) * high
    const [dx, dz] = [Math.cos(az), Math.sin(az)]
    const w = wide * (0.7 + rnd() * 0.5)
    const g = rnd()
    const b = pos.length / 3
    for (const [u, k] of [[0, 1], [0.55, 0.78]] as const)
      for (const e of [-1, 1]) {
        pos.push(bx + dx * lean * u ** 1.8 - dz * w * e * k, high * (u - 0.18 * u * u), bz + dz * lean * u ** 1.8 + dx * w * e * k)
        tone.push(u, g)
      }
    pos.push(bx + dx * lean, high * 0.82, bz + dz * lean)
    tone.push(1, g)
    idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4)
  }
  const geo = new THREE.InstancedBufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('aTone', new THREE.Float32BufferAttribute(tone, 2))
  geo.setAttribute('aSpot', new THREE.InstancedBufferAttribute(spots, 4))
  geo.setIndex(idx)
  geo.instanceCount = spots.length / 4
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...shared, ...lightUniforms(light) },
    vertexShader: `
attribute vec2 aTone; attribute vec4 aSpot; uniform float uTime; varying vec3 vC;
${LIGHT_AT}
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  float c = cos(aSpot.z), s = sin(aSpot.z); vec3 p = position * aSpot.w; p.xz = mat2(c, s, -s, c) * p.xz;
  p.x += aTone.x * 0.006 * sin(uTime * 1.6 + aSpot.x * 2.3 + aSpot.y * 1.7);
  p.xz += aSpot.xy;
  float g = fract(aTone.y + h(aSpot.xy));
  float patch_ = 0.5 + 0.25 * sin(aSpot.x * 1.3 + aSpot.y * 0.7) + 0.25 * sin(aSpot.y * 2.1 - aSpot.x * 0.9);
  vec3 col = mix(vec3(0.022, 0.082, 0.008), vec3(0.070, 0.165, 0.016), g);
  col = mix(col, vec3(0.085, 0.150, 0.018), patch_ * 0.4); if (g > 0.955) col = vec3(0.17, 0.15, 0.05);
  col *= mix(0.22, 1.18, smoothstep(0.0, 0.75, aTone.x));
  vC = col * lightAt(aSpot.xy);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`,
    fragmentShader: `varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); ${FINISH} }`,
  })
  const m = new THREE.Mesh(geo, mat)
  m.frustumCulled = false
  return m
}

/** Everything far away, as one very wide picture standing behind the scene. Already finished in colour. */
export function backdrop(pics: THREE.Texture[], x: [number, number], y: [number, number], z: number) {
  const mat = new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: { ...shared, uA: { value: pics[0] }, uB: { value: pics[1] ?? pics[0] }, uC: { value: pics[2] ?? pics[0] } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vUv; uniform sampler2D uA, uB, uC; uniform vec3 uMix; void main(){ gl_FragColor = vec4(texture2D(uA, vUv).rgb * uMix.x + texture2D(uB, vUv).rgb * uMix.y + texture2D(uC, vUv).rgb * uMix.z, 1.0); }',
  })
  // Very wide windows see past the picture's ends, where it carries on mirrored
  for (const t of pics) {
    t.wrapS = THREE.MirroredRepeatWrapping
    t.needsUpdate = true
  }
  const geo = new THREE.PlaneGeometry((x[1] - x[0]) * 3, y[1] - y[0])
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 3 - 1)
  const m = new THREE.Mesh(geo, mat)
  m.position.set((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, z)
  return m
}

export const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
