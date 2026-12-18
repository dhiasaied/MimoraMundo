import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import CameraRig from './CameraRig'
import Lights from './Lights'
import Hero from './Hero'
import Tower from './Tower'
import Sky from './Sky'
import Portal from './Portal'
import Dome from './Dome'
import Screens from './Screens'
import Gallery from './Gallery'
import Streaks from './Streaks'
import Playroom from './Playroom'
import Swarm from './Swarm'
import Stars from './Stars'
import Effects from './Effects'
import Crew from './Crew'
import { Planes } from './Traffic'
import { OUT } from '../data/story'
import { HalfFloatType, NeutralToneMapping, WebGLRenderTarget } from 'three'
import { world } from '../lib/world'
import { useApp } from '../lib/store'

// Only the part of the world the camera can see is drawn.
function Sections() {
  const tower = useRef(), dome = useRef(), streaks = useRef(), play = useRef()
  useFrame(({ scene }) => {
    const { t, mode } = world, home = mode === 'home', inside = home && t > 3.3 && t < OUT + 0.9
    tower.current.visible = mode === 'about' || inside
    dome.current.visible = mode === 'about' || (inside && t < 13.2)
    streaks.current.visible = mode === 'videos' || (home && t > OUT + 0.6)
    play.current.visible = mode === 'playroom'
    scene.fog.near = mode === 'playroom' ? 60 : 12; scene.fog.far = mode === 'playroom' ? 120 : 44
  })
  return (
    <>
      <Hero />
      <Sky />
      <Portal />
      <group ref={tower}><Tower /><Screens /><Gallery /><Planes /></group>
      <group ref={dome}><Dome /></group>
      <group ref={streaks}><Streaks /><Crew /></group>
      <Swarm />
      <Stars />
      <group ref={play}><Playroom /></group>
    </>
  )
}

// Compile every shader and draw everything once behind the loader, then let the visitor in.
// The lens effects draw into a texture first, so the shaders are prepared for that case.
function Warmup() {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    const target = new WebGLRenderTarget(32, 32, { type: HalfFloatType })
    const withAll = (fn) => {
      const hidden = [], culled = []
      scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true } if (o.frustumCulled) { culled.push(o); o.frustumCulled = false } })
      gl.setRenderTarget(target)
      const out = fn()
      gl.setRenderTarget(null)
      hidden.forEach((o) => { o.visible = false }); culled.forEach((o) => { o.frustumCulled = true })
      return out
    }
    let live = true
    Promise.race([withAll(() => gl.compileAsync(scene, camera)), new Promise((r) => setTimeout(r, 12000))]).finally(() => {
      if (!live) return
      withAll(() => gl.render(scene, camera))
      target.dispose()
      useApp.getState().set({ ready: true })
    })
    return () => { live = false }
  }, [gl, scene, camera])
  return null
}

export default function Stage() {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, 1.5)), [fx, setFx] = useState(true)
  // a slow device loses some sharpness first, then the lens effects, then a little more sharpness
  const ease = () => { if (dpr > 0.9) setDpr((d) => Math.max(0.85, d - 0.2)); else if (fx) setFx(false); else setDpr((d) => Math.max(0.7, d - 0.15)) }
  return (
    <div className="stage" aria-hidden="true">
      <Canvas shadows="percentage" dpr={dpr} camera={{ fov: 40, near: 0.1, far: 260 }} gl={{ antialias: true, toneMapping: NeutralToneMapping, powerPreference: 'high-performance' }}
        onCreated={(s) => { if (import.meta.env.DEV) window.__r3f = s }}>
        <color attach="background" args={['#06181d']} />
        <fog attach="fog" args={['#06181d', 12, 44]} />
        <PerformanceMonitor onDecline={ease} flipflops={6} bounds={() => [38, 58]}>
          <CameraRig />
          <Lights />
          <Suspense fallback={null}>
            <Sections />
            <Warmup />
          </Suspense>
          {fx && <Effects />}
        </PerformanceMonitor>
      </Canvas>
    </div>
  )
}
