import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// A strip bent around the tower axis, centred on angle 0 and read correctly from the inside.
export function arcBand(radius, height, theta, segs = 32) {
  const g = new THREE.PlaneGeometry(1, height, segs, 1)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = -p.getX(i) * theta
    p.setXYZ(i, Math.sin(a) * radius, p.getY(i), Math.cos(a) * radius)
  }
  g.computeVertexNormals()
  return g
}

// Merge parts into one mesh with vertex colours: [geometry, colour, position, rotation, scale]
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3()
export function paint(parts) {
  const list = parts.map(([geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1]) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone()
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    g.morphAttributes = {}
    m4.compose(v.set(...pos), q.setFromEuler(e.set(...rot)), Array.isArray(scale) ? sc.set(...scale) : sc.setScalar(scale))
    g.applyMatrix4(m4)
    const c = new THREE.Color(color), n = g.attributes.position.count, arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3))
    return g
  })
  return mergeGeometries(list, false)
}

// The mark: a lowercase "m" built from two toy arches.
export function markShape() {
  const s = new THREE.Shape(), k = Math.acos(0.36 / 0.52)
  s.moveTo(-0.88, -0.6)
  s.lineTo(-0.88, 0.1)
  s.absarc(-0.36, 0.1, 0.52, Math.PI, k, true)
  s.absarc(0.36, 0.1, 0.52, Math.PI - k, 0, true)
  s.lineTo(0.88, -0.6); s.lineTo(0.56, -0.6); s.lineTo(0.56, 0.1)
  s.absarc(0.36, 0.1, 0.2, 0, Math.PI, false)
  s.lineTo(0.16, -0.6); s.lineTo(-0.16, -0.6); s.lineTo(-0.16, 0.1)
  s.absarc(-0.36, 0.1, 0.2, 0, Math.PI, false)
  s.lineTo(-0.56, -0.6)
  s.closePath()
  return s
}
export function markGeometry(depth = 0.42, bevel = 0.07, seg = 14) {
  const g = new THREE.ExtrudeGeometry(markShape(), { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: seg })
  g.translate(0, 0, -depth / 2)
  return g
}
