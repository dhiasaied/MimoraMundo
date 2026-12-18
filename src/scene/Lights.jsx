import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { world } from '../lib/world'

// The same five lights all the time (so shaders never recompile); only their strength changes.
const presets = {
  hero: { hemi: 0.4, spot: 0, key: 2.1, warm: 5.6, cool: 4.4, env: 0.5 },
  tower: { hemi: 1.2, spot: 3.4, key: 0.85, warm: 1.6, cool: 1.2, env: 0.6 },
  gallery: { hemi: 1, spot: 0.6, key: 2.2, warm: 3.6, cool: 2.6, env: 0.6 },
  about: { hemi: 1.2, spot: 4, key: 0.8, warm: 1, cool: 1, env: 0.6 },
  playroom: { hemi: 1.5, spot: 0, key: 0, warm: 2.8, cool: 1.2, env: 0.65 },
}
const v = new THREE.Vector3(), f = new THREE.Vector3(), r = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0)

export default function Lights() {
  const hemi = useRef(), spot = useRef(), key = useRef(), warm = useRef(), cool = useRef()
  useFrame(({ camera, scene }, dt) => {
    let p = presets.tower
    if (world.mode === 'about') p = presets.about
    else if (world.mode === 'playroom') p = presets.playroom
    else if (world.t < 3.4) p = presets.hero
    else if (world.t > 12.9) p = presets.gallery
    const d = (l, k) => (l.current.intensity = THREE.MathUtils.damp(l.current.intensity, p[k], 5, dt))
    d(hemi, 'hemi'); d(spot, 'spot'); d(key, 'key'); d(warm, 'warm'); d(cool, 'cool')
    scene.environmentIntensity = p.env
    // key and rims travel with the camera, so every figure is always edge-lit
    camera.getWorldDirection(f); r.crossVectors(f, up).normalize()
    const put = (l, x, y, z) => {
      l.current.target.position.copy(camera.position).addScaledVector(f, 5); l.current.target.updateMatrixWorld()
      l.current.position.copy(l.current.target.position).add(v.set(0, y, 0).addScaledVector(r, x).addScaledVector(f, z))
    }
    put(key, -3, 4, -5)
    if (world.mode === 'playroom') {
      warm.current.target.position.set(0, 200, 0); warm.current.target.updateMatrixWorld(); warm.current.position.set(5, 211, 6)
    } else put(warm, -5, 2.4, 4)
    put(cool, 5, 1.2, 4)
  })
  return (
    <>
      <hemisphereLight ref={hemi} args={['#b7dfe6', '#4a2c22', 0.4]} />
      <spotLight ref={spot} position={[4, 19, 3]} angle={0.75} penumbra={0.8} decay={0} color="#ffd9b0" intensity={0} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-near={6} shadow-camera-far={24} shadow-bias={-0.0004} shadow-normalBias={0.03} />
      <directionalLight ref={key} color="#fff0dc" intensity={1} />
      <directionalLight ref={warm} color="#ffa566" intensity={1} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.04}
        shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-camera-near={1} shadow-camera-far={30} />
      <directionalLight ref={cool} color="#5fd0dc" intensity={1} />
      <Environment resolution={128} frames={1}>
        <color attach="background" args={['#0a2329']} />
        <Lightformer form="rect" intensity={3.5} color="#ffd2a6" position={[-4, 3, 3]} scale={[3, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} color="#8fe3ea" position={[5, 2, 1]} scale={[2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={2} color="#fff1df" position={[0, 6, 0]} scale={4} target={[0, 0, 0]} />
      </Environment>
    </>
  )
}
