import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { markGeometry, paint } from '../lib/geometry'
import { useApp } from '../lib/store'

const PI = Math.PI, R = 4.62, dummy = new THREE.Object3D()
const box = (...a) => new THREE.BoxGeometry(...a), cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n)
const wheels = (xs, c) => xs.flatMap((x) => [-1, 1].flatMap((s) => [[cyl(0.13, 0.13, 0.07), c, [x, 0.14, s * 0.24], [PI / 2, 0, 0]], [cyl(0.05, 0.05, 0.09), '#fff1df', [x, 0.14, s * 0.245], [PI / 2, 0, 0]]]))

function carriages() {
  const engine = paint([
    [box(0.86, 0.12, 0.4), '#24505b', [0, 0.23, 0]], [cyl(0.2, 0.2, 0.52), '#e2665a', [0.17, 0.47, 0], [0, 0, PI / 2]], [cyl(0.215, 0.215, 0.05), '#ffd166', [0.02, 0.47, 0], [0, 0, PI / 2]],
    [new THREE.SphereGeometry(0.2, 20, 12), '#ffd166', [0.43, 0.47, 0], [0, 0, 0], [0.4, 1, 1]], [box(0.32, 0.52, 0.42), '#39a3a6', [-0.26, 0.54, 0]], [box(0.42, 0.07, 0.52), '#ffd9a0', [-0.26, 0.83, 0]],
    [box(0.18, 0.18, 0.43), '#fff1df', [-0.26, 0.62, 0]], [cyl(0.085, 0.055, 0.22), '#24505b', [0.27, 0.74, 0]], [new THREE.SphereGeometry(0.07, 12, 8), '#ffd166', [0.06, 0.69, 0]], ...wheels([-0.26, 0.04, 0.32], '#7d62bf'),
  ])
  const car = (c, load) => paint([[box(0.66, 0.1, 0.38), '#24505b', [0, 0.23, 0]], [box(0.62, 0.22, 0.42), c, [0, 0.38, 0]], [box(0.66, 0.04, 0.46), '#ffd9a0', [0, 0.49, 0]], ...wheels([-0.2, 0.2], '#e88d52'), ...load])
  const star = new THREE.Shape()
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI + PI / 2, d = i % 2 ? 0.12 : 0.25; i ? star.lineTo(Math.cos(a) * d, Math.sin(a) * d) : star.moveTo(Math.cos(a) * d, Math.sin(a) * d) }
  star.closePath()
  return [engine,
    car('#f3cf5b', [[box(0.2, 0.2, 0.2), '#4f7fd0', [-0.16, 0.6, 0]], [box(0.2, 0.2, 0.2), '#e2665a', [0.12, 0.6, 0.05], [0, 0.4, 0]], [box(0.19, 0.19, 0.19), '#6db35c', [-0.03, 0.79, 0.02], [0, 0.7, 0]]]),
    car('#8d6bcf', [[new THREE.ExtrudeGeometry(star, { depth: 0.08, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), '#ffd166', [0, 0.74, -0.04]]]),
    car('#6db35c', [[new THREE.SphereGeometry(0.19, 20, 14), '#ff9a62', [-0.14, 0.62, 0]], [new THREE.SphereGeometry(0.15, 20, 14), '#5cc3c6', [0.17, 0.6, 0.04]]]),
    car('#e2665a', [[markGeometry(0.4, 0.07, 8), '#fff1df', [0, 0.74, 0], [0, 0, 0], 0.3]]),
  ]
}

// A toy train that never stops circling the globe.
export function Train() {
  const cars = useRef([]), puffs = useRef(), d = useRef(1.2)
  const [geos, track] = useMemo(() => {
    const parts = []
    for (const r of [R - 0.22, R + 0.22]) parts.push([new THREE.TorusGeometry(r, 0.026, 6, 120), '#d6b48a', [0, 0.06, 0], [PI / 2, 0, 0]])
    for (let i = 0; i < 72; i++) { const a = (i / 72) * PI * 2; parts.push([box(0.12, 0.04, 0.66), '#8a5a35', [Math.sin(a) * R, 0.025, Math.cos(a) * R], [0, a, 0]]) }
    return [carriages(), paint(parts)]
  }, [])
  useFrame(({ clock }, dt) => {
    const calm = useApp.getState().calm, t = clock.elapsedTime
    d.current += Math.min(dt, 0.05) * (calm ? 0.08 : 0.24)
    cars.current.forEach((m, i) => {
      const a = d.current - i * 0.19
      m.position.set(Math.sin(a) * R, 0.05 + (calm ? 0 : Math.abs(Math.sin(t * 9 + i * 1.3)) * 0.008), Math.cos(a) * R); m.rotation.y = a
    })
    for (let i = 0; i < 7; i++) {
      const u = (t * 0.45 + i / 7) % 1, a = d.current + 0.06 - u * 0.22
      dummy.position.set(Math.sin(a) * R, 0.95 + u * 0.75, Math.cos(a) * R); dummy.scale.setScalar(0.04 + Math.sin(u * PI) * 0.13); dummy.updateMatrix(); puffs.current.setMatrixAt(i, dummy.matrix)
    }
    puffs.current.instanceMatrix.needsUpdate = true
  })
  return (
    <group>
      <mesh geometry={track} receiveShadow><meshStandardMaterial vertexColors roughness={0.6} /></mesh>
      {geos.map((g, i) => <mesh key={i} ref={(m) => { cars.current[i] = m }} geometry={g} castShadow><meshStandardMaterial vertexColors roughness={0.35} /></mesh>)}
      <instancedMesh ref={puffs} args={[undefined, undefined, 7]} frustumCulled={false}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#fff1df" roughness={1} /></instancedMesh>
    </group>
  )
}

// Folded paper planes gliding round the top of the tower.
const plane = new THREE.Object3D(), colour = new THREE.Color()
export function Planes({ count = 18 }) {
  const ref = useRef()
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), n = [0, 0, 0.5], l = [-0.34, 0.06, -0.4], r = [0.34, 0.06, -0.4], a = [-0.05, 0.05, -0.4], b = [0.05, 0.05, -0.4], k = [0, -0.15, -0.36]
    g.setAttribute('position', new THREE.Float32BufferAttribute([n, l, a, n, b, r, n, a, k, n, k, b].flat(), 3)); g.computeVertexNormals()
    return g
  }, [])
  useLayoutEffect(() => { for (let i = 0; i < count; i++) ref.current.setColorAt(i, colour.set(['#fff1df', '#ffd9a0', '#ffb27a', '#bfe6e8'][i % 4])) }, [count])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * (useApp.getState().calm ? 0.06 : 0.17) + 10
    for (let i = 0; i < count; i++) {
      const o = i * 2.39996, dir = i % 3 ? 1 : -1
      const at = (u) => { const a = o + u * dir * (1 + (i % 4) * 0.16), r = 4.3 + Math.sin(u * 0.8 + o) * 1.7 + (i % 5) * 0.3; return [Math.sin(a) * r, 17.4 + Math.sin(u * 1.4 + o * 2) * 1.2, Math.cos(a) * r] }
      plane.position.set(...at(t)); plane.scale.setScalar(0.85); plane.lookAt(...at(t + 0.05)); plane.rotateZ(Math.sin(t * 2 + o) * 0.35 + dir * 0.35); plane.updateMatrix()
      ref.current.setMatrixAt(i, plane.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[geo, undefined, count]} frustumCulled={false}><meshStandardMaterial side={THREE.DoubleSide} roughness={0.8} emissive="#ffb27a" emissiveIntensity={0.12} /></instancedMesh>
}
