import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Friend from './Friend'
import { Train } from './Traffic'
import { globeTexture, glowTexture } from '../lib/textures'
import { markGeometry, paint } from '../lib/geometry'
import { rng } from '../lib/noise'
import { world } from '../lib/world'
import { useApp } from '../lib/store'

const CAST = [
  ['kid', 'kid', 'happy'], ['puffs', 'puffs', 'wow'], ['beanie', 'beanie', 'grumpy'], ['bob', 'bob', 'calm'],
  ['kid', 'teal', 'wink'], ['puffs', 'violet', 'happy'], ['bob', 'coral', 'happy'], ['beanie', 'teal', 'calm'],
]

const noiseGLSL = `
  varying vec3 vP, vW; uniform float uOpen, uTime;
  float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`

// The toy globe in the middle of the floor. Holding the button melts its shell and lets the toys out.
function Globe() {
  const mesh = useRef()
  const uniforms = useMemo(() => ({ uOpen: { value: 0 }, uTime: { value: 0 } }), [])
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ map: globeTexture(), roughness: 0.5, side: THREE.DoubleSide })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms)
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vP, vW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vW = mat3(modelMatrix)*position;')
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>\n${noiseGLSL}`)
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          float edge = n3(vP*1.6+uTime*.15)*.55 + n3(vP*4.)*.2 + (1.-vW.y/3.)*.42 - uOpen*1.35 + .02;
          if(uOpen>.001 && edge<0.) discard;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          if(uOpen>.001) totalEmissiveRadiance += vec3(1.,.5,.2)*smoothstep(.09,0.,edge)*3.;
          if(!gl_FrontFacing){ diffuseColor.rgb = vec3(.35,.14,.06); totalEmissiveRadiance += vec3(.28,.1,.03); }`)
    }
    return m
  }, [uniforms])
  useFrame((_, dt) => {
    mesh.current.rotation.y += dt * (useApp.getState().calm ? 0.03 : 0.09)
    uniforms.uOpen.value = world.hold
    uniforms.uTime.value += dt
  })
  // tipped over, so the continents roll past instead of the icy pole
  return <group position-y={-0.9} rotation={[1.15, 0, 0.35]}><mesh ref={mesh} material={mat}><sphereGeometry args={[3, 72, 48]} /></mesh></group>
}

function Toys() {
  const refs = useRef([])
  const toys = useMemo(() => {
    const r = rng(33), cols = ['#d9574d', '#f0a13c', '#f3cf5b', '#6db35c', '#3a9fb0', '#4f7fd0', '#8d6bcf', '#e88bb0']
    const star = new THREE.Shape()
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, d = i % 2 ? 0.17 : 0.36; i ? star.lineTo(Math.cos(a) * d, Math.sin(a) * d) : star.moveTo(d, 0) }
    star.closePath()
    const geos = [
      new THREE.BoxGeometry(0.46, 0.46, 0.46), new THREE.SphereGeometry(0.28, 20, 14), new THREE.TorusGeometry(0.26, 0.12, 12, 28),
      new THREE.ExtrudeGeometry(star, { depth: 0.12, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }),
      markGeometry(0.4, 0.06, 8).scale(0.36, 0.36, 0.36), new THREE.ConeGeometry(0.3, 0.5, 3),
    ]
    return Array.from({ length: 22 }, (_, i) => ({
      g: geos[i % 6], c: cols[Math.floor(r() * 8)], a: r() * 6.28, rad: 2 + r() * 2.6, y: 1.6 + r() * 4.4,
      sp: 0.1 + r() * 0.16, d: r() * 0.35, s: 0.8 + r() * 0.7, rx: r() * 6,
    }))
  }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    toys.forEach((o, i) => {
      const m = refs.current[i], k = THREE.MathUtils.smootherstep(world.hold, o.d, o.d + 0.65)
      m.visible = k > 0.002
      if (!m.visible) return
      const a = o.a + t * o.sp + (1 - k) * 2
      m.position.set(Math.sin(a) * o.rad * k, THREE.MathUtils.lerp(0.2, o.y, k) + Math.sin(t * 0.8 + o.rx) * 0.12, Math.cos(a) * o.rad * k)
      m.rotation.set(o.rx + t * 0.4, t * 0.3 + o.a, 0)
      m.scale.setScalar(o.s * k)
    })
  })
  return toys.map((o, i) => (
    <mesh key={i} ref={(m) => { refs.current[i] = m }} geometry={o.g} castShadow><meshStandardMaterial color={o.c} roughness={0.42} /></mesh>
  ))
}

export default function Dome() {
  const boy = useRef(), well = useRef(), logo = useRef(), halo = useRef(), light = useRef()
  const geo = useMemo(() => markGeometry(0.46, 0.09, 24), [])
  const base = useMemo(() => paint([
    [new THREE.TorusGeometry(3.15, 0.2, 12, 80), '#b4713f', [0, 0.12, 0], [Math.PI / 2, 0, 0]],
    [new THREE.CylinderGeometry(3.6, 3.75, 0.14, 80), '#2b5d68', [0, 0.03, 0]],
  ]), [])
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime, app = useApp.getState(), home = world.mode === 'home'
    // the meter fills while pressed and drains unless it reached the top
    const goal = world.holding || app.domeOpen ? 1 : 0
    world.hold = goal > world.hold ? Math.min(1, world.hold + dt * 0.62) : THREE.MathUtils.damp(world.hold, goal, 2.2, dt)
    if (world.hold >= 1 && world.holding && !app.domeOpen) app.set({ domeOpen: true })
    const s = home ? world.logo : 1
    logo.current.visible = s > 0.01
    logo.current.scale.setScalar(1.12 * s)
    logo.current.position.y = 3.95 + Math.sin(t * 0.9) * 0.1
    logo.current.rotation.y = Math.sin(t * 0.45) * 0.45 + world.pointer.x * 0.25 + (home ? 0 : 2.7)
    halo.current.material.opacity = (0.3 + world.hold * 0.4) * Math.max(s, 0.3)
    light.current.intensity = home ? 13 + world.hold * 40 : 7
    const k = THREE.MathUtils.smootherstep(world.hold, 0.3, 1)
    boy.current.visible = well.current.visible = world.hold > 0.02
    boy.current.position.y = THREE.MathUtils.lerp(-2.7, 0.12, k)
    boy.current.rotation.y = (1 - k) * 4
    well.current.material.opacity = world.hold
  })
  return (
    <group>
      <mesh geometry={base} receiveShadow><meshStandardMaterial vertexColors roughness={0.6} /></mesh>
      <mesh position-y={0.2} rotation-x={-Math.PI / 2}><torusGeometry args={[3.36, 0.03, 6, 90]} /><meshBasicMaterial color="#ffc894" toneMapped={false} /></mesh>
      <Globe />
      <Toys />
      <Train />
      <mesh ref={well} position-y={0.16} rotation-x={-Math.PI / 2}><circleGeometry args={[3, 64]} /><meshBasicMaterial map={glowTexture()} color="#ffa45c" transparent depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      <group ref={boy}><Friend kind="kid" face="wow" detail={1.3} gloss shadow look={0.8} scale={1.08} /></group>
      <group ref={logo}>
        <mesh geometry={geo} castShadow>
          <meshPhysicalMaterial color="#ff9d5c" emissive="#ff7a35" emissiveIntensity={0.22} roughness={0.3} clearcoat={1} clearcoatRoughness={0.15} />
        </mesh>
        <mesh position-y={0.93} castShadow>
          <sphereGeometry args={[0.22, 28, 20]} />
          <meshPhysicalMaterial color="#fff1df" emissive="#ffd9b0" emissiveIntensity={0.3} roughness={0.3} clearcoat={1} />
        </mesh>
      </group>
      <sprite ref={halo} position={[0, 2.6, 0]} scale={10}>
        <spriteMaterial map={glowTexture()} color="#ff8a45" transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.3} />
      </sprite>
      <pointLight ref={light} position={[0, 3, 0]} color="#ffa869" distance={12} decay={1.6} intensity={26} />
      {CAST.map(([kind, pal, face], i) => {
        const a = ((i + 0.5) / CAST.length) * Math.PI * 2
        return (
          <Friend key={i} kind={kind} palette={pal} face={face} seed={i} detail={0.8} shadow headTilt={-0.12}
            position={[Math.sin(a) * 5.9, 0, Math.cos(a) * 5.9]} rotation-y={a + Math.PI} />
        )
      })}
    </group>
  )
}
