import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import gsap from 'gsap'
import * as THREE from 'three'
import Friend from './Friend'
import { paint, markGeometry } from '../lib/geometry'
import { glowTexture, matTexture } from '../lib/textures'
import { note } from '../lib/audio'
import { point, unpoint } from '../lib/cursor'
import { world } from '../lib/world'
import { useApp } from '../lib/store'
import { usePlay } from '../lib/play'

const PI = Math.PI
const active = () => world.mode === 'playroom'
const hand = {
  onPointerOver: () => { if (active()) point('Play') },
  onPointerOut: unpoint,
}
// Tapping anything at a station first brings the camera there.
const go = (id) => (e) => {
  if (!active() || e.delta > 8) return
  e.stopPropagation()
  if (useApp.getState().spot !== id) useApp.getState().set({ spot: id })
}

function starShape(r) {
  const s = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2 + PI / 2, d = i % 2 ? r * 0.48 : r
    i ? s.lineTo(Math.cos(a) * d, Math.sin(a) * d) : s.moveTo(Math.cos(a) * d, Math.sin(a) * d)
  }
  s.closePath()
  return s
}

// Walls, window, shelf and everything else that never moves, merged into one mesh.
function roomGeometry() {
  const box = (...a) => new THREE.BoxGeometry(...a), up = [PI / 2, 0, 0], side = [0, PI / 2, 0]
  const cream = '#f3e3cc', wood = '#b4713f', wood2 = '#c98850'
  const cols = ['#d9574d', '#f0a13c', '#f3cf5b', '#6db35c', '#4f7fd0', '#8d6bcf', '#e88bb0']
  const parts = [
    [box(9.8, 0.4, 9.8), wood, [0, -0.22, 0]],
    [box(0.3, 5.4, 9.8), '#2e7682', [-4.75, 2.5, 0]], [box(9.8, 5.4, 0.3), '#35838f', [0, 2.5, -4.75]],
    [box(0.1, 0.3, 9.4), cream, [-4.56, 0.15, 0]], [box(9.4, 0.3, 0.1), cream, [0, 0.15, -4.56]],
    [box(2.3, 2.2, 0.16), cream, [2.5, 3.2, -4.56]], [box(1.95, 1.85, 0.06), '#1d2856', [2.5, 3.2, -4.47]],
    [box(0.1, 1.85, 0.1), cream, [2.5, 3.2, -4.44]], [box(1.95, 0.1, 0.1), cream, [2.5, 3.2, -4.44]],
    [new THREE.SphereGeometry(0.24, 18, 12), '#ffe4b0', [2.98, 3.68, -4.46], [0, 0, 0], [1, 1, 0.2]],
    [box(3.6, 0.1, 0.8), wood2, [2.5, 1.62, -4.15]], [box(3.6, 0.1, 0.8), wood2, [2.5, 0.85, -4.15]],
  ]
  for (const x of [0.75, 1.95, 3.1, 4.25]) parts.push([box(0.1, 1.65, 0.8), wood, [x, 0.82, -4.15]])
  for (let i = 0; i < 6; i++) parts.push([new THREE.TorusGeometry(1.35 - i * 0.16, 0.085, 8, 40, PI), cols[i], [-4.56, 2.75, 1.6], side])
  const star = new THREE.ExtrudeGeometry(starShape(0.26), { depth: 0.06, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 })
  for (const [x, y, c, s] of [[-0.9, 4.2, 2, 1.1], [0.3, 3.5, 0, 0.9], [-1.8, 3.6, 5, 0.8], [4.1, 4.3, 2, 0.8]]) parts.push([star, cols[c], [x, y, -4.55], [0, 0, x], s])
  parts.push([star, cols[2], [-4.55, 4.3, 3.6], side], [star, cols[6], [-4.55, 2.2, 3.7], [0, PI / 2, 0.3], 0.9])
  // toys on the shelf
  for (let i = 0; i < 6; i++) parts.push([box(0.13, 0.5 + (i % 3) * 0.05, 0.45), cols[i], [0.92 + i * 0.15, 1.16, -4.1]])
  for (let i = 0; i < 3; i++) parts.push([box(0.3, 0.3, 0.3), cols[(i + 2) % 7], [2.2 + i * 0.34, 1.06, -4.1], [0, i, 0]])
  for (let i = 0; i < 4; i++) parts.push([new THREE.TorusGeometry(0.24 - i * 0.04, 0.09, 8, 20), cols[i + 1], [2.5, 0.2 + i * 0.16, -4.05], up])
  parts.push(
    [new THREE.SphereGeometry(0.27, 18, 12), '#39a3a6', [3.7, 1.18, -4.1]], [new THREE.SphereGeometry(0.3, 18, 12), '#e2665a', [1.3, 0.38, -4.05]],
    [markGeometry(0.4, 0.06, 8), '#e88d52', [2.5, 1.98, -4.15], [0, 0, 0], 0.5],
    // platform, rugs and cushions
    [new THREE.CylinderGeometry(1.2, 1.3, 0.34, 48), cream, [0, 0.17, -0.7]], [new THREE.TorusGeometry(1.22, 0.07, 8, 60), '#e88d52', [0, 0.32, -0.7], up],
    [new THREE.CylinderGeometry(1.75, 1.75, 0.05, 48), '#7d62bf', [-2.4, 0.03, 2.6]], [new THREE.CylinderGeometry(1.45, 1.45, 0.06, 48), '#ffd9a0', [-2.4, 0.035, 2.6]],
  )
  const cushion = new THREE.SphereGeometry(0.5, 20, 14)
  parts.push([cushion, '#39a3a6', [-1.0, 0.25, -3.9], [0, 0.4, 0.2], [1.1, 0.5, 1]], [cushion, '#e88bb0', [-4.0, 0.25, -0.75], [0.1, 0, 0], [1.1, 0.5, 1]])
  return paint(parts)
}

const SHAPES = ['circle', 'square', 'triangle', 'star']
const HOMES = [[-0.62, -0.32], [0.02, -0.32], [-0.62, 0.36], [0.02, 0.36]]
const STARTS = [[0.95, 0.62], [0.95, -0.02], [1.0, -0.62], [-1.2, 0.05]]
const SHAPE_COLORS = ['#f3cf5b', '#4f7fd0', '#6db35c', '#d9574d']

function toyShape(kind, r) {
  if (kind === 'star') return starShape(r * 1.25)
  const s = new THREE.Shape()
  if (kind === 'circle') { s.absarc(0, 0, r, 0, PI * 2); return s }
  const n = kind === 'square' ? 4 : 3, off = n === 4 ? PI / 4 : PI / 2
  for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + off, x = Math.cos(a) * r * 1.22, y = Math.sin(a) * r * 1.22; i ? s.lineTo(x, y) : s.moveTo(x, y) }
  s.closePath()
  return s
}

function ShapeTable() {
  const geo = useMemo(() => SHAPES.map((k) => [
    new THREE.ExtrudeGeometry(toyShape(k, 0.25), { depth: 0.16, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 24 }).rotateX(-PI / 2),
    new THREE.ShapeGeometry(toyShape(k, 0.31), 24).rotateX(-PI / 2),
  ]), [])
  const blocks = useRef([]), first = useRef(true)
  const placed = usePlay((s) => s.placed), prev = useRef(placed)
  // the buttons on screen and the blocks themselves share the same state, so either one moves a block
  useEffect(() => {
    if (first.current) { first.current = false; return }
    placed.forEach((on, i) => {
      if (on === prev.current[i]) return
      const m = blocks.current[i], to = on ? HOMES[i] : STARTS[i]
      gsap.killTweensOf([m.position, m.rotation])
      gsap.to(m.position, { x: to[0], z: to[1], duration: 0.9, ease: 'power2.inOut' })
      gsap.to(m.position, { y: 1.55, duration: 0.45, ease: 'power2.out' })
      gsap.to(m.position, { y: on ? 0.9 : 0.86, duration: 0.45, delay: 0.45, ease: 'power2.in' })
      gsap.to(m.rotation, { y: on ? 0 : 0.5 + i, duration: 0.9 })
      if (on && useApp.getState().sound) setTimeout(() => note(i * 2), 850)
    })
    prev.current = placed
  }, [placed])
  const tap = (i) => (e) => {
    if (!active() || e.delta > 8) return
    e.stopPropagation()
    if (useApp.getState().spot !== 'shapes') useApp.getState().set({ spot: 'shapes' })
    else usePlay.getState().toggle(i)
  }
  return (
    <group position={[2.5, 0, 2.1]} onClick={go('shapes')}>
      <RoundedBox args={[3, 0.16, 2.1]} radius={0.08} position-y={0.75} castShadow receiveShadow><meshStandardMaterial color="#d79a63" roughness={0.6} /></RoundedBox>
      {[[-1.25, -0.8], [1.25, -0.8], [-1.25, 0.8], [1.25, 0.8]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.36, z]} castShadow><cylinderGeometry args={[0.09, 0.07, 0.72, 12]} /><meshStandardMaterial color="#b4713f" /></mesh>
      ))}
      <RoundedBox args={[1.45, 0.07, 1.5]} radius={0.03} position={[-0.3, 0.855, 0.02]} receiveShadow><meshStandardMaterial color="#f3e3cc" roughness={0.6} /></RoundedBox>
      {SHAPES.map((k, i) => (
        <group key={k}>
          <mesh geometry={geo[i][1]} position={[HOMES[i][0], 0.894, HOMES[i][1]]}><meshStandardMaterial color="#8a5a35" roughness={0.9} /></mesh>
          <mesh ref={(m) => { if (m && !m.userData.set) { m.userData.set = true; m.position.set(STARTS[i][0], 0.86, STARTS[i][1]); m.rotation.y = 0.5 + i } blocks.current[i] = m }}
            geometry={geo[i][0]} castShadow onClick={tap(i)} {...hand}><meshStandardMaterial color={SHAPE_COLORS[i]} roughness={0.4} /></mesh>
        </group>
      ))}
    </group>
  )
}

function Tent() {
  const orb = useRef(), light = useRef(), glow = useRef()
  const [cloth, poles] = useMemo(() => {
    const cloth = [], poles = [], n = 6, R = 1.6, top = 3.5
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + 0.97, b = a + (PI * 2) / n
      const foot = new THREE.Vector3(Math.sin(a) * R, 0, Math.cos(a) * R), tip = new THREE.Vector3(0, top, 0).addScaledVector(new THREE.Vector3().subVectors(new THREE.Vector3(0, top, 0), foot).normalize(), 0.5)
      const curve = new THREE.LineCurve3(foot, tip)
      poles.push([new THREE.TubeGeometry(curve, 1, 0.05, 8), '#b4713f'])
      if (i === n - 1) continue // the doorway
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute([foot.x, 0, foot.z, Math.sin(b) * R, 0, Math.cos(b) * R, 0, top, 0], 3))
      g.computeVertexNormals()
      cloth.push([g, i % 2 ? '#f7ead7' : '#f2c9a0'])
    }
    return [paint(cloth), paint(poles)]
  }, [])
  useFrame(({ clock }) => {
    if (!active()) return
    // four seconds in, six seconds out
    const p = clock.elapsedTime % 10, phase = p < 4 ? 'in' : 'out'
    const k = p < 4 ? 0.5 - 0.5 * Math.cos((p / 4) * PI) : 0.5 + 0.5 * Math.cos(((p - 4) / 6) * PI)
    if (usePlay.getState().phase !== phase) usePlay.setState({ phase })
    orb.current.scale.setScalar(0.55 + k * 0.55)
    light.current.intensity = 3 + k * 9
    glow.current.scale.setScalar(1.8 + k * 2)
    glow.current.material.opacity = 0.35 + k * 0.4
  })
  return (
    <group position={[-2.9, 0, -2.6]} onClick={go('calm')} {...hand}>
      <mesh geometry={cloth} castShadow><meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.9} /></mesh>
      <mesh geometry={poles} castShadow><meshStandardMaterial vertexColors roughness={0.7} /></mesh>
      <mesh position-y={0.06}><cylinderGeometry args={[1.35, 1.35, 0.12, 40]} /><meshStandardMaterial color="#8f7fb8" roughness={0.95} /></mesh>
      <mesh ref={orb} position={[0, 1, 0]}><sphereGeometry args={[0.42, 32, 24]} /><meshBasicMaterial color="#ffd3a1" toneMapped={false} /></mesh>
      <sprite ref={glow} position={[0.1, 1, 0.2]}><spriteMaterial map={glowTexture()} color="#ff9d55" transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      <pointLight ref={light} position={[0.3, 1.2, 0.4]} color="#ffa869" distance={6} decay={1.5} />
    </group>
  )
}

const BARS = ['#d9574d', '#f0843c', '#f3b84b', '#f3dc5b', '#6db35c', '#3a9fb0', '#4f7fd0', '#8d6bcf']
function Xylophone() {
  const bars = useRef([])
  const hit = (i) => (e) => {
    if (!active() || e.delta > 8) return
    e.stopPropagation()
    if (useApp.getState().spot !== 'music') { useApp.getState().set({ spot: 'music' }); return }
    note(i) // tapping a bar is itself the request for sound
    gsap.fromTo(bars.current[i].position, { y: 0.36 }, { y: 0.46, duration: 0.7, ease: 'elastic.out(1.4,.3)' })
  }
  return (
    <group position={[-2.4, 0.05, 2.6]} rotation-y={0.1} onClick={go('music')}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.28, s * 0.36]} rotation-y={s * 0.08} castShadow><boxGeometry args={[2.5, 0.24, 0.12]} /><meshStandardMaterial color="#b4713f" roughness={0.6} /></mesh>
      ))}
      {BARS.map((c, i) => (
        <group key={c} ref={(m) => { bars.current[i] = m }} position={[-1.1 + i * 0.315, 0.46, 0]} onClick={hit(i)} {...hand}>
          <RoundedBox args={[0.27, 0.09, 1.5 - i * 0.085]} radius={0.04} castShadow><meshStandardMaterial color={c} roughness={0.3} /></RoundedBox>
          {[-0.36, 0.36].map((z) => <mesh key={z} position={[0, 0.055, z]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color="#fff1df" /></mesh>)}
        </group>
      ))}
      <mesh position={[0.9, 0.12, 1.1]} rotation={[0, 0.5, PI / 2]} castShadow><cylinderGeometry args={[0.035, 0.035, 1, 8]} /><meshStandardMaterial color="#d79a63" /></mesh>
      <mesh position={[0.46, 0.12, 1.34]} castShadow><sphereGeometry args={[0.11, 18, 14]} /><meshStandardMaterial color="#d9574d" roughness={0.4} /></mesh>
    </group>
  )
}

export default function Playroom() {
  const geo = useMemo(roomGeometry, [])
  const mat = useMemo(() => { const t = matTexture(); t.repeat.set(1.5, 1.5); return t }, [])
  const face = usePlay((s) => s.face), done = usePlay((s) => s.placed.every(Boolean))
  return (
    <group position-y={200}>
      <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.7} /></mesh>
      <mesh rotation-x={-PI / 2} position-y={-0.012} receiveShadow>
        <planeGeometry args={[9.5, 9.5]} /><meshStandardMaterial map={mat} roughness={0.9} emissive="#ffffff" emissiveMap={mat} emissiveIntensity={0.25} />
      </mesh>
      <Friend kind="kid" face={face} detail={1.3} gloss look={0.8} shadow position={[0, 0.34, -0.7]} rotation-y={0.35} onClick={go('feelings')} />
      <Friend kind="puffs" face={done ? 'wow' : 'happy'} seed={2} look={0.4} shadow scale={0.78} position={[2.5, 0, 0.1]} onClick={go('shapes')} />
      <Friend kind="bob" face="calm" seed={5} look={0.2} shadow scale={0.78} position={[-1.15, 0, -2.9]} rotation-y={0.7} onClick={go('calm')} />
      <ShapeTable />
      <Tent />
      <Xylophone />
    </group>
  )
}
