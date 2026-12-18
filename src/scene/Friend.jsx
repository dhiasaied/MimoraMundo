import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { friendGeometry, LED } from '../lib/friendGeometry'
import { faceMaterial, setFace } from '../lib/face'
import { useApp } from '../lib/store'
import { world } from '../lib/world'
import { point, unpoint } from '../lib/cursor'

const plastic = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.02 })
const glossy = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.36, clearcoat: 0.8, clearcoatRoughness: 0.2 })
const damp = THREE.MathUtils.damp

// One character. `look` (0..1) is how strongly the head follows the pointer. A tap earns a little hop.
export default function Friend({ kind = 'kid', palette, face = 'happy', led, detail = 1, gloss, look = 0, headTilt = 0, seed = 0, onClick, shadow, ...props }) {
  const geo = useMemo(() => friendGeometry(kind, palette ?? kind, detail), [kind, palette, detail])
  const mat = useMemo(() => faceMaterial(led ?? LED[kind], face), []) // eslint-disable-line
  const body = useRef(), head = useRef(), all = useRef(), hop = useRef(0)
  useEffect(() => setFace(mat, face), [face, mat])
  useEffect(() => () => mat.dispose(), [mat])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime + seed * 3.7, calm = useApp.getState().calm ? 0.35 : 1, u = mat.uniforms
    u.uMix.value = Math.min(1, u.uMix.value + dt * 4)
    const b = (t * 0.8) % 4.2
    u.uBlink.value = b < 0.16 ? Math.sin((b / 0.16) * Math.PI) : 0
    const px = world.pointer.x * look, py = world.pointer.y * look
    head.current.rotation.y = damp(head.current.rotation.y, px * 0.6 + Math.sin(t * 0.5) * 0.07 * calm, 4, dt)
    head.current.rotation.x = damp(head.current.rotation.x, headTilt - py * 0.28 + Math.sin(t * 0.7) * 0.03 * calm, 4, dt)
    head.current.rotation.z = Math.sin(t * 0.43) * 0.05 * calm
    u.uShift.value.set(damp(u.uShift.value.x, px * 0.07, 5, dt), damp(u.uShift.value.y, py * 0.05, 5, dt))
    body.current.scale.y = 1 + Math.sin(t * 1.5) * 0.008 * calm
    if (hop.current > 0) {
      hop.current = Math.max(0, hop.current - dt * 1.35)
      const k = 1 - hop.current, air = Math.sin(Math.min(1, k / 0.72) * Math.PI), land = k > 0.72 ? Math.sin(((k - 0.72) / 0.28) * Math.PI) : 0
      all.current.position.y = Math.max(0, air) * 0.34 * calm
      all.current.scale.set(1 + land * 0.06, 1 - land * 0.09 + Math.max(0, air) * 0.03, 1 + land * 0.06)
      all.current.rotation.y = calm === 1 ? THREE.MathUtils.smootherstep(k, 0, 0.72) * Math.PI * 2 : 0
    }
  })
  const tap = onClick && ((e) => { onClick(e); if (e.delta <= 8 && !hop.current) hop.current = 1 })
  return (
    <group {...props} onClick={tap} onPointerOver={onClick && (() => point('Say hi'))} onPointerOut={onClick && unpoint}>
      <group ref={all}>
        <mesh ref={body} geometry={geo.body} material={gloss ? glossy : plastic} castShadow={shadow} />
        <group ref={head} position-y={1.18}>
          <mesh geometry={geo.head} material={gloss ? glossy : plastic} castShadow={shadow} />
          <mesh geometry={geo.visor} material={mat} />
        </group>
      </group>
    </group>
  )
}
