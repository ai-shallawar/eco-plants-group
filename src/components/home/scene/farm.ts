import * as THREE from 'three'
import { backdrop, FINISH, lerp, partUniforms, scattered, seeded, shared, surface, unpack, WIND, type LightMap } from './live'
import rows from './farm.json'

const GROUND = -0.37 // the palm keeps its place from the garden; here it stands in a nursery bag
/** Towards the sun, high behind the grove on the left. */
const SUN = new THREE.Vector3(-0.354, 0.656, -0.666).normalize()

type Load = (name: string, color?: boolean) => Promise<THREE.Texture>

/**
 * The farm: rows of young Areca Palms in bags under tall areca nut trees. Each kind of plant is stored once, with
 * the sky's light and the sun's light apart. The sun part is let through or shaded by a map of the grove's shade,
 * read along the sun's direction, so patches of sun fall across the rows as they do on the real farm.
 */
export async function farm(load: Load, high: boolean) {
  const [{ parts, maps }, earth, groundLight, dapple, grove] = await Promise.all([
    unpack('/3d/farm.bin'),
    load('tex/red_laterite_soil_stones.webp'),
    load('light-farm-ground.webp', false),
    load('light-farm-shade.webp', false),
    load(high ? 'sky-farm.webp' : 'sky-farm-lite.webp', false),
  ])
  const group = new THREE.Group()
  /** How big the plants are, 0 to 1: the palm in front, and the rows around it. */
  const size = { palm: { value: 1 }, rows: { value: 1 } }
  const uniforms = { uTime: shared.uTime, uShade: { value: dapple }, uSunDir: { value: SUN }, uSunColor: { value: new THREE.Color(1, 0.88, 0.68) } }

  const place = (name: string, spots: { x: number; y?: number; z: number; s: number; tall?: number; turn?: number }[], { far = false, shaded = true, gloss = 0.6, grow = { value: 1 }, foot = 0 } = {}) => {
    const h = parts.find((p) => p.name === name)!
    if (!spots.length) return
    const geo = far && h.farIndex ? h.geo.clone().setIndex(h.farIndex) : h.geo
    geo.boundingSphere = h.geo.boundingSphere
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { ...uniforms, ...partUniforms(h), uShaded: { value: shaded ? 1 : 0 }, uGloss: { value: gloss }, uGrow: grow, uFoot: { value: foot } },
      vertexShader: `
attribute vec4 aN, aL0, aL1; uniform float uTime, uExt, uShaded, uGrow, uFoot; uniform vec3 uLo, uMax, uSunDir; uniform sampler2D uShade;
varying vec3 vSky, vSun, vN, vP;
${WIND}
void main(){
  // Plants grow up and out from where they stand on the soil
  vec3 foot = vec3(0.0, uFoot, 0.0), o = foot + (uLo + position.xyz * uExt - foot) * uGrow;
  mat4 m = modelMatrix * instanceMatrix; vec4 p = m * vec4(o, 1.0); p.xyz = sway(p.xyz, aN.w * uGrow);
  vec2 q = p.xz - uSunDir.xz / uSunDir.y * (p.y - 0.6);
  float open = uShaded > 0.5 ? smoothstep(0.02, 0.8, textureLod(uShade, vec2((q.x + 14.0) / 28.0, (11.0 - q.y) / 28.0), 0.0).r) : 0.0;
  vSky = aL0.rgb * aL0.rgb * uMax.x; vSun = aL1.rgb * aL1.rgb * uMax.y * open;
  vN = mat3(m) * aN.xyz; vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p;
}`,
      fragmentShader: `
uniform vec3 uSunDir, uSunColor; uniform float uGloss; varying vec3 vSky, vSun, vN, vP;
void main(){
  vec3 c = vSky * 1.15 + vSun; vec3 v = normalize(cameraPosition - vP), n = normalize(vN); if (dot(n, v) < 0.0) n = -n;
  float lit = clamp(dot(vSun, vec3(0.5)) * 3.0, 0.0, 1.0);
  c += uGloss * uSunColor * (pow(max(dot(n, normalize(v + uSunDir)), 0.0), 36.0) * lit * 0.5) + uGloss * vSky * pow(1.0 - max(dot(n, v), 0.0), 4.0);
  float air = 1.0 - exp(-max(length(cameraPosition - vP) - 7.0, 0.0) * 0.012); c = mix(c, vec3(0.42, 0.46, 0.30), air);
  gl_FragColor = vec4(c, 1.0);
  ${FINISH}
}`,
    })
    const im = new THREE.InstancedMesh(geo, mat, spots.length)
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 1, 0)
    // Nearest first, so what is hidden behind is skipped
    spots.sort((a, b) => b.z - a.z).forEach((p, i) => im.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, p.y ?? GROUND, p.z), q.setFromAxisAngle(up, p.turn ?? 0), new THREE.Vector3(p.s, p.tall ?? p.s, p.s))))
    im.frustumCulled = false
    group.add(im)
  }

  const rnd = seeded(12)
  const reach = high ? 12 : 5.5
  rows.young.forEach((list, k) => {
    const all = list.filter(([x]) => Math.abs(x) < reach).map(([x, y, s]) => ({ x, z: -y, s, turn: (rnd() - 0.5) * 0.7 }))
    const near = high ? -3 : 0.9
    place(`young${k}`, all.filter((p) => p.z > near), { grow: size.rows })
    place(`young${k}`, all.filter((p) => p.z <= near), { far: true, gloss: 0.35, grow: size.rows })
  })
  const trees = rows.trunks.filter(([x]) => Math.abs(x) < (high ? 13 : 7))
  for (const k of [0, 1]) place(`trunk${k}`, trees.filter((t) => t[4] === k).map(([x, y, s, tall]) => ({ x, z: -y, s, tall })), { gloss: 0 })
  // Trunks lean a little, so each crown sits where its own trunk ends
  const tips = [0, 1].map((k) => {
    const h = parts.find((p) => p.name === `trunk${k}`)!
    const at = h.geo.attributes.position
    const v = new THREE.Vector3()
    const sum = new THREE.Vector3()
    let n = 0
    let top = 0
    for (let i = 0; i < at.count; i++) top = Math.max(top, at.getY(i))
    for (let i = 0; i < at.count; i++) {
      v.fromBufferAttribute(at, i)
      if (v.y < top * 0.995) continue
      sum.add(v)
      n++
    }
    return sum.divideScalar(n).multiplyScalar(h.ext).add(v.fromArray(h.lo))
  })
  place('crown', trees.map(([x, y, s, tall, k]) => ({ x: x + tips[k].x * s, y: tips[k].y * tall + GROUND - 0.3, z: -y + tips[k].z * s, s: 1, turn: rnd() * 6.28 })), { shaded: false, gloss: 0.3 })
  place('hero', [{ x: 0, y: 0, z: 0, s: 1 }], { shaded: false, gloss: 1, grow: size.palm, foot: GROUND })

  const palm = parts.find((p) => p.name === 'hero')!
  const at = palm.geo.attributes.position
  let tip = 0
  for (let i = 0; i < at.count; i++) tip = Math.max(tip, at.getY(i))
  tip = palm.lo[1] + tip * palm.ext

  const light: LightMap = { tex: [groundLight], max: [maps['ground-day']], box: [-12, 9, 12, -13] }
  const soil = new THREE.Mesh(new THREE.PlaneGeometry(60, 34).rotateX(-Math.PI / 2), surface({ light, map: earth, scale: 1.9, tint: [1.9, 1.75, 1.6], plane: 'xz' }))
  soil.position.set(0, GROUND, 4)
  group.add(soil)

  // The dark touch of shade under the palm's bag, which widens as the palm grows
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.84).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vUv; void main(){ gl_FragColor = vec4(0.03, 0.015, 0.01, 0.85 * smoothstep(1.0, 0.55, length(vUv - 0.5) * 2.0)); }',
    }),
  )
  contact.position.y = GROUND + 0.006
  contact.renderOrder = 1
  group.add(contact)

  // Dry leaflets on the ground
  const n = high ? 2600 : 900
  const litter = new THREE.InstancedMesh(leaflet(), scattered(light, 0x4a2f18, 0xb98d4e, 0.7), n)
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  for (let i = 0; i < n; i++) {
    const s = 0.5 + rnd()
    q.setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.24, rnd() * 6.28, (rnd() - 0.5) * 0.24))
    litter.setMatrixAt(i, m.compose(new THREE.Vector3((rnd() - 0.5) * 16, GROUND + 0.012, 6 - rnd() * 12), q, new THREE.Vector3(s, s, s)))
  }
  litter.frustumCulled = false
  ;(litter.material as THREE.Material).side = THREE.DoubleSide
  group.add(litter)

  const far = backdrop([grove], [-21.5, 18.5], [-0.6, 13.4], -13)
  group.add(far)
  return {
    group,
    /** Where the palm stands, and how high its top leaf is when full grown. */
    ground: GROUND,
    tip,
    /** t from 0 (a young palm, no taller than its neighbours) to 1 (full size). */
    setGrowth(t: number) {
      size.palm.value = lerp(0.3, 1, t)
      size.rows.value = lerp(0.72, 1, t)
      contact.scale.setScalar(size.palm.value)
      return size.palm.value
    },
  }
}

function leaflet() {
  const pos: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= 6; i++) {
    const u = i / 6
    const w = 0.008 * Math.sin(Math.PI * (0.12 + u * 0.88)) + 0.0004
    pos.push(u * 0.16, 0.012 * Math.sin(u * 3), -w + 0.03 * u * u, u * 0.16, 0.012 * Math.sin(u * 3), w + 0.03 * u * u)
    if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
