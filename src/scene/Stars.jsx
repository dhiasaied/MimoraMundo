import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { stars, visible } from '../data/stars'
import { glowTexture } from '../lib/textures'
import { useApp } from '../lib/store'
import { world } from '../lib/world'
import { point, unpoint } from '../lib/cursor'

function Star({ s, i, geo }) {
  const g = useRef(), glow = useRef(), gone = useRef(0)
  useFrame(({ clock }, dt) => {
    const { stars: got, calm } = useApp.getState(), taken = got.includes(s.id), t = clock.elapsedTime + i
    gone.current = taken ? Math.min(1, gone.current + dt * 1.1) : 0
    const k = gone.current
    g.current.visible = k < 1 && visible(s, world.mode, world.t) && (s.id !== 'hero' || world.intro > 0.9)
    if (!g.current.visible) return
    // caught: one quick spin upwards, then only light is left
    g.current.position.set(s.pos[0], s.pos[1] + Math.sin(t * 1.3) * 0.05 + k * k * 1.2 * s.s, s.pos[2])
    g.current.children[0].rotation.y = Math.sin(t * (calm ? 0.5 : 1.1)) * 0.8 + k * 16
    g.current.children[0].scale.setScalar(s.s * (1 + Math.sin(k * Math.PI) * 0.7) * (1 - k * k))
    glow.current.scale.setScalar(s.s * (1.1 + Math.sin(t * 2) * 0.12 + k * 4))
    glow.current.material.opacity = 0.6 * (1 - k)
  })
  return (
    <group ref={g}>
      <mesh geometry={geo}><meshPhysicalMaterial color="#ffd166" emissive="#ff9d2e" emissiveIntensity={0.75} roughness={0.25} clearcoat={1} /></mesh>
      <sprite ref={glow}><spriteMaterial map={glowTexture()} color="#ffb347" transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      <mesh scale={s.s} onClick={(e) => { if (!g.current.visible || e.delta > 8 || useApp.getState().open) return; e.stopPropagation(); unpoint(); useApp.getState().catchStar(s.id) }}
        onPointerOver={(e) => { if (g.current.visible) { e.stopPropagation(); point('Catch it') } }} onPointerOut={unpoint}>
        <sphereGeometry args={[0.36, 10, 8]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

export default function Stars() {
  const geo = useMemo(() => {
    const s = new THREE.Shape()
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, d = i % 2 ? 0.115 : 0.22; i ? s.lineTo(Math.cos(a) * d, Math.sin(a) * d) : s.moveTo(Math.cos(a) * d, Math.sin(a) * d) }
    s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelSize: 0.035, bevelThickness: 0.045, bevelSegments: 4 }).translate(0, 0, -0.025)
  }, [])
  return stars.map((s, i) => <Star key={s.id} s={s} i={i} geo={geo} />)
}
