import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { arcBand, markGeometry, paint } from '../lib/geometry'
import { glowTexture, matTexture } from '../lib/textures'
import { rng } from '../lib/noise'
import { world } from '../lib/world'

const PI = Math.PI
const BAYS = 24, ROWS = 8, RH = 2.42, Y0 = 0.25, TOP = 20, HOLE = 8.1 // the round opening in the ceiling
const TOYS = ['#d9574d', '#f0a13c', '#f3cf5b', '#6db35c', '#3a9fb0', '#4f7fd0', '#8d6bcf', '#e88bb0', '#f6e3c8']
const dummy = new THREE.Object3D(), col = new THREE.Color()

// The wall of the tower is one tall round toy shelf, merged into a single mesh.
function shellGeometry() {
  const parts = []
  const wood = '#1c4650', dark = '#123540', light = '#275965'
  const lathe = (pts, seg = BAYS * 3) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)
  const ringShelf = (ri, ro, h) => lathe([[ri, -h], [ro, -h], [ro, h], [ri, h], [ri, -h]])

  parts.push([lathe([[13, TOP + 1], [13, -1]], BAYS * 2), dark]) // back wall, facing in
  for (let r = 0; r <= ROWS; r++) parts.push([ringShelf(11.75, 13.02, 0.07), r % 2 ? wood : light, [0, Y0 + r * RH, 0]])
  for (let b = 0; b < BAYS; b++) {
    const a = (b / BAYS) * PI * 2
    parts.push([new THREE.BoxGeometry(0.16, TOP, 1.25), b % 3 ? wood : light, [Math.sin(a) * 12.4, TOP / 2, Math.cos(a) * 12.4], [0, a, 0]])
    if (b % 4 === 0) parts.push([new THREE.BoxGeometry(0.42, TOP, 0.4), light, [Math.sin(a) * 11.75, TOP / 2, Math.cos(a) * 11.75], [0, a, 0]])
  }
  // ceiling and beams
  parts.push([new THREE.RingGeometry(HOLE - 0.1, 13, BAYS * 2), dark, [0, TOP, 0], [PI / 2, 0, 0]])
  for (let b = 0; b < BAYS; b++) {
    const a = ((b + 0.5) / BAYS) * PI * 2
    parts.push([new THREE.BoxGeometry(0.2, 0.55, 12.6 - HOLE), b % 2 ? wood : light, [Math.sin(a) * (6.3 + HOLE / 2), TOP - 0.28, Math.cos(a) * (6.3 + HOLE / 2)], [0, a, 0]])
  }
  const flat = [PI / 2, 0, 0]
  parts.push([new THREE.TorusGeometry(HOLE, 0.38, 12, 120), light, [0, TOP - 0.15, 0], flat])
  parts.push([new THREE.TorusGeometry(HOLE + 0.7, 0.13, 8, 120), '#e88d52', [0, TOP - 0.4, 0], flat])
  parts.push([new THREE.TorusGeometry(HOLE - 0.45, 0.06, 8, 120), '#ffd166', [0, TOP - 0.3, 0], flat])
  // the friends' gallery
  parts.push([ringShelf(8.35, 12, 0.16), '#2b5d68', [0, 12.28, 0]])
  parts.push([new THREE.TorusGeometry(8.35, 0.2, 10, 96), '#b4713f', [0, 12.28, 0], flat])
  // rails that carry the posters
  for (const y of [4.1, 9.75]) parts.push([new THREE.TorusGeometry(10.55, 0.13, 8, 96), y > 5 ? '#b4713f' : light, [0, y, 0], flat])
  return paint(parts)
}

function toyGeometries() {
  const sph = (r) => new THREE.SphereGeometry(r, r > 0.2 ? 12 : 8, r > 0.2 ? 9 : 6)
  const box = (...a) => new THREE.BoxGeometry(...a), steel = '#bfe0e2', teal = '#3a9fb0', ink = '#12303a', glow = '#ffd166'
  const robot = paint([
    [box(0.52, 0.5, 0.38), teal, [0, 0.42, 0]], [box(0.3, 0.2, 0.04), steel, [0, 0.46, 0.2]], [sph(0.04), '#d9574d', [-0.07, 0.46, 0.23]], [sph(0.04), glow, [0.07, 0.46, 0.23]],
    [box(0.46, 0.36, 0.36), steel, [0, 0.89, 0]], [box(0.36, 0.17, 0.04), ink, [0, 0.91, 0.18]], [sph(0.045), glow, [-0.09, 0.92, 0.2]], [sph(0.045), glow, [0.09, 0.92, 0.2]],
    [box(0.04, 0.16, 0.04), ink, [0, 1.14, 0]], [sph(0.06), '#d9574d', [0, 1.24, 0]], [box(0.16, 0.18, 0.24), ink, [-0.14, 0.09, 0.03]], [box(0.16, 0.18, 0.24), ink, [0.14, 0.09, 0.03]],
    [box(0.12, 0.36, 0.16), steel, [-0.34, 0.44, 0.02], [0, 0, -0.15]], [box(0.12, 0.36, 0.16), steel, [0.34, 0.44, 0.02], [0, 0, 0.15]],
  ])
  const st = [[new THREE.CylinderGeometry(0.4, 0.42, 0.1, 18), '#b4713f', [0, 0.05, 0]]]
  ;['#8d6bcf', '#4f7fd0', '#6db35c', '#f3cf5b', '#d9574d'].forEach((c, i) =>
    st.push([new THREE.TorusGeometry(0.25 - i * 0.03, 0.11 - i * 0.008, 8, 18), c, [0, 0.2 + i * 0.18, 0], [PI / 2, 0, 0]]))
  st.push([new THREE.SphereGeometry(0.12, 10, 8), '#f0a13c', [0, 1.13, 0]])
  const white = (g, p) => paint([[g, '#ffffff', p]])
  return {
    robot,
    stacker: paint(st),
    block: white(new THREE.BoxGeometry(0.5, 0.5, 0.5), [0, 0.25, 0]),
    ball: white(new THREE.SphereGeometry(0.34, 16, 12), [0, 0.34, 0]),
    book: white(new THREE.BoxGeometry(0.15, 1.05, 0.72), [0, 0.525, 0]),
    arch: white(markGeometry(0.42, 0.04, 5), [0, 0.64, 0]),
  }
}

function layout() {
  const r = rng(12), items = { robot: [], stacker: [], block: [], ball: [], book: [], arch: [] }, glows = []
  const put = (type, a, y, off, o = {}) => items[type].push({
    a: a + off / 12.35, y, r: 12.4 + (r() - 0.5) * 0.2, s: o.s ?? 1,
    ry: o.ry ?? (r() - 0.5) * 0.6, c: o.c ?? TOYS[Math.floor(r() * TOYS.length)],
  })
  for (let row = 0; row < ROWS; row++) for (let b = 0; b < BAYS; b++) {
    const a = ((b + 0.5) / BAYS) * PI * 2, y = Y0 + row * RH + 0.07, k = r()
    if (r() < 0.34) glows.push({ a, y: y + 1.1, p: 0.35 + r() * 0.65 })
    if (k < 0.24) {
      let x = -1.15
      for (let i = 0, n = 5 + Math.floor(r() * 7); i < n; i++) { const s = 0.8 + r() * 0.5; put('book', a, y, x, { s, ry: 0 }); x += 0.17 * s + 0.02 }
      if (r() > 0.5) put('ball', a, y, 0.95)
    } else if (k < 0.42) {
      put('robot', a, y, -0.45 + r() * 0.5, { s: 1.25 + r() * 0.3, c: '#ffffff' }); put('block', a, y, 0.85, { ry: r() })
    } else if (k < 0.58) {
      put('stacker', a, y, -0.5, { s: 1.3, c: '#ffffff' }); put('ball', a, y, 0.6, { s: 1.1 })
    } else if (k < 0.82) {
      const n = 2 + Math.floor(r() * 2)
      for (let i = 0; i < n; i++) put('block', a, y, -0.8 + i * 0.62, { ry: (r() - 0.5) * 0.3, s: 1.1 })
      for (let i = 0; i < n - 1; i++) put('block', a, y + 0.56, -0.5 + i * 0.62, { ry: (r() - 0.5) * 0.5, s: 1.1 })
    } else if (k < 0.92) {
      put('arch', a, y, -0.5, { s: 0.8, ry: 0 }); put('ball', a, y, 0.75)
    }
  }
  return { items, glows }
}

function Shelves() {
  const refs = useRef({}), glowRef = useRef()
  const { geos, items, glows } = useMemo(() => ({ geos: toyGeometries(), ...layout() }), [])
  useLayoutEffect(() => {
    for (const k in items) {
      const m = refs.current[k]
      items[k].forEach((o, i) => {
        dummy.position.set(Math.sin(o.a) * o.r, o.y, Math.cos(o.a) * o.r)
        dummy.rotation.set(0, o.a + PI + o.ry, 0); dummy.scale.setScalar(o.s); dummy.updateMatrix()
        m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, col.set(o.c))
      })
      m.computeBoundingSphere()
    }
    glows.forEach((o, i) => {
      dummy.position.set(Math.sin(o.a) * 12.9, o.y, Math.cos(o.a) * 12.9)
      dummy.rotation.set(0, o.a + PI, 0); dummy.scale.set(3.5, 2.7, 1); dummy.updateMatrix()
      glowRef.current.setMatrixAt(i, dummy.matrix); glowRef.current.setColorAt(i, col.set('#ff9a4d').multiplyScalar(o.p))
    })
    glowRef.current.computeBoundingSphere()
  }, [items, glows])
  return (
    <>
      {Object.keys(items).map((k) => (
        <instancedMesh key={k} ref={(m) => { refs.current[k] = m }} args={[geos[k], undefined, items[k].length]}>
          <meshStandardMaterial vertexColors roughness={0.62} />
        </instancedMesh>
      ))}
      <instancedMesh ref={glowRef} args={[undefined, undefined, glows.length]}>
        <planeGeometry />
        <meshBasicMaterial map={glowTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </instancedMesh>
    </>
  )
}

// Fairy lights strung under the ceiling and along the gallery edge.
function FairyLights() {
  const ref = useRef()
  const pts = useMemo(() => {
    const out = []
    const at = (a, r, y) => out.push(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r))
    for (let b = 0; b < 12; b++) for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; at((b / 12) * PI * 2, 5.6 + t * 6, TOP - 0.75 - Math.sin(t * PI) * 0.9) }
    for (let i = 0; i < 72; i++) at((i / 72) * PI * 2, 8.42, 11.98 - Math.abs(Math.sin((i / 72) * PI * 12)) * 0.28)
    return out
  }, [])
  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(pts), [pts])
  useLayoutEffect(() => {
    pts.forEach((p, i) => { dummy.position.copy(p); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); ref.current.setMatrixAt(i, dummy.matrix) })
    ref.current.computeBoundingSphere()
  }, [pts])
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, pts.length]}>
        <sphereGeometry args={[0.055, 8, 6]} /><meshBasicMaterial color="#ffe0b5" toneMapped={false} />
      </instancedMesh>
      <points geometry={geo}>
        <pointsMaterial map={glowTexture()} size={0.75} color="#ff9d55" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  )
}

// Eight petals that slide apart to show the sky.
function Iris() {
  const blades = useRef([])
  const [geo, edge] = useMemo(() => {
    const h = PI / 8, s = new THREE.Shape()
    s.moveTo(0, 0); s.absarc(0, 0, 5.1, -h, h, false); s.closePath()
    const slab = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false, curveSegments: 10 }).rotateX(PI / 2)
    const parts = [[slab, '#1f4e59']], lines = []
    for (const r of [1.1, 2.15, 3.25, 4.3]) for (const k of [-1, 1]) {
      lines.push([new THREE.BoxGeometry(0.62, 0.05, 0.05), '#ffb56e', [Math.cos(h * 0.88) * r, -0.21, k * Math.sin(h * 0.88) * r], [0, -k * h * 0.88, 0]])
    }
    parts.push([new THREE.BoxGeometry(3.6, 0.16, 0.22), '#2f6672', [3, -0.24, 0]])
    return [paint(parts), paint(lines)]
  }, [])
  useFrame(() => {
    const k = world.iris
    blades.current.forEach((g, i) => {
      if (!g) return
      const a = (i / 8) * PI * 2 + k * 0.9
      g.rotation.y = -a
      g.position.set(Math.cos(a) * k * HOLE * 1.06, TOP + 0.12 + (i % 2) * 0.03, Math.sin(a) * k * HOLE * 1.06)
      g.scale.set(HOLE / 4.8, 1, HOLE / 4.8)
    })
  })
  return Array.from({ length: 8 }, (_, i) => (
    <group key={i} ref={(g) => { blades.current[i] = g }}>
      <mesh geometry={geo}><meshStandardMaterial vertexColors roughness={0.55} /></mesh>
      <mesh geometry={edge}><meshBasicMaterial vertexColors toneMapped={false} /></mesh>
    </group>
  ))
}

export default function Tower() {
  const shell = useMemo(shellGeometry, [])
  const mat = useMemo(() => { const t = matTexture(); t.repeat.set(2.4, 2.4); return t }, [])
  const strip = useMemo(() => arcBand(8.3, 0.07, PI * 2, 120), [])
  return (
    <group>
      <mesh geometry={shell}><meshStandardMaterial vertexColors roughness={0.74} side={THREE.DoubleSide} /></mesh>
      <mesh rotation-x={-PI / 2} receiveShadow><circleGeometry args={[13, 72]} /><meshStandardMaterial map={mat} roughness={0.85} /></mesh>
      <mesh geometry={strip} position-y={12.02}><meshBasicMaterial color="#ffb27a" side={THREE.DoubleSide} toneMapped={false} /></mesh>
      <Shelves />
      <FairyLights />
      <Iris />
    </group>
  )
}
