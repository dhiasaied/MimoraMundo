import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Friend from './Friend'
import Letters from './Letters'
import { paint } from '../lib/geometry'
import { rng } from '../lib/noise'
import { world } from '../lib/world'
import { useApp } from '../lib/store'

const damp = THREE.MathUtils.damp, easeOut = (k) => 1 - Math.pow(1 - k, 3)
const CYCLE = ['happy', 'wink', 'wow', 'calm', 'grumpy', 'sad']

// Concentric toy rings behind the boy, echoing the loader.
function Dial() {
  const rings = useRef([])
  const geos = useMemo(() => {
    const r = rng(21), cols = ['#14414b', '#1a4d58', '#14414b', '#2a4560', '#1a4d58', '#e88d52', '#39a3a6', '#7d62bf']
    return [1.35, 1.75, 2.15, 2.55, 2.95].map((rad) => {
      const parts = []
      let a = r() * 2
      const end = a + Math.PI * 2 - 0.25
      while (a < end) {
        const len = Math.min(0.16 + r() * 0.75, end - a)
        const c = r() > 0.87 ? cols[5 + Math.floor(r() * 3)] : cols[Math.floor(r() * 5)]
        const s = new THREE.Shape()
        s.absarc(0, 0, rad + 0.14, 0, len, false); s.absarc(0, 0, rad - 0.14, len, 0, true); s.closePath()
        parts.push([new THREE.ExtrudeGeometry(s, { depth: 0.06 + r() * 0.1, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 14 }), c, [0, 0, 0], [0, 0, a]])
        a += len + 0.09 + (r() > 0.7 ? 0.25 : 0)
      }
      return paint(parts)
    })
  }, [])
  const ticks = useMemo(() => {
    const parts = []
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2, L = i % 8 ? 0.07 : 0.17
      parts.push([new THREE.BoxGeometry(0.018, L, 0.018), '#ffb27a', [Math.sin(a) * 3.3, Math.cos(a) * 3.3, 0], [0, 0, -a]])
    }
    return paint(parts)
  }, [])
  useFrame((_, dt) => {
    const k = useApp.getState().calm ? 0.2 : 1
    rings.current.forEach((m, i) => {
      // the rings arrive one behind the other, then lean with the pointer like a gyroscope
      const p = easeOut(THREE.MathUtils.clamp((world.intro * 1.7 - i * 0.13) / 0.8, 0, 1)), lean = k * (0.05 + i * 0.035)
      m.rotation.z += dt * (0.05 * (1 + i * 0.2) + (1 - p) * 2.2) * k * (i % 2 ? -1 : 1)
      m.rotation.x = damp(m.rotation.x, -world.pointer.y * lean, 3, dt); m.rotation.y = damp(m.rotation.y, world.pointer.x * lean, 3, dt)
      m.position.z = (1 - p) * -3 + world.t * world.t * (0.25 + i * 0.22); m.scale.setScalar(0.2 + p * 0.8)
    })
  })
  return (
    <group position={[0, 1.5, -1.9]}>
      {geos.map((g, i) => <mesh key={i} ref={(m) => (rings.current[i] = m)} geometry={g}><meshStandardMaterial vertexColors roughness={0.5} /></mesh>)}
      <mesh geometry={ticks}><meshBasicMaterial vertexColors /></mesh>
    </group>
  )
}

const top = (tall) => ({ w: 0.9, y: tall ? 0.56 : 0.58 }), bottom = (tall) => ({ w: 0.78, y: tall ? -0.36 : -0.37 })

export default function Hero() {
  const group = useRef(), boy = useRef()
  const [face, setFace] = useState(0)
  useFrame((_, dt) => {
    const app = useApp.getState()
    if (app.entered) world.intro = Math.min(1, world.intro + Math.min(dt, 0.05) * (app.calm ? 1 : 0.5))
    const on = world.mode === 'home' && world.t < 2.9
    group.current.visible = on
    if (on) boy.current.position.y = -1.7 * (1 - easeOut(THREE.MathUtils.clamp((world.intro - 0.05) / 0.45, 0, 1)))
  })
  return (
    <group ref={group} position-y={60}>
      {/* the hero camera sits on the +z side */}
      <Dial />
      <Letters word="MIMORA" z={-0.95} place={top} />
      <group ref={boy}><Friend kind="kid" face={CYCLE[face]} detail={1.9} gloss look={1} onClick={() => setFace((face + 1) % CYCLE.length)} /></group>
      <Letters word="MUNDO" z={0.75} place={bottom} seed={6} order={5} />
    </group>
  )
}
