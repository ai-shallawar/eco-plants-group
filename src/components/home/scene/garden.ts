import * as THREE from 'three'
import { backdrop, lawn, loadLit, scattered, seeded, shared, surface, type LightMap } from './live'

const WALL = -1.75 // where the garden wall stands
/** The planting bed is a soft, uneven circle. Angles run the way Blender's do, so depth is negated. */
const bedRadius = (a: number) => 1.5 + 0.14 * Math.sin(a * 2 + 0.6) + 0.07 * Math.sin(a * 3 + 2)
const SLABS = Array.from({ length: 9 }, (_, i) => ({ x: -2.75 + Math.sin(i * 0.6) * 0.2, z: -(1.05 - i * 0.92), turn: Math.sin(i * 1.1) * 0.06 }))
const LAMPS = [-0.45, -1.2, -2.05, -2.75, 0.35, 2.8].map((t) => new THREE.Vector3(Math.cos(t) * (bedRadius(t) + 0.33), 0, -Math.sin(t) * (bedRadius(t) + 0.33)))
const STATES = ['day', 'gold', 'night']

type Load = (name: string, color?: boolean) => Promise<THREE.Texture>

export async function garden(load: Load, high: boolean) {
  const lite = high ? '' : '-lite' // phones get smaller files with fewer points
  const leafy = ['fern_02', 'calathea_orbifolia_01', 'anthurium_botany_01', 'shrub_04', 'shrub_sorrel_01', 'potted_plant_02_leaves', 'potted_plant_02_pot']
  const [stucco, concrete, mulch, earth] = await Promise.all(['white_stucco_02', 'concrete_floor_02', 'yellow_flower_mulch', 'forest_ground_04'].map((n) => load(`tex/${n}.webp`)))
  const [wallLight, groundLight, sky, leaves] = await Promise.all([
    Promise.all(STATES.map((s) => load(`light-wall-${s}${lite}.webp`, false))),
    Promise.all(STATES.map((s) => load(`light-ground-${s}${lite}.webp`, false))),
    Promise.all(STATES.map((s) => load(`sky-${s}${lite}.webp`, false))),
    Promise.all(leafy.map((n) => load(`tex/${n}.webp`))),
  ])
  const textures: Record<string, THREE.Texture> = {}
  leafy.forEach((n, i) => {
    leaves[i].wrapS = leaves[i].wrapT = THREE.RepeatWrapping
    textures[`L_${n}`] = leaves[i]
  })
  textures['L_fern_02.001'] = textures.L_fern_02
  const lit = await loadLit(`/3d/garden${lite}.bin`, textures, { hero_leaf: 1, hero_cane: 0.5, L_cordy: 1, L_calathea_orbifolia_01: 0.8, L_anthurium_botany_01: 0.9, L_fern_02: 0.4, 'L_fern_02.001': 0.4, L_shrub_04: 0.4, L_potted_plant_02_leaves: 0.7 })
  const group = lit.group

  const wall: LightMap = { tex: wallLight, max: STATES.map((s) => lit.maps[`wall-${s}`]), box: [-9, 0, 6.6, 3.25] }
  // The ground's map runs from the front (z 9) to the wall
  const ground: LightMap = { tex: groundLight, max: STATES.map((s) => lit.maps[`ground-${s}`]), box: [-9, 9, 6.6, WALL] }

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    group.add(m)
    return m
  }
  add(new THREE.PlaneGeometry(40, 3.04), surface({ light: wall, map: stucco, scale: 1.5, tint: [1.5, 1.27, 0.98], plane: 'xy' }), 0, 1.52, WALL)
  add(new THREE.PlaneGeometry(50, 30).rotateX(-Math.PI / 2), surface({ light: ground, map: earth, scale: 1.4, tint: [0.32, 0.72, 0.22], plane: 'xz' }), 0, 0, 13.2)
  add(backdropBase(), new THREE.MeshBasicMaterial({ color: 0x0c1410 }), 0, 0, 0)

  // Stepping stones
  const slab = surface({ light: ground, map: concrete, scale: 1.3, tint: [1.3, 1.2, 1.05], plane: 'xz', flat: 0.42 })
  for (const s of SLABS) add(roundedBox(1.25, 0.09, 0.7, 0.012), slab, s.x, 0.012, s.z).rotation.y = s.turn

  // Bed: bark over a low mound, a steel edge either side of white pebbles
  const rings = [0, 0.25, 0.5, 0.7, 0.85, 0.95, 1]
  const v: number[] = []
  const ix: number[] = []
  rings.forEach((q, r) => {
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2
      v.push(Math.cos(a) * bedRadius(a) * q, 0.035 + 0.075 * (1 - q ** 3), -Math.sin(a) * bedRadius(a) * q)
      if (r) {
        const [p, n] = [(r - 1) * 96, r * 96]
        const j = (i + 1) % 96
        ix.push(p + i, n + i, n + j, p + i, n + j, p + j)
      }
    }
  })
  const bed = new THREE.BufferGeometry()
  bed.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  bed.setIndex(ix)
  bed.computeVertexNormals()
  add(bed, surface({ light: ground, map: mulch, scale: 1.1, tint: [0.62, 0.52, 0.5], plane: 'xz' }))
  const steel = surface({ light: ground, map: concrete, scale: 1, tint: [0.13, 0.13, 0.14], plane: 'xz', flat: 0.6 })
  for (const out of [0.01, 0.225]) group.add(edging(out, steel))

  const rnd = seeded(5)
  const m = new THREE.Matrix4()
  const e = new THREE.Euler()
  const q = new THREE.Quaternion()
  const scatter = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number, place: () => { x: number; y: number; z: number; s: THREE.Vector3; tilt: number }) => {
    const im = new THREE.InstancedMesh(geo, mat, n)
    for (let i = 0; i < n; i++) {
      const p = place()
      q.setFromEuler(e.set((rnd() - 0.5) * p.tilt, rnd() * 6.28, (rnd() - 0.5) * p.tilt))
      im.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, p.y, p.z), q, p.s))
    }
    im.frustumCulled = false
    group.add(im)
  }
  scatter(new THREE.BoxGeometry(0.055, 0.008, 0.016), scattered(ground, 0x2a1b14, 0x6b4a35, 0.45), high ? 8000 : 3500, () => {
    const [a, r] = [rnd() * 6.283, Math.sqrt(rnd()) * 0.985]
    const R = bedRadius(a) * r
    return { x: Math.cos(a) * R, y: 0.044 + 0.075 * (1 - r ** 3), z: -Math.sin(a) * R, tilt: 0.8, s: new THREE.Vector3(0.6 + rnd() * 0.8, 1, 0.7 + rnd() * 0.8) }
  })
  scatter(stone(high ? 2 : 1), scattered(ground, 0xb9b0a2, 0xf0ece4, 0.42), high ? 5200 : 3200, () => {
    const a = rnd() * 6.283
    const R = bedRadius(a) + 0.03 + rnd() * 0.18
    const s = 0.014 + rnd() * 0.015
    return { x: Math.cos(a) * R, y: 0.012 + rnd() * 0.045, z: -Math.sin(a) * R, tilt: 0.9, s: new THREE.Vector3(s * 1.18, s * 0.68, s) }
  })

  // Lawn: thick close to the visitor's path, thinner far to the sides
  const want = high ? 95000 : 26000
  const spots = new Float32Array(want * 4)
  for (let n = 0; n < want; ) {
    const [x, z] = [-8.5 + rnd() * 15, WALL + 0.01 + rnd() ** 1.25 * 8.6]
    const a = Math.atan2(-z, x)
    if (Math.hypot(x, z) < bedRadius(a) + 0.24 || SLABS.some((s) => Math.abs(x - s.x) < 0.635 && Math.abs(z - s.z) < 0.36)) continue
    spots.set([x, z, rnd() * 6.283, 0.8 + rnd() * 0.45], n * 4)
    n++
  }
  group.add(lawn(ground, spots, high ? 15 : 11, high ? 0.0028 : 0.0052))

  // Lamp glass and the glow around it
  const glass = new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uMix; void main(){ gl_FragColor = vec4(vec3(0.86, 0.8, 0.7) * uMix.x + vec3(1.0, 0.93, 0.76) * (uMix.y + uMix.z), 1.0); }',
    toneMapped: false,
  })
  const halo = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: { ...shared },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2.0 - 1.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy; gl_Position = projectionMatrix * c; }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 uMix; void main(){ float d = max(0.0, 1.0 - length(vUv)); gl_FragColor = vec4(vec3(1.0, 0.62, 0.28) * (pow(d, 2.2) * 0.3 + pow(d, 7.0) * 0.8) * (uMix.z + uMix.y * 0.4), 1.0); }',
  })
  for (const p of LAMPS) {
    add(new THREE.CylinderGeometry(0.03, 0.03, 0.075, 20), glass, p.x, 0.397, p.z)
    add(new THREE.PlaneGeometry(1.1, 1.1), halo, p.x, 0.4, p.z)
  }

  group.add(backdrop(sky, [-16, 16], [1, 15], -9))
  return group
}

/** A dark strip under the sky picture, in case a very wide window sees past its lower edge. */
function backdropBase() {
  return new THREE.PlaneGeometry(60, 3).translate(0, 1.4, -8.9)
}

function edging(out: number, mat: THREE.Material) {
  const pts: number[] = []
  const ix: number[] = []
  const N = 160
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    for (const [d, y] of [[0, 0], [0, 0.075], [0.007, 0.075], [0.007, 0]]) pts.push(Math.cos(a) * (bedRadius(a) + out + d), y, -Math.sin(a) * (bedRadius(a) + out + d))
    const j = ((i + 1) % N) * 4
    for (let k = 0; k < 3; k++) ix.push(i * 4 + k, i * 4 + k + 1, j + k + 1, i * 4 + k, j + k + 1, j + k)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return new THREE.Mesh(g, mat)
}

function roundedBox(w: number, h: number, d: number, r: number) {
  const s = new THREE.Shape()
  const [x, y] = [w / 2 - r, d / 2 - r]
  s.moveTo(-x, -y).lineTo(x, -y).lineTo(x, y).lineTo(-x, y).closePath()
  return new THREE.ExtrudeGeometry(s, { depth: h - r * 2, bevelSize: r, bevelThickness: r, bevelSegments: 3 }).rotateX(-Math.PI / 2).translate(0, r - h / 2, 0)
}

function stone(detail: number) {
  const g = new THREE.IcosahedronGeometry(1, detail)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    v.multiplyScalar(1 + 0.09 * Math.sin(v.x * 2.3 + 1) + 0.07 * Math.sin(v.y * 3.1 + v.z * 1.7))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}
