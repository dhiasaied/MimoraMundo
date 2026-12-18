import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { paint } from '../lib/geometry'
import { rng } from '../lib/noise'
import { world } from '../lib/world'
import { useApp } from '../lib/store'
import { note } from '../lib/audio'
import { point, unpoint } from '../lib/cursor'
import { OUT } from '../data/story'

// The cosmic gateway above the iris: a tunnel of turning rings held by fixed struts, with toy shapes
// floating inside, a stream of light dust and a slow vortex at the far end. Seen from inside the tower.
const PI = Math.PI, EYE = 10.5, CUE = 'Touch the portal'
// height, angular radius (deg), turn speed, colour of its lights
const RINGS = [
  [24, 39, 0.06, '#ffb27a'],
  [34, 33, -0.045, '#7fe0e0'],
  [48, 27.5, 0.035, '#ffd166'],
  [68, 23, -0.028, '#c7a4ff'],
  [98, 19, 0.02, '#ffb27a'],
]
const radiusAt = (h, deg) => Math.tan((deg * PI) / 180) * (h - EYE)
const smooth = THREE.MathUtils.smoothstep

const stone = '#2a6371', stone2 = '#347a87', stone3 = '#4b97a0'

function ringParts(R) {
  const s = R / 7, body = [], lights = [], gold = []
  body.push([new THREE.TorusGeometry(R, 0.34 * s, 14, 180), stone, [0, 0, 0], [PI / 2, 0, 0]])
  body.push([new THREE.TorusGeometry(R + 0.62 * s, 0.16 * s, 10, 180), stone2, [0, 0.1 * s, 0], [PI / 2, 0, 0]])
  const n = 36
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2, big = i % 3 === 0
    body.push([new THREE.BoxGeometry(big ? 0.62 * s : 0.36 * s, big ? 0.62 * s : 0.42 * s, 0.85 * s), big ? stone3 : stone2,
      [Math.sin(a) * (R + 0.75 * s), 0, Math.cos(a) * (R + 0.75 * s)], [0, a, 0]])
    if (big) lights.push([new THREE.BoxGeometry(0.2 * s, 0.07 * s, 0.2 * s), '#ffffff', [Math.sin(a) * (R + 0.75 * s), -0.33 * s, Math.cos(a) * (R + 0.75 * s)], [0, a + PI / 4, 0]])
  }
  // chevrons pointing in to the centre
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * PI * 2, c = new THREE.ConeGeometry(0.34 * s, 0.9 * s, 3)
    gold.push([c, '#ffffff', [Math.sin(a) * (R - 0.55 * s), 0, Math.cos(a) * (R - 0.55 * s)], [PI / 2, a + PI, 0], [1, 1, 0.5]])
    lights.push([new THREE.SphereGeometry(0.11 * s, 10, 8), '#ffffff', [Math.sin(a) * (R - 0.25 * s), -0.3 * s, Math.cos(a) * (R - 0.25 * s)]])
  }
  gold.push([new THREE.TorusGeometry(R - 0.3 * s, 0.07 * s, 8, 180), '#ffffff', [0, -0.12 * s, 0], [PI / 2, 0, 0]])
  gold.push([new THREE.TorusGeometry(R + 1.2 * s, 0.05 * s, 8, 180), '#ffffff', [0, 0.05 * s, 0], [PI / 2, 0, 0]])
  return [paint(body), paint(lights), paint(gold)]
}

// Fixed struts between rings: the architecture that holds the machine.
function strutGeometry() {
  const parts = [], up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3()
  for (let r = 0; r < RINGS.length - 1; r++) {
    const [h0, g0] = RINGS[r], [h1, g1] = RINGS[r + 1], R0 = radiusAt(h0, g0), R1 = radiusAt(h1, g1)
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * PI * 2 + (r % 2) * (PI / 8)
      a.set(Math.sin(ang) * (R0 * 1.2), h0, Math.cos(ang) * (R0 * 1.2)); b.set(Math.sin(ang) * (R1 * 1.2), h1, Math.cos(ang) * (R1 * 1.2))
      d.subVectors(b, a); const len = d.length(); q.setFromUnitVectors(up, d.normalize()); e.setFromQuaternion(q)
      const w = R0 / 22
      parts.push([new THREE.CylinderGeometry(w * 0.55, w, len, 6), stone, a.clone().lerp(b, 0.5).toArray(), [e.x, e.y, e.z]])
      parts.push([new THREE.OctahedronGeometry(w * 2.2), stone3, b.toArray()])
    }
  }
  return paint(parts)
}

const vortexShader = {
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uTime: { value: 0 }, uPulse: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform float uTime; uniform float uPulse; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
    void main(){
      float r=length(vUv), a=atan(vUv.y,vUv.x);
      float sw=a+5.5*log(r+.04)-uTime*.12;
      float arms=pow(.5+.5*sin(sw*3.),2.5);
      float dust=.35+.65*n(vec2(sw*2.6,r*11.-uTime*.2));
      float edge=smoothstep(1.,.25,r);
      vec3 violet=vec3(.42,.24,.78), teal=vec3(.12,.6,.62), apricot=vec3(1.,.62,.38);
      vec3 c=mix(violet,teal,smoothstep(.15,.75,r+.25*sin(sw)))*arms*dust*1.25;
      c+=apricot*exp(-r*9.)*(.55+uPulse*2.)+apricot*arms*exp(-r*2.5)*.25;
      c*=edge*(.8+uPulse*.6);
      gl_FragColor=vec4(c,1.);
    }`,
}

const dustShader = {
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uFlow: { value: 0 }, uSize: { value: 1 } },
  vertexShader: `attribute vec4 seed; uniform float uFlow; uniform float uSize; varying vec3 vC; varying float vA;
    void main(){
      float u=fract(seed.z-uFlow*(.4+seed.w*.6)*.05);
      float y=mix(21.,150.,u), lim=tan(.62)*(y-${EYE.toFixed(1)});
      float rr=(.12+seed.y*.88)*lim, ang=seed.x+uFlow*(.25+seed.w*.3)*(1.6-seed.y)+y*.035;
      vec4 m=modelViewMatrix*vec4(sin(ang)*rr,y,cos(ang)*rr,1.);
      vA=smoothstep(0.,.12,u)*smoothstep(1.,.75,u)*(.45+.55*seed.w);
      vC=mix(mix(vec3(1.,.72,.48),vec3(.55,.9,.92),step(.55,seed.w)),vec3(.8,.66,1.),step(.85,seed.w));
      gl_PointSize=min(uSize*(1.6+seed.w*2.6)*90./-m.z,uSize*7.);
      gl_Position=projectionMatrix*m;
    }`,
  fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d=length(gl_PointCoord-.5); float k=smoothstep(.5,0.,d); gl_FragColor=vec4(vC*k*k*vA*1.6,1.); }',
}

const dummy = new THREE.Object3D(), col = new THREE.Color()
// Toy shapes drifting through the tunnel: gems, cubes, rings and stars.
function Floaters() {
  const refs = useRef([])
  const kinds = useMemo(() => {
    const star = new THREE.Shape()
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + PI / 2, d = i % 2 ? 0.45 : 1; i ? star.lineTo(Math.cos(a) * d, Math.sin(a) * d) : star.moveTo(Math.cos(a) * d, Math.sin(a) * d) }
    return [
      { geo: new THREE.OctahedronGeometry(1), n: 8, metal: true },
      { geo: new THREE.IcosahedronGeometry(1, 0), n: 9 },
      { geo: new THREE.TorusGeometry(0.8, 0.26, 14, 40), n: 6 },
      { geo: new THREE.BoxGeometry(1.3, 1.3, 1.3), n: 6 },
      { geo: new THREE.ExtrudeGeometry(star, { depth: 0.35, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }).center(), n: 8, metal: true },
    ]
  }, [])
  const items = useMemo(() => {
    const r = rng(17), out = []
    kinds.forEach((k, ki) => { for (let i = 0; i < k.n; i++) {
      const y = 26 + r() * 80, lim = radiusAt(y, 28), ang = r() * PI * 2, d = (0.3 + r() * 0.62) * lim
      out.push({ ki, i, y, ang, d, s: (0.6 + r() * 0.8) * (0.7 + (y - 26) / 40), spin: (r() - 0.5) * 1.4, ph: r() * 9, orbit: (r() - 0.5) * 0.12 })
    } })
    return out
  }, [kinds])
  useLayoutEffect(() => {
    const pal = ['#ff9a62', '#5cc3c6', '#8d6bcf', '#ffd166', '#e2665a', '#fff1df']
    items.forEach((it, j) => { const m = refs.current[it.ki]; if (!kinds[it.ki].metal) m.setColorAt(it.i, col.set(pal[j % pal.length])) })
    refs.current.forEach((m) => m.instanceColor && (m.instanceColor.needsUpdate = true))
  }, [items, kinds])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * (useApp.getState().calm ? 0.25 : 1), k = world.iris
    for (const it of items) {
      const a = it.ang + t * it.orbit, rise = (1 - smooth(k, 0.3 + (it.y - 25) / 160, 0.75 + (it.y - 25) / 160)) * 18
      dummy.position.set(Math.sin(a) * it.d, it.y + rise + Math.sin(t * 0.5 + it.ph) * 0.8, Math.cos(a) * it.d)
      dummy.rotation.set(t * it.spin * 0.5 + it.ph, t * it.spin + it.ph, 0)
      dummy.scale.setScalar(it.s * (0.2 + 0.8 * smooth(k, 0.35, 0.9)))
      dummy.updateMatrix(); refs.current[it.ki].setMatrixAt(it.i, dummy.matrix)
    }
    refs.current.forEach((m) => (m.instanceMatrix.needsUpdate = true))
  })
  return kinds.map((k, i) => (
    <instancedMesh key={i} ref={(m) => { refs.current[i] = m }} args={[k.geo, undefined, k.n]} frustumCulled={false}>
      {k.metal
        ? <meshStandardMaterial color="#f0b46a" metalness={1} roughness={0.22} emissive="#5a2f10" emissiveIntensity={0.35} fog={false} />
        : <meshStandardMaterial roughness={0.18} metalness={0.05} emissive="#1a1030" emissiveIntensity={0.6} fog={false} />}
    </instancedMesh>
  ))
}

export default function Portal() {
  const group = useRef(), rings = useRef([]), glows = useRef([]), wave = useRef(), waveMat = useRef(), spun = useRef(RINGS.map(() => 0)), flow = useRef(0)
  const ringGeos = useMemo(() => RINGS.map(([h, deg]) => ringParts(radiusAt(h, deg))), [])
  const struts = useMemo(strutGeometry, [])
  const vortex = useMemo(() => new THREE.ShaderMaterial(vortexShader), [])
  const dustMat = useMemo(() => new THREE.ShaderMaterial(dustShader), [])
  const dust = useMemo(() => {
    const r = rng(29), n = 2600, s = new Float32Array(n * 4)
    for (let i = 0; i < n * 4; i++) s[i] = i % 4 === 0 ? r() * PI * 2 : r()
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)).setAttribute('seed', new THREE.BufferAttribute(s, 4))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 70, 0), 200)
    return g
  }, [])
  const glowColours = useMemo(() => RINGS.map(([, , , c]) => new THREE.Color(c)), [])

  useFrame(({ clock, size }, dt) => {
    if (document.body.dataset.cue === CUE && !(world.t > 3.9 && world.t < 5.3 && world.mode === 'home')) unpoint()
    const { t, mode, iris } = world, on = iris > 0.001 && mode === 'home' && (t < 5.7 || t > OUT - 0.2) && t < OUT + 0.78
    group.current.visible = on
    if (!on) return
    const calm = useApp.getState().calm, sp = calm ? 0.25 : 1, time = clock.elapsedTime
    world.pulse = Math.max(0, (world.pulse || 0) - dt * 0.55)
    const pulse = calm ? world.pulse * 0.4 : world.pulse, p = world.pointer
    RINGS.forEach(([h, , speed], i) => {
      const g = rings.current[i], k = smooth(iris, 0.12 + i * 0.1, 0.55 + i * 0.1)
      spun.current[i] += dt * speed * sp * (1 + pulse * 7)
      g.rotation.y = spun.current[i] + (1 - k) * 2.2 * Math.sign(speed)
      g.rotation.x = Math.sin(time * 0.21 + i) * 0.012 * sp + p.y * 0.015 * i
      g.rotation.z = Math.cos(time * 0.17 + i) * 0.012 * sp - p.x * 0.015 * i
      g.position.set(p.x * (h - 20) * 0.03, h + (1 - k) * (14 + i * 6), -p.y * (h - 20) * 0.03)
      g.scale.setScalar(0.8 + 0.2 * k)
      const blink = 0.75 + 0.25 * Math.sin(time * 1.3 - i * 0.9)
      glows.current[i].color.copy(glowColours[i]).multiplyScalar((1.4 + pulse * 5 * smooth(pulse, 0, 1)) * blink * k)
    })
    // the energy ring that runs up the tunnel after a tap
    const u = 1 - world.pulse
    if (world.pulse > 0) {
      const y = 21 + u * 100
      wave.current.visible = true; wave.current.position.y = y; wave.current.scale.setScalar(radiusAt(y, 34))
      waveMat.current.opacity = Math.sin(Math.min(1, u * 1.4) * PI) * 0.9
    } else wave.current.visible = false
    flow.current += dt * sp * (1 + pulse * 5)
    vortex.uniforms.uTime.value = flow.current * 2
    vortex.uniforms.uPulse.value = pulse
    dustMat.uniforms.uFlow.value = flow.current
    dustMat.uniforms.uSize.value = size.height / 800 * Math.min(2, window.devicePixelRatio || 1)
  })

  const touch = (e) => {
    if (!(world.t > 3.9 && world.t < 5.3) || world.pulse > 0.6) return
    e.stopPropagation(); world.pulse = 1
    if (useApp.getState().sound) [0, 4, 7].forEach((n, i) => setTimeout(() => note(n), i * 140))
  }
  return (
    <group ref={group}>
      <mesh position-y={178} rotation-x={PI / 2} material={vortex}><planeGeometry args={[420, 420]} /></mesh>
      <mesh geometry={struts}><meshStandardMaterial vertexColors roughness={0.45} metalness={0.35} fog={false} /></mesh>
      {RINGS.map((_, i) => (
        <group key={i} ref={(g) => { rings.current[i] = g }}>
          <mesh geometry={ringGeos[i][0]}><meshStandardMaterial vertexColors roughness={0.38} metalness={0.4} emissive="#0d2a33" fog={false} /></mesh>
          <mesh geometry={ringGeos[i][1]}><meshBasicMaterial ref={(m) => { glows.current[i] = m }} toneMapped={false} fog={false} /></mesh>
          <mesh geometry={ringGeos[i][2]}><meshStandardMaterial color="#e9a95e" metalness={1} roughness={0.25} emissive="#8a4a14" emissiveIntensity={0.7} fog={false} /></mesh>
        </group>
      ))}
      <Floaters />
      <points geometry={dust} material={dustMat} frustumCulled={false} />
      <mesh ref={wave} rotation-x={PI / 2} visible={false}>
        <torusGeometry args={[1, 0.012, 6, 120]} />
        <meshBasicMaterial ref={waveMat} color="#ffd9a8" transparent toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </mesh>
      {/* the opening itself takes the tap */}
      <mesh position-y={20.6} rotation-x={PI / 2} onClick={touch}
        onPointerOver={() => world.t > 3.9 && world.t < 5.3 && point(CUE)} onPointerOut={unpoint}>
        <circleGeometry args={[8, 48]} /><meshBasicMaterial visible={false} />
      </mesh>
    </group>
  )
}
