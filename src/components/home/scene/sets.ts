import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { lerp, palmField, seeded, windUniforms, type Planted } from './palm'

const m4 = new THREE.Matrix4()
const q = new THREE.Quaternion()
const e = new THREE.Euler()
const p = new THREE.Vector3()
const s = new THREE.Vector3()

const place = (x: number, y: number, z: number, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) =>
  m4.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(sx, sy, sz)).clone()

function instances(geo: THREE.BufferGeometry, mat: THREE.Material, list: THREE.Matrix4[], cast = true, receive = true) {
  const mesh = new THREE.InstancedMesh(geo, mat, list.length)
  list.forEach((m, i) => mesh.setMatrixAt(i, m))
  mesh.castShadow = cast
  mesh.receiveShadow = receive
  mesh.computeBoundingSphere()
  return mesh
}

/** Black nursery grow bag with a soil top, like the ones on the farm. */
function growBag() {
  const bag = new THREE.CylinderGeometry(1, 0.9, 1, 22, 8, true)
  bag.translate(0, 0.5, 0)
  const pos = bag.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    const a = Math.atan2(pos.getZ(i), pos.getX(i))
    const k = 1 + 0.035 * Math.sin(a * 5 + y * 9) + 0.025 * Math.sin(a * 11 - y * 21) + (y > 0.95 ? 0.05 : 0)
    pos.setX(i, pos.getX(i) * k)
    pos.setZ(i, pos.getZ(i) * k)
  }
  bag.computeVertexNormals()
  const top = new THREE.CircleGeometry(0.98, 20)
  top.rotateX(-Math.PI / 2)
  top.translate(0, 0.9, 0)
  return { bag, top }
}
const bagMat = () => new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.42, side: THREE.DoubleSide })
const potSoilMat = () => new THREE.MeshStandardMaterial({ color: 0x3a2218, roughness: 1 })

export function heroBag() {
  const { bag, top } = growBag()
  const g = new THREE.Group()
  const b = new THREE.Mesh(bag, bagMat())
  const t = new THREE.Mesh(top, potSoilMat())
  b.castShadow = b.receiveShadow = t.receiveShadow = true
  g.add(b, t)
  return g
}

export function farm(high: boolean, soil: THREE.Texture, soilNormal: THREE.Texture) {
  const g = new THREE.Group()
  const rnd = seeded(42)

  for (const t of [soil, soilNormal]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(46, 46)
    t.anisotropy = 8
  }
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(130, 130),
    new THREE.MeshStandardMaterial({ map: soil, normalMap: soilNormal, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.95, color: 0xf0b98c }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  g.add(ground)

  // Rows of palms in grow bags, tallest at the back
  const plants: Planted[] = []
  const bags: THREE.Matrix4[] = []
  const add = (x: number, z: number, grow: number, canes: number) => {
    const r = lerp(0.1, 0.24, grow)
    plants.push({ x, z, g: grow, canes, y: r * 1.5 })
    bags.push(place(x, 0, z, rnd() * 6, r, r * 1.7, r))
  }
  const rows = high ? 11 : 7
  const half = high ? 7 : 5
  for (let r = 0; r < rows; r++)
    for (let c = -half; c <= half; c++) {
      const x = c * 1.55 + (rnd() - 0.5) * 0.25 + 0.6
      const z = -2.3 - r * 1.75 + (rnd() - 0.5) * 0.25
      if (r === 0 && Math.abs(x) < 1.1) continue
      if (r < 3 && x < -0.6 && x > -4.4 + r * 0.6) continue // open ground behind the headline
      add(x, z, Math.min(0.92, 0.36 + r * 0.055 + rnd() * 0.12), r < 4 ? 4 : 3)
    }
  // Young stock beside the hero plant
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < (high ? 7 : 4); c++) {
      add(-3.3 - c * 0.62 + (rnd() - 0.5) * 0.08, -0.9 + r * 0.72 + (rnd() - 0.5) * 0.08, 0.1 + rnd() * 0.08, 3)
      add(2.6 + c * 0.62 + (rnd() - 0.5) * 0.08, -0.9 + r * 0.72 + (rnd() - 0.5) * 0.08, 0.06 + rnd() * 0.08, 3)
    }
  g.add(palmField(plants, 300, high))
  const { bag, top } = growBag()
  g.add(instances(bag, bagMat(), bags, high), instances(top, potSoilMat(), bags, false))

  // Tall areca nut trees that shade the nursery
  const trunk = new THREE.CylinderGeometry(0.8, 1, 1, 9, 1, true)
  trunk.translate(0, 0.5, 0)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8d8b78, roughness: 0.9 })
  trunkMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y * 12.0;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <color_fragment>', 'float band = smoothstep(0.4, 0.5, abs(fract(vH * 4.5) - 0.5)); diffuseColor.rgb *= mix(0.72, 1.25, band) * mix(0.75, 1.0, smoothstep(0.0, 2.0, vH));')
  }
  const trunks: THREE.Matrix4[] = []
  const crowns: Planted[] = []
  for (let i = 0; i < (high ? 90 : 50); i++) {
    const z = -3.4 - Math.pow(rnd(), 0.8) * 34
    const x = (rnd() - 0.5) * (18 - z * 1.1)
    const h = 9 + rnd() * 3.5
    const r = 0.065 + rnd() * 0.035
    trunks.push(place(x, 0, z, 0, r, h, r, (rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.05))
    if (i % 2 === 0) crowns.push({ x, z, y: h - 0.3, g: 0.55, canes: 1, scale: 1.7 })
  }
  g.add(instances(trunk, trunkMat, trunks, false), palmField(crowns, 900, false))
  return g
}

/** Soft slanting sun shafts through the morning mist. */
export function sunShafts() {
  const g = new THREE.Group()
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uAmount: { value: 1 }, uTime: windUniforms.uTime },
    vertexShader: 'varying vec2 vUv; varying float vP; void main(){ vUv = uv; vP = modelMatrix[3].x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv; varying float vP; uniform float uAmount; uniform float uTime;
void main(){ float e = pow(sin(vUv.x * 3.14159), 2.0); float f = smoothstep(0.0, 0.45, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
float d = 0.75 + 0.25 * sin(uTime * 0.35 + vP * 3.0); gl_FragColor = vec4(vec3(1.0, 0.93, 0.7), e * f * d * 0.17 * uAmount); }`,
  })
  const rnd = seeded(7)
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5 + rnd() * 1.3, 13), mat)
    m.position.set(-5 + i * 1.5 + rnd(), 4.4, -2.6 - rnd() * 7)
    m.rotation.set(0, 0.1, -0.5)
    g.add(m)
  }
  return { group: g, mat }
}

export function motes(high: boolean) {
  const n = high ? 160 : 70
  const rnd = seeded(3)
  const pos = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) pos.set([(rnd() - 0.5) * 9, rnd() * 3.6, 3 - rnd() * 9], i * 3)
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: windUniforms.uTime, uAmount: { value: 1 }, uPx: { value: 1 } },
    vertexShader: `uniform float uTime; uniform float uPx; varying float vA; void main(){ vec3 q = position; float k = position.x * 7.0 + position.z * 3.0;
q += vec3(sin(uTime * 0.21 + k), sin(uTime * 0.17 + k * 1.3), cos(uTime * 0.19 + k)) * 0.35; vec4 mv = modelViewMatrix * vec4(q, 1.0);
gl_Position = projectionMatrix * mv; gl_PointSize = uPx * 13.0 / max(-mv.z, 0.6); vA = 0.4 + 0.6 * sin(uTime * 0.8 + k * 2.0); }`,
    fragmentShader: 'uniform float uAmount; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0, 0.95, 0.75, smoothstep(0.5, 0.0, d) * 0.5 * max(vA, 0.0) * uAmount); }',
  })
  const pts = new THREE.Points(geo, mat)
  pts.frustumCulled = false
  return { points: pts, mat }
}

export function sky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { uTop: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 q = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = q.xyww; }',
    // Colours are written as-is (display space), the same way fog is, so the horizon and the mist match.
    fragmentShader: `varying vec3 vD; uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uGlow; uniform vec3 uSun;
void main(){ vec3 d = normalize(vD); vec3 c = mix(uHorizon, uTop, smoothstep(0.02, 0.62, d.y)); c = mix(c, uGlow, pow(max(dot(d, normalize(uSun)), 0.0), 5.0) * 0.75);
float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(c + (g - 0.5) / 200.0, 1.0); }`,
  })
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), mat)
  mesh.frustumCulled = false
  mesh.renderOrder = -10
  return { mesh, mat }
}

/** A rosette of strap leaves: red cordylines in the bed, striped snake plants in the pots. */
function rosette(kind: 'cordyline' | 'snake', seed: number) {
  const rnd = seeded(seed)
  const parts: THREE.BufferGeometry[] = []
  const n = kind === 'cordyline' ? 30 : 13
  for (let i = 0; i < n; i++) {
    const t = i / n
    const segs = 7
    const len = kind === 'cordyline' ? lerp(0.62, 0.42, t) : 0.46 + rnd() * 0.36
    const wide = kind === 'cordyline' ? 0.034 : 0.03
    const tilt = kind === 'cordyline' ? lerp(1.15, 0.12, t) : 0.05 + rnd() * 0.2
    const curl = kind === 'cordyline' ? lerp(1.0, 0.3, t) : 0.08
    const az = i * 2.399
    const pos: number[] = []
    const col: number[] = []
    const idx: number[] = []
    let y = kind === 'cordyline' ? 0.1 + t * 0.34 : 0
    let r = kind === 'snake' ? 0.03 + rnd() * 0.05 : 0.01
    for (let k = 0; k <= segs; k++) {
      const u = k / segs
      const a = tilt + curl * u
      const w = wide * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.13)), 0.7)
      for (const c of [-1, 0, 1]) {
        const rr = r + (c === 0 ? 0 : 0.35 * w)
        pos.push(Math.cos(az) * rr - Math.sin(az) * c * w, y, Math.sin(az) * rr + Math.cos(az) * c * w)
        if (kind === 'cordyline') {
          const b = lerp(0.55, 1.15, t) * (c === 0 ? 0.7 : 1.1)
          col.push(0.3 * b, 0.022 * b, 0.055 * b)
        } else {
          const edge = Math.abs(c)
          const band = 0.75 + 0.5 * Math.abs(Math.sin(u * 19 + i))
          col.push(lerp(0.035 * band, 0.5, edge), lerp(0.13 * band, 0.44, edge), lerp(0.045 * band, 0.09, edge))
        }
      }
      if (k < segs) {
        const b = k * 3
        idx.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4)
      }
      r += (Math.sin(a) * len) / segs
      y += (Math.cos(a) * len) / segs
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    parts.push(g)
  }
  return mergeGeometries(parts)
}

function lawn(count: number, inside: (x: number, z: number) => boolean) {
  const blade = new THREE.BufferGeometry()
  blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.33, 0.55, 0.1, 0.33, 0.55, 0.1, 0, 1, 0.42], 3))
  blade.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0.3, 0, 1, 0.3, 0, 1, 0.3, 0, 1, 0.3, 0, 1, 0.3], 3))
  blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4])
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide })
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, windUniforms)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; varying float vB; varying float vR;')
      .replace('#include <begin_vertex>', `vec3 transformed = position; vec3 w0 = instanceMatrix[3].xyz; vB = position.y; vR = fract(sin(dot(w0.xz, vec2(12.99, 78.23))) * 43758.5);
transformed.z += sin(uTime * 1.3 + w0.x * 1.7 + w0.z) * 0.22 * position.y * position.y;`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vB; varying float vR;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = mix(vec3(0.018, 0.06, 0.012), mix(vec3(0.085, 0.24, 0.03), vec3(0.17, 0.3, 0.05), vR), vB);')
      // Blades are lit like the lawn surface on both sides
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;')
  }
  const rnd = seeded(77)
  const list: THREE.Matrix4[] = []
  for (let tries = 0; list.length < count && tries < count * 4; tries++) {
    const x = -6.2 + rnd() * 12.4
    const z = -2.0 + Math.pow(rnd(), 1.0) * 8.6
    if (!inside(x, z)) continue
    list.push(place(x, 0, z, rnd() * 6.28, 0.0075 + rnd() * 0.005, 0.045 + rnd() * 0.045, 0.05))
  }
  return instances(blade, mat, list, false)
}

/** Bed outline: a soft, slightly irregular ring around the palm. */
const bedRadius = (a: number) => 1.72 + 0.16 * Math.sin(a * 2 + 0.6) + 0.08 * Math.sin(a * 3 + 2)
const BED_Z = -0.25

export type Garden = { group: THREE.Group; bulbs: THREE.MeshStandardMaterial; halos: THREE.SpriteMaterial; windows: THREE.MeshBasicMaterial; lamps: THREE.Vector3[] }

/** The finished garden, modelled on our own Areca Palm feature bed: warm wall, white pebbles, red cordylines, low lights. */
export function garden(high: boolean, soil: THREE.Texture, models: Record<'fern' | 'calathea' | 'anthurium' | 'pot', THREE.Object3D>): Garden {
  const g = new THREE.Group()
  const rnd = seeded(19)

  const grassSoil = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x16290d, roughness: 1 }))
  grassSoil.rotation.x = -Math.PI / 2
  grassSoil.receiveShadow = true
  g.add(grassSoil)

  // Stepping stones set in grass, like our villa driveway
  const slabs: { x: number; z: number; w: number; d: number; r: number }[] = []
  for (let i = 0; i < 6; i++) slabs.push({ x: -3.05 + Math.sin(i * 0.55) * 0.28, z: -1.35 + i * 1.02, w: 1.25, d: 0.78, r: Math.sin(i * 0.8) * 0.07 })
  const slabGeo = new THREE.BoxGeometry(1, 1, 1)
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xb9ad97, roughness: 0.85 })
  g.add(instances(slabGeo, slabMat, slabs.map((b) => place(b.x, 0.012, b.z, b.r, b.w, 0.07, b.d))))
  const onSlab = (x: number, z: number) => slabs.some((b) => Math.abs(x - b.x) < b.w / 2 + 0.01 && Math.abs(z - b.z) < b.d / 2 + 0.01)
  const inBed = (x: number, z: number, pad = 0) => Math.hypot(x, z - BED_Z) < bedRadius(Math.atan2(z - BED_Z, x)) + pad

  g.add(lawn(high ? 52000 : 15000, (x, z) => !onSlab(x, z) && !inBed(x, z, 0.16)))

  // Bed soil, mounded a little
  const shape = new THREE.Shape()
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2
    const r = bedRadius(-a)
    if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    else shape.moveTo(r, 0)
  }
  const bedMap = soil.clone()
  bedMap.repeat.set(0.6, 0.6)
  const bed = new THREE.Mesh(new THREE.ShapeGeometry(shape, 4), new THREE.MeshStandardMaterial({ map: bedMap, color: 0x7d5a48, roughness: 1 }))
  bed.rotation.x = -Math.PI / 2
  bed.position.set(0, 0.04, BED_Z)
  bed.receiveShadow = true
  g.add(bed)

  // White pebble edging
  const pebbles: THREE.Matrix4[] = []
  for (let i = 0; i < (high ? 1500 : 620); i++) {
    const a = rnd() * Math.PI * 2
    const r = bedRadius(a) + (rnd() - 0.5) * 0.3
    const k = 0.026 + rnd() * 0.03
    pebbles.push(place(Math.cos(a) * r, 0.03 + rnd() * 0.035, BED_Z + Math.sin(a) * r, rnd() * 6, k * 1.25, k * 0.72, k, rnd(), rnd()))
  }
  g.add(instances(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.6 }), pebbles))

  // Underplanting
  const cordy = rosette('cordyline', 4)
  const cordyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide })
  g.add(instances(cordy, cordyMat, [[-1.02, 0.32, 1.12], [1.08, 0.2, 1.2], [-1.2, -0.62, 1.35], [1.22, -0.75, 1.4], [0.1, -1.35, 1.3]].map(([x, z, k]) => place(x, 0.03, z, x * 5, k))))

  const scatter = (src: THREE.Object3D, spots: number[][]) => {
    const variants: THREE.Mesh[] = []
    src.traverse((o) => (o as THREE.Mesh).isMesh && variants.push(o as THREE.Mesh))
    variants.forEach((v, vi) => {
      // Each Poly Haven file holds several plants side by side; centre each on its own base
      v.updateWorldMatrix(true, false)
      const geo = v.geometry.clone()
      // The files store compact integers; unpack to floats before moving anything
      for (const name of ['position', 'normal']) {
        const src = geo.attributes[name]
        const out = new Float32Array(src.count * 3)
        for (let i = 0; i < src.count; i++) out.set([src.getX(i), src.getY(i), src.getZ(i)], i * 3)
        geo.setAttribute(name, new THREE.BufferAttribute(out, 3))
      }
      geo.applyMatrix4(v.matrixWorld)
      geo.computeBoundingBox()
      const b = geo.boundingBox!
      geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y - 0.01, -(b.min.z + b.max.z) / 2)
      const mine = spots.filter((_, i) => i % variants.length === vi)
      if (!mine.length) return
      const mat = (v.material as THREE.MeshStandardMaterial).clone()
      mat.side = THREE.DoubleSide
      g.add(instances(geo, mat, mine.map(([x, z, k]) => place(x, 0.04, z, x * 9 + z * 5, k))))
    })
  }
  scatter(models.fern, [[0.5, 0.85, 0.75], [-0.42, 0.92, 0.7], [1.42, 0.02, 0.6], [-1.45, -0.1, 0.62], [0.05, 1.12, 0.55], [2.9, -1.7, 1.25], [3.6, -1.75, 1.1], [-1.75, -1.85, 1.1]])
  scatter(models.calathea, [[0.88, 0.62, 0.8], [-0.8, 0.72, 0.8], [0.3, 0.55, 0.75], [-0.35, 0.45, 0.8], [0.62, -0.95, 1]])
  scatter(models.anthurium, [[2.2, -1.75, 1.5], [-2.1, -1.8, 1.4], [4.2, -1.7, 1.6], [0.75, 0.1, 0.8], [-0.75, 0.05, 0.85], [5, -1.7, 1.6]])

  // House wall, slatted screen and a lit window
  const plaster = new THREE.MeshStandardMaterial({ color: 0xe6d6bd, roughness: 0.94 })
  const white = new THREE.MeshStandardMaterial({ color: 0xf0ece2, roughness: 0.9, envMapIntensity: 0.6 })
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.62 })
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const b = new THREE.Mesh(slabGeo, mat)
    b.scale.set(w, h, d)
    b.position.set(x, y, z)
    b.castShadow = b.receiveShadow = true
    g.add(b)
    return b
  }
  box(5.4, 3.5, 0.3, 0.2, 1.75, -2.5, plaster)
  box(5.4, 3.3, 3, 5.4, 1.65, -4, white)
  box(9.2, 0.26, 4.4, 5.2, 3.42, -3.5, white)
  box(9, 1.55, 0.2, -7, 0.78, -2.9, white)
  g.add(instances(slabGeo, wood, Array.from({ length: 15 }, (_, i) => place(3.02 + i * 0.105, 1.62, -2.44, 0, 0.05, 3.2, 0.09))))
  const windows = new THREE.MeshBasicMaterial({ color: 0x20262a })
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.35), windows)
  pane.position.set(6.45, 1.5, -2.49)
  g.add(pane)
  for (const x of [5, 6.45, 7.9]) box(0.06, 2.4, 0.08, x, 1.5, -2.46, wood)
  box(2.96, 0.06, 0.08, 6.45, 2.7, -2.46, wood)

  // Vertical garden on the house wall, in a timber frame
  const [vx, vy, vw, vh] = [1.42, 1.98, 1.95, 2.0]
  box(vw, vh, 0.05, vx, vy, -2.33, new THREE.MeshStandardMaterial({ color: 0x14230e, roughness: 1 }))
  for (const k of [-1, 1]) {
    box(0.07, vh + 0.14, 0.16, vx + k * (vw / 2 + 0.035), vy, -2.3, wood)
    box(vw, 0.07, 0.16, vx, vy + k * (vh / 2 + 0.035), -2.3, wood)
  }
  const leafShape = new THREE.Shape()
  leafShape.moveTo(0, 0)
  leafShape.bezierCurveTo(0.42, 0.18, 0.4, 0.7, 0, 1)
  leafShape.bezierCurveTo(-0.4, 0.7, -0.42, 0.18, 0, 0)
  const leaf = new THREE.ShapeGeometry(leafShape, 5)
  const lp = leaf.attributes.position
  for (let i = 0; i < lp.count; i++) lp.setZ(i, 0.25 * Math.sin(lp.getY(i) * 2.6) - 0.5 * lp.getX(i) ** 2)
  leaf.computeVertexNormals()
  const foliage = (count: number, spot: () => THREE.Matrix4, tint: (c: THREE.Color) => void, cast = high) => {
    const mesh = instances(leaf, new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.DoubleSide }), Array.from({ length: count }, spot), cast)
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      tint(c)
      mesh.setColorAt(i, c)
    }
    g.add(mesh)
  }
  // Planted in drifts of different greens, the way a real living wall is
  const drift = (x: number, y: number) => Math.sin(x * 3.1 + y * 1.7) + Math.sin(y * 3.7 - x * 1.9 + 1)
  const spots: number[] = []
  foliage(
    high ? 3400 : 1300,
    () => {
      const x = (rnd() - 0.5) * vw
      const y = (rnd() - 0.5) * vh
      const d = drift(x, y)
      spots.push(d)
      const k = (d > 0.7 ? 0.15 : d < -0.6 ? 0.1 : 0.125) * (0.8 + rnd() * 0.5) * (high ? 1 : 1.35)
      return place(vx + x, vy + y, -2.29 + rnd() * 0.07, (rnd() - 0.5) * 1.4, k * (d < -0.6 ? 0.55 : 1), k, k, 0.5 + rnd() * 0.7, Math.PI + (rnd() - 0.5) * 2)
    },
    (() => {
      let i = 0
      return (c: THREE.Color) => {
        const d = spots[i++]
        const v = 0.7 + rnd() * 0.6
        if (d > 0.7) c.setRGB(0.1 * v, 0.26 * v, 0.035 * v)
        else if (d < -0.6) c.setRGB(0.27 * v, 0.38 * v, 0.07 * v)
        else if (d > 0.1 && d < 0.3) c.setRGB(0.24 * v, 0.03 * v, 0.09 * v)
        else c.setRGB(0.045 * v, 0.16 * v, 0.045 * v)
      }
    })(),
  )

  // Bougainvillea spilling over the boundary wall
  const clumps = Array.from({ length: 15 }, (_, i) => ({ x: -5.7 + i * 0.24 + rnd() * 0.15, r: 0.2 + rnd() * 0.16, drop: 0.15 + rnd() * 0.65 }))
  const spill = (k: number) => () => {
    const m = clumps[Math.floor(rnd() * clumps.length)]
    const t = rnd() ** 1.5
    const a = rnd() * Math.PI * 2
    const r = m.r * Math.sqrt(rnd()) * (1 - t * 0.45)
    const size = k * (0.7 + rnd() * 0.6) * (high ? 1 : 1.35)
    return place(m.x + Math.cos(a) * r, 1.66 + Math.sin(a) * r - t * m.drop, -2.76 + rnd() * 0.16 + t * 0.05, rnd() * 6, size, size, size, rnd() * 3, rnd() * 6)
  }
  foliage(high ? 900 : 350, spill(0.085), (c) => c.setRGB(0.06, 0.16 + rnd() * 0.08, 0.03))
  foliage(high ? 2300 : 850, spill(0.07), (c) => c.setRGB(0.62 + rnd() * 0.2, 0.03 + rnd() * 0.05, 0.22 + rnd() * 0.12))

  // Clay pots with snake plants on the path side
  const potSpots: [number, number, number][] = [[-2.05, -2.02, 1.9], [2.72, -1.35, 1.7]]
  const snake = rosette('snake', 8)
  const snakeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: THREE.DoubleSide })
  for (const [x, z, k] of potSpots) {
    const pot = models.pot.clone()
    pot.scale.setScalar(k)
    pot.position.set(x, 0, z)
    pot.traverse((o) => ((o as THREE.Mesh).castShadow = (o as THREE.Mesh).receiveShadow = true))
    g.add(pot)
    const fill = new THREE.Mesh(new THREE.CircleGeometry(0.115 * k, 18), potSoilMat())
    fill.rotation.x = -Math.PI / 2
    fill.position.set(x, 0.185 * k, z)
    g.add(fill)
    const sp = new THREE.Mesh(snake, snakeMat)
    sp.position.set(x, 0.18 * k, z)
    sp.scale.setScalar(k * 0.62)
    sp.castShadow = true
    g.add(sp)
  }

  // Trees behind the boundary wall
  const back: Planted[] = []
  for (let i = 0; i < 9; i++) back.push({ x: -10.5 + i * 1.02 + rnd() * 0.4, z: -4 - rnd() * 2.2, g: 0.8 + rnd() * 0.2, canes: 5, scale: 1.05 + rnd() * 0.35 })
  g.add(palmField(back, 555, high))

  // Low garden lights around the bed
  const lamps = [-0.42, 0.42, 1.12, 2.02, 2.72, 3.56].map((a) => new THREE.Vector3(Math.cos(a) * (bedRadius(a) + 0.02), 0, BED_Z + Math.sin(a) * (bedRadius(a) + 0.02)))
  const metal = new THREE.MeshStandardMaterial({ color: 0x2c2620, roughness: 0.4, metalness: 0.7 })
  const bulbs = new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffb45a, emissiveIntensity: 0, roughness: 0.3 })
  const post = new THREE.CylinderGeometry(0.013, 0.016, 0.3, 8)
  const glass = new THREE.CylinderGeometry(0.034, 0.03, 0.1, 14)
  const cap = new THREE.CylinderGeometry(0.043, 0.043, 0.014, 14)
  g.add(
    instances(post, metal, lamps.map((l) => place(l.x, 0.15, l.z))),
    instances(glass, bulbs, lamps.map((l) => place(l.x, 0.35, l.z)), false),
    instances(cap, metal, lamps.map((l) => place(l.x, 0.407, l.z)), false),
  )
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const gr = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gr.addColorStop(0, 'rgba(255,205,130,.95)')
  gr.addColorStop(0.25, 'rgba(255,170,80,.35)')
  gr.addColorStop(1, 'rgba(255,150,60,0)')
  ctx.fillStyle = gr
  ctx.fillRect(0, 0, 64, 64)
  const halos = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })
  for (const l of lamps) {
    const sp = new THREE.Sprite(halos)
    sp.position.set(l.x, 0.35, l.z)
    sp.scale.setScalar(0.85)
    g.add(sp)
  }
  return { group: g, bulbs, halos, windows, lamps }
}
