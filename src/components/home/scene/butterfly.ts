import * as THREE from 'three'

/**
 * The butterfly from the logo: four pointed, leaf-shaped wings, here with veins, dark edges and a real body.
 * It faces +Z, so whatever flies it can simply point it along its path.
 */
export function butterfly() {
  type Pt = [number, number]
  // Each wing: start at the root, then cubic curves (two handles and an end point). x is outwards, y is forwards.
  const fore: Pt[] = [[0.02, 0.1], [0.22, 0.42], [0.62, 0.78], [1.08, 0.86], [1.0, 0.56], [0.86, 0.22], [0.6, 0.04], [0.4, -0.06], [0.18, -0.06], [0.02, -0.04]]
  const hind: Pt[] = [[0.02, 0.0], [0.3, 0.06], [0.62, 0.06], [0.76, -0.16], [0.84, -0.38], [0.68, -0.6], [0.6, -0.92], [0.42, -0.72], [0.12, -0.5], [0.02, -0.12]]
  const trace = (c: { moveTo(x: number, y: number): unknown; bezierCurveTo(...n: [number, number, number, number, number, number]): unknown }, w: Pt[]) => {
    c.moveTo(...w[0])
    for (let k = 1; k < w.length; k += 3) c.bezierCurveTo(...w[k], ...w[k + 1], ...w[k + 2])
  }
  const paint = (w: Pt[], tips: Pt[]) => {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 512
    const c = cv.getContext('2d')!
    c.setTransform(256, 0, 0, -256, 0, 256) // wing units: x 0..2, y -1..1
    const fill = c.createRadialGradient(0, 0, 0.05, 0, 0, 1.3)
    fill.addColorStop(0, '#1f6a1e')
    fill.addColorStop(0.35, '#4fa024')
    fill.addColorStop(0.75, '#86c832')
    fill.addColorStop(1, '#3d8420')
    c.fillStyle = fill
    c.fillRect(0, -1, 2, 2)
    c.lineCap = 'round'
    c.strokeStyle = 'rgba(12,44,16,.85)'
    tips.forEach(([x, y], n) => {
      c.lineWidth = n % 2 ? 0.008 : 0.013
      c.beginPath()
      c.moveTo(0.02, 0)
      c.quadraticCurveTo(x * 0.45, y * 0.45 + (y > 0 ? 0.07 : -0.05), x, y)
      c.stroke()
    })
    c.strokeStyle = '#0d2a14'
    c.lineWidth = 0.13
    c.beginPath()
    trace(c, w)
    c.stroke()
    // Pale spots inside the dark edge
    c.fillStyle = '#f1f7cf'
    const edge = new THREE.Shape()
    trace(edge, w)
    const pts = edge.getSpacedPoints(46)
    for (let n = 15; n < 33; n += 2) {
      const [x, y] = [pts[n].x * 0.965, pts[n].y * 0.965]
      c.beginPath()
      c.arc(x, y, 0.014, 0, 7)
      c.fill()
    }
    const t = new THREE.CanvasTexture(cv)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  const make = (w: Pt[], tips: Pt[], lift: number) => {
    const sh = new THREE.Shape()
    trace(sh, w)
    const geo = new THREE.ShapeGeometry(sh, 16)
    const pos = geo.attributes.position
    const uv = geo.attributes.uv
    for (let k = 0; k < pos.count; k++) {
      const [x, y] = [pos.getX(k), pos.getY(k)]
      uv.setXY(k, x / 2, (y + 1) / 2)
      pos.setXYZ(k, x, lift + 0.09 * Math.sin(x * 2.6) - 0.05 * y * y, y) // gently cupped, not flat card
    }
    geo.computeVertexNormals()
    const map = paint(w, tips)
    // The glow stands in for light passing through a thin wing
    const mat = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.16, roughness: 0.5, side: THREE.DoubleSide })
    return new THREE.Mesh(geo, mat)
  }
  const f = make(fore, [[0.98, 0.78], [0.95, 0.62], [0.9, 0.45], [0.82, 0.28], [0.68, 0.12], [0.45, 0.02]], 0.012)
  const h = make(hind, [[0.7, -0.05], [0.76, -0.25], [0.72, -0.45], [0.61, -0.8], [0.44, -0.62], [0.25, -0.42]], 0)
  const side = () => {
    const pair = [f.clone(), h.clone()]
    const holder = new THREE.Group()
    holder.add(...pair)
    return { holder, pair }
  }
  const right = side()
  const left = side()
  left.holder.scale.x = -1

  const dark = new THREE.MeshStandardMaterial({ color: 0x24351a, roughness: 0.75 })
  const body = new THREE.Group()
  const blob = (r: number, len: number, z: number, y = 0) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), dark)
    b.scale.set(r, r, len)
    b.position.set(0, y, z)
    body.add(b)
  }
  blob(0.05, 0.13, 0.05) // thorax
  blob(0.036, 0.27, -0.27, -0.02) // abdomen
  blob(0.04, 0.045, 0.2, 0.008) // head
  for (const x of [-1, 1]) {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x * 0.015, 0.03, 0.22), new THREE.Vector3(x * 0.06, 0.14, 0.42), new THREE.Vector3(x * 0.2, 0.16, 0.62))
    body.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.007, 5), dark))
    const club = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), dark)
    club.position.copy(curve.v2)
    body.add(club)
  }
  const g = new THREE.Group()
  g.add(right.holder, left.holder, body)
  /** a: wing angle above level, in radians. The hind wings follow a moment behind. */
  const flap = (a: number, lag: number) => {
    for (const w of [right, left]) {
      w.pair[0].rotation.z = a
      w.pair[1].rotation.z = lag
    }
  }
  return { group: g, flap }
}
