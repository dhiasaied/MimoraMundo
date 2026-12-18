import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import data from '../data/letters.json'
import { useApp } from '../lib/store'
import { world } from '../lib/world'

const font = new FontLoader().parse(data), damp = THREE.MathUtils.damp
const HOT = ['#ff9a62', '#ffd166', '#5cc3c6', '#b79df0', '#ff8a7e', '#8fd07c'], cream = new THREE.Color('#fff1df')

function build(word) {
  let x = 0
  const list = [...word].map((c) => {
    const g = new THREE.ExtrudeGeometry(font.generateShapes(c, 1), { depth: 0.2, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.05, bevelSegments: 5, curveSegments: 14 })
    const w = data.glyphs[c].ha / data.resolution
    g.translate(-w / 2, -0.35, -0.1)
    const o = { g, x: x + w / 2 }
    x += w - 0.015
    return o
  })
  list.forEach((o) => (o.x -= x / 2))
  return { list, width: x }
}

// A word made of heavy toy letters. They fly in one by one, tip over under the pointer, and scatter as you scroll away.
export default function Letters({ word, z, place, seed = 0, order }) {
  const { list, width } = useMemo(() => build(word), [word])
  const group = useRef(), refs = useRef([])
  const st = useMemo(() => list.map((_, i) => ({ in: 0, spin: 0, v: 0, heat: 0, hot: new THREE.Color(HOT[(i + seed) % HOT.length]) })), [list, seed])
  useFrame(({ camera, size, clock }, dt) => {
    if (world.mode !== 'home' || world.t > 2.9) return
    const aspect = size.width / size.height, tan = Math.tan((camera.fov * Math.PI) / 360), p = place(aspect < 1)
    const h = 2 * (4.5 - z) * tan
    group.current.scale.setScalar(Math.min((h * aspect * p.w) / width, h * 0.25))
    group.current.position.set(0, 1.5 + p.y * (4.5 - z) * tan, z)
    const t = clock.elapsedTime, calm = useApp.getState().calm, out = Math.max(0, world.t - 0.05)
    dt = Math.min(dt, 0.05)
    list.forEach((o, i) => {
      const m = refs.current[i], s = st[i], goal = world.intro > 0.12 + (i + seed) * 0.045 ? 1 : 0
      s.in = damp(s.in, goal, calm ? 8 : 5, dt)
      s.v += (-s.spin * 60 - s.v * 5) * dt; s.spin += s.v * dt
      s.heat = damp(s.heat, 0, 1.1, dt)
      const k = 1 - s.in, dir = o.x / width
      m.position.set(o.x + dir * out * 2.4, k * (seed ? -1.6 : 1.6) + (calm ? 0 : Math.sin(t * 0.9 + i * 0.8 + seed) * 0.014) + out * (seed ? -0.5 : 0.75) * (1 + (i % 3) * 0.5), out * out * (1.2 + (i % 2)) - k * 1.5)
      m.rotation.set(s.spin + k * 1.6 + out * 0.5 * (i % 2 ? 1 : -1), world.pointer.x * 0.12 + out * dir * 1.8, (calm ? 0 : Math.sin(t * 0.7 + i) * 0.012) + out * dir * -1.2)
      m.visible = s.in > 0.01
      m.material.color.copy(cream).lerp(s.hot, Math.min(1, s.heat))
    })
  })
  return (
    <group ref={group}>
      {list.map((o, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m }} geometry={o.g} renderOrder={order}
          onPointerOver={() => { if (world.t < 0.6) { st[i].v += useApp.getState().calm ? 1 : 7; st[i].heat = 1.6 } }}>
          <meshStandardMaterial color="#fff1df" roughness={0.22} emissive="#ffd9b8" emissiveIntensity={0.34} />
        </mesh>
      ))}
    </group>
  )
}
