import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Friend from './Friend'
import { planetTexture, glowTexture } from '../lib/textures'
import { rng } from '../lib/noise'
import { world } from '../lib/world'
import { OUT } from '../data/story'

const atmoShader = {
  transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }',
  fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ float k=smoothstep(0.,.42,max(-dot(n,v),0.)); gl_FragColor=vec4(vec3(.95,.55,.75)*k*k,1.); }',
}
const planetShader = {
  vertexShader: 'varying vec2 u; varying vec3 n; void main(){ u=uv; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D map; varying vec2 u; varying vec3 n;
    void main(){ vec3 c=texture2D(map,u).rgb; float l=dot(normalize(n),normalize(vec3(-.75,-.6,.35)));
      gl_FragColor=vec4(c*(.05+smoothstep(-.25,.85,l)*1.15),1.);
      #include <colorspace_fragment>
    }`,
}

// What waits above the iris: a sleepy planet, its moon, and the dreamer flying past in a cape.
export default function Sky() {
  const group = useRef(), planet = useRef(), walker = useRef()
  const stars = useMemo(() => {
    const r = rng(5), p = []
    for (let i = 0; i < 900; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 120; p.push(Math.cos(a) * d, 150 + r() * 30, Math.sin(a) * d) }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  }, [])
  const atmo = useMemo(() => new THREE.ShaderMaterial(atmoShader), [])
  const planetMat = useMemo(() => new THREE.ShaderMaterial({ ...planetShader, uniforms: { map: { value: planetTexture() } } }), [])

  useFrame(({ clock }, dt) => {
    const on = world.iris > 0.001 && world.mode === 'home' && world.t < OUT + 0.78
    group.current.visible = on
    if (!on) return
    planet.current.rotation.y += dt * 0.012
    const t = clock.elapsedTime
    walker.current.position.set(-0.9 + Math.sin(t * 0.21) * 0.6, 25.4 + Math.sin(t * 0.4) * 0.3, 0.9 + Math.cos(t * 0.17) * 0.5)
    walker.current.rotation.set(1.15 + Math.sin(t * 0.3) * 0.15, t * 0.1 + 0.4, Math.sin(t * 0.23) * 0.3)
  })
  return (
    <group ref={group}>
      <mesh position={[0, 60, 0]}><sphereGeometry args={[130, 24, 16]} /><meshBasicMaterial color="#150f2c" side={THREE.BackSide} fog={false} /></mesh>
      <points geometry={stars}><pointsMaterial map={glowTexture()} size={1.5} color="#ffe9d2" transparent depthWrite={false} fog={false} /></points>
      <sprite position={[-18, 112, 8]} scale={110}>
        <spriteMaterial map={glowTexture()} color="#4a2f86" transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
      <group position={[7, 136, -5]} rotation={[0.5, 0, 0.35]}>
        <mesh ref={planet} material={planetMat}><sphereGeometry args={[24, 64, 48]} /></mesh>
        <mesh material={atmo} scale={1.13}><sphereGeometry args={[24, 48, 32]} /></mesh>
      </group>
      <mesh position={[-16, 112, 9]}><sphereGeometry args={[2.2, 32, 24]} /><meshBasicMaterial color="#e8b98a" fog={false} /></mesh>
      <group ref={walker}><Friend kind="bob" face="wow" detail={0.9} scale={0.95} position-y={-1.1} /></group>
    </group>
  )
}
