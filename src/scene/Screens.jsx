import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { videos } from '../data/videos'
import { screenAngle } from '../data/story'
import { arcBand } from '../lib/geometry'
import { ribbonTexture } from '../lib/textures'
import { point, unpoint } from '../lib/cursor'
import { world } from '../lib/world'
import { useApp } from '../lib/store'

const R = 10, TH = 42.6 * (Math.PI / 180), H = (R * TH * 9) / 16
const FONT = '/fonts/unbounded-latin-800-normal.woff'
const damp = THREE.MathUtils.damp

const vertexShader = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }'
const fragmentShader = `
  uniform sampler2D map; uniform float uOn,uTime,uFocus,uHover,uSeed; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
  float n(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
  void main(){
    vec2 p=(vUv-.5)*vec2(16.,9.); vec2 q=abs(p)-vec2(7.5,4.); float d=length(max(q,0.))-.5; float w=fwidth(d);
    float a=1.-smoothstep(-w,w,d); if(a<.01) discard;
    // asleep: slow crayon contour lines
    float f=n(vUv*vec2(5.,3.)+uSeed+vec2(uTime*.06,uTime*.04))*6.+n(vUv*9.+uSeed)*.8;
    float line=1.-smoothstep(0.,fwidth(f)*1.5,abs(fract(f)-.5));
    vec3 ink=mix(vec3(.95,.42,.16),vec3(.1,.55,.58),step(.5,fract(floor(f)*.5+.25)));
    vec3 idle=vec3(.008,.035,.045)+ink*line*.75;
    // awake: a soft round wipe from the centre
    float r=length(p)/9.2; float wipe=smoothstep(uOn*1.25-.12,uOn*1.25,r+n(vUv*7.+uSeed)*.12);
    vec3 img=texture2D(map,(vUv-.5)*(1.-.035*uHover)+.5).rgb*mix(.4,1.,uFocus);
    vec3 c=mix(img,idle,uOn<.001?1.:(uOn>.999?0.:wipe));
    c+=vec3(1.,.5,.2)*smoothstep(.16,0.,abs(r-uOn*1.2))*step(.001,uOn)*step(uOn,.999)*.5;
    gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
  }`

function Screen({ v, i, map }) {
  const geo = useMemo(() => arcBand(R, H, TH, 40), [])
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader, fragmentShader, transparent: true, side: THREE.DoubleSide,
    uniforms: { map: { value: map }, uOn: { value: 0 }, uTime: { value: 0 }, uFocus: { value: 0.5 }, uHover: { value: 0 }, uSeed: { value: i * 7.3 } },
  }), [map, i])
  const hover = useRef(false), label = useRef()
  const usable = () => world.mode === 'home' && world.screens > 0.7 && world.t < 12.9 && !useApp.getState().open

  useFrame((_, dt) => {
    const u = mat.uniforms, s = useApp.getState()
    u.uTime.value += dt
    u.uOn.value = THREE.MathUtils.clamp(world.screens * 1.5 - (i % 3) * 0.22, 0, 1)
    const focus = s.screen === i || !s.inSpin ? 1 : 0.35
    u.uFocus.value = damp(u.uFocus.value, hover.current ? 1 : focus, 5, dt)
    u.uHover.value = damp(u.uHover.value, hover.current ? 1 : 0, 6, dt)
    label.current.visible = world.screens > 0.6
  })
  return (
    <group rotation-y={screenAngle(i)} position-y={7}>
      <mesh geometry={geo} material={mat}
        onClick={(e) => { if (e.delta < 8 && usable()) { e.stopPropagation(); unpoint(); useApp.getState().set({ open: v.id }) } }}
        onPointerOver={() => { if (usable()) { hover.current = true; point('Open') } }}
        onPointerOut={() => { hover.current = false; unpoint() }} />
      <group ref={label} position={[0, -H / 2 - 0.36, R - 0.45]} rotation-y={Math.PI}>
        <Text font={FONT} fontSize={0.25} color="#fff1df" anchorX="left" anchorY="middle" position={[-3.1, 0, 0]} material-toneMapped={false}>{v.short}</Text>
        <Text font={FONT} fontSize={0.2} color="#ffb27a" anchorX="right" anchorY="middle" position={[3.1, 0, 0]} material-toneMapped={false}>{v.length}</Text>
      </group>
    </group>
  )
}

// Six curved posters hung around the tower, with a ribbon turning underneath.
export default function Screens() {
  const maps = useTexture(videos.map((v) => v.img))
  const { frame, band, tex } = useMemo(() => {
    maps.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true })
    const tex = ribbonTexture('SELECTED VIDEOS', ['6 videos', 'tap to open'])
    tex.repeat.set(5, 1)
    return { frame: arcBand(R + 0.1, H + 0.3, TH + 0.032, 40), band: arcBand(10.2, 0.98, Math.PI * 2, 160), tex }
  }, [maps])
  useFrame((_, dt) => { tex.offset.x += dt * (useApp.getState().calm ? 0.004 : 0.016) })
  return (
    <group>
      {videos.map((v, i) => <Screen key={v.id} v={v} i={i} map={maps[i]} />)}
      {videos.map((v, i) => (
        <mesh key={v.id} geometry={frame} rotation-y={screenAngle(i)} position-y={7}><meshStandardMaterial color="#b4713f" roughness={0.55} side={THREE.DoubleSide} /></mesh>
      ))}
      <mesh geometry={band} position-y={2.35}><meshBasicMaterial map={tex} side={THREE.DoubleSide} color="#d8d8d8" /></mesh>
    </group>
  )
}
