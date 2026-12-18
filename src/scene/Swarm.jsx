import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { OUT, friendAngle, team, themeTime, themes, teamTime } from '../data/story'
import { rng } from '../lib/noise'
import { useApp } from '../lib/store'
import { world } from '../lib/world'

const N = 4200, S = 150, TAU = Math.PI * 2
function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
function line(g, a, b, c, d) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke() }
// Line drawings the swarm can make, on a 150 px sheet.
const draw = {
  moon(g) { g.beginPath(); g.arc(75, 75, 60, 0.75, 5.05); g.stroke(); g.beginPath(); g.arc(102, 58, 45, 1.42, 4.35); g.stroke(); dot(g, 122, 40, 6); dot(g, 108, 78, 4) },
  clock(g) { g.beginPath(); g.arc(75, 75, 61, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; dot(g, 75 + Math.cos(a) * 48, 75 + Math.sin(a) * 48, i % 3 ? 2 : 4.5) } line(g, 75, 75, 75, 36); line(g, 75, 75, 103, 90) },
  note(g) { dot(g, 42, 118, 19); dot(g, 110, 106, 19); line(g, 58, 114, 58, 30); line(g, 126, 102, 126, 18); g.lineWidth = 15; line(g, 58, 32, 126, 20) },
  heart(g) { g.beginPath(); g.moveTo(75, 134); g.bezierCurveTo(-28, 70, 22, -8, 75, 40); g.bezierCurveTo(128, -8, 178, 70, 75, 134); g.stroke() },
  star(g) { g.beginPath(); for (let i = 0; i <= 10; i++) { const a = (i / 10) * TAU - 1.571, r = i % 2 ? 33 : 68; g.lineTo(75 + Math.cos(a) * r, 80 + Math.sin(a) * r) } g.stroke() },
  sun(g) { g.beginPath(); g.arc(75, 75, 50, 0, 7); g.stroke(); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r = i % 2 ? 65 : 72; line(g, 75 + Math.cos(a) * 60, 75 + Math.sin(a) * 60, 75 + Math.cos(a) * r, 75 + Math.sin(a) * r) } },
}
const THEME_SHAPE = ['moon', 'clock', 'note', 'heart', 'star']
const THEME_TINT = ['#8fe3ea', '#ffb27a', '#b79df0', '#ff8a9e', '#ffd166'], TEAM_TINT = ['#ffb27a', '#ffd166', '#8fe3ea', '#ffa3b5']

function sheets() {
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d', { willReadFrequently: true }), r = rng(8), out = {}
  for (const k in draw) {
    g.clearRect(0, 0, S, S); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'
    draw[k](g)
    const d = g.getImageData(0, 0, S, S).data, hit = []
    for (let i = 0; i < S * S; i++) if (d[i * 4 + 3] > 120) hit.push(i)
    const p = (out[k] = new Float32Array(N * 3))
    for (let i = 0; i < N; i++) {
      const h = hit[Math.floor(r() * hit.length)], far = r() > 0.93 ? 0.28 : 0.012 // a few sparks stray from the line
      p[i * 3] = ((h % S) + r()) / S * 2 - 1 + (r() - 0.5) * far; p[i * 3 + 1] = 1 - (Math.floor(h / S) + r()) / S * 2 + (r() - 0.5) * far; p[i * 3 + 2] = (r() - 0.5) * (0.1 + far)
    }
  }
  const ring = (out.ring = new Float32Array(N * 3)), cloud = (out.cloud = new Float32Array(N * 3))
  for (let i = 0; i < N; i++) {
    const arm = Math.floor(r() * 3), u = Math.pow(r(), 0.7), a = (arm / 3) * TAU + u * 2.4 + (r() - 0.5) * 0.7, R = 0.66 + u * 0.36
    ring.set([Math.cos(a) * R, (r() - 0.5) * 0.06 + Math.sin(a * 2) * 0.045, Math.sin(a) * R], i * 3)
    const b = r() * TAU, q = 3 + r() * 5.5
    cloud.set([Math.cos(b) * q, 4 + r() * 12, Math.sin(b) * q], i * 3)
  }
  return out
}

// What the swarm should be doing right now.
function scene(aspect) {
  const { t, mode } = world, tall = aspect < 1, wide = Math.min(9.4, 7.6 * aspect)
  if (mode === 'about') return { id: 'a', shape: 'ring', y: 2.5, s: 5.2, tint: '#ffb27a', spin: 1, a: 0.8 }
  if (mode === 'videos') return { id: 'v', shape: 'heart', y: 121, s: 6.2, sx: wide, z: -2, tint: '#ff9a7e', a: 0.6 }
  if (mode !== 'home' || t < 3.3) return null
  if (t < 6.75) return useApp.getState().domeOpen
    ? { id: 'h', shape: 'heart', y: 3.1, s: 3.5, tint: '#ff8a9e', a: 0.9, z: -1 }
    : { id: 'w', shape: 'ring', y: 2.6, s: 5.3, tint: '#ffb27a', spin: 1, a: 0.9 }
  if (t < 12.7) return { id: 'c', shape: 'cloud', y: 0, s: 1, tint: '#ffd9b0', a: 0.35 }
  if (t < 16.95) {
    let i = 0; while (i < themes.length - 1 && t > themeTime(i + 1) - 0.36) i++
    return { id: `t${i}`, shape: THEME_SHAPE[i], gallery: friendAngle(themes[i].k) - (tall ? 0 : 0.365), gy: tall ? 15.85 : 15.1, r: tall ? 0.75 : 0.82, tint: THEME_TINT[i], a: 1 }
  }
  if (t < OUT + 0.1) {
    let i = 0; while (i < team.length - 1 && t > teamTime(i + 1) - 0.36) i++
    return { id: `f${i}`, shape: 'sun', gallery: friendAngle(team[i].k), tint: TEAM_TINT[i], a: 0.9 }
  }
  if (t < OUT + 0.7) return { id: 'c2', shape: 'cloud', y: 2, s: 1, tint: '#ffd9b0', a: 0.5 }
  return world.allStars ? { id: 'all', shape: 'star', y: 119.8, s: 6.6, sx: wide, z: -2, tint: '#ffd166', a: 0.8 } : { id: 'end', shape: 'heart', y: 121, s: 6.2, sx: wide, z: -2, tint: '#ff9a7e', a: 0.6 }
}

const vertexShader = `
  attribute vec3 aFrom, aTo, aRnd; uniform float uK,uTime,uSize,uSpin,uSwirl; varying float vA; varying float vH;
  mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
  void main(){
    float k=clamp((uK*1.45-aRnd.x*.45),0.,1.); k=k*k*(3.-2.*k);
    vec3 p=mix(aFrom,aTo,k); float mid=k*(1.-k)*4.;
    vec3 w=vec3(sin(aRnd.y*40.+uTime*1.3),cos(aRnd.z*40.+uTime),sin(aRnd.x*40.-uTime*1.1));
    p+=w*(mid*uSwirl+.018);
    p.xz=mix(p.xz,rot(uTime*.16)*p.xz,uSpin);
    vec4 m=modelViewMatrix*vec4(p,1.);
    vA=.5+.5*sin(uTime*(1.+aRnd.y*2.)+aRnd.z*40.); vH=aRnd.y;
    gl_PointSize=min(uSize*(.5+aRnd.z*aRnd.z*1.5)*(1.+mid*.4)/-m.z, uSize*.35);
    gl_Position=projectionMatrix*m; }`
const fragmentShader = `
  uniform vec3 uTint; uniform float uAlpha; varying float vA; varying float vH;
  void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d); a*=a;
    gl_FragColor=vec4(mix(uTint,vec3(1.,.9,.75),vH*.55)*a*vA*uAlpha*1.35,1.);
    #include <colorspace_fragment>
  }`

// Four thousand sparks that keep re-drawing themselves: a ring for the globe, a symbol for every theme, a heart at the end.
export default function Swarm() {
  const now = useRef(null), dpr = useThree((s) => s.viewport.dpr), pts = useRef()
  const shapes = useMemo(sheets, [])
  const { geo, uniforms, from, to, rnd } = useMemo(() => {
    const geo = new THREE.BufferGeometry(), r = rng(3), rnd = new Float32Array(N * 3).map(() => r())
    const from = new Float32Array(shapes.cloud), to = new Float32Array(shapes.cloud)
    for (const [k, a] of [['position', shapes.cloud], ['aFrom', from], ['aTo', to], ['aRnd', rnd]]) geo.setAttribute(k, new THREE.BufferAttribute(a, 3))
    return { geo, from, to, rnd, uniforms: { uK: { value: 1 }, uTime: { value: 0 }, uSize: { value: 60 }, uSpin: { value: 0 }, uSwirl: { value: 0.5 }, uAlpha: { value: 0 }, uTint: { value: new THREE.Color('#ffb27a') } } }
  }, [shapes])
  // built by hand so the numbers changed every frame are the ones the shader reads
  const mat = useMemo(() => new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [uniforms])
  const tint = useMemo(() => new THREE.Color(), [])

  useFrame(({ size }, dt) => {
    const s = scene(size.width / size.height), u = uniforms, calm = useApp.getState().calm
    dt = Math.min(dt, 0.05)
    u.uTime.value += dt * (calm ? 0.35 : 1)
    u.uSize.value = size.height * dpr * 0.034 * (s?.shape === 'cloud' ? 1.6 : s?.r ? 1 : s?.y > 100 ? 2.1 : 1)
    u.uAlpha.value = THREE.MathUtils.damp(u.uAlpha.value, s?.a ?? 0, 4, dt)
    u.uK.value = Math.min(1, u.uK.value + dt * (calm ? 0.8 : 1.15))
    pts.current.visible = u.uAlpha.value > 0.01
    if (!s) { now.current = null; return }
    tint.set(s.tint); u.uTint.value.lerp(tint, 1 - Math.exp(-5 * dt))
    u.uSpin.value = s.spin ?? 0
    if (now.current?.id === s.id) return
    // freeze every spark where it is, then send it to its next place
    const level = (o) => (o.gallery != null ? 14 : o.y), fresh = !now.current || Math.abs(level(now.current) - level(s)) > 60
    const k0 = u.uK.value, src = shapes[s.shape], R = s.r ? 10.6 : 10.9, w = s.r ?? 1.62, ca = Math.cos(s.gallery ?? 0), sa = Math.sin(s.gallery ?? 0)
    for (let i = 0; i < N; i++) {
      const j = i * 3
      let k = Math.min(1, Math.max(0, k0 * 1.45 - rnd[j] * 0.45)); k = k * k * (3 - 2 * k)
      for (let c = 0; c < 3; c++) from[j + c] += (to[j + c] - from[j + c]) * k
      const x = src[j], y = src[j + 1], z = src[j + 2]
      if (s.gallery != null) { // a sign on the wall by the friend, read from the middle of the tower
        to[j] = sa * (R + z) - ca * x * w; to[j + 1] = (s.gy ?? 13.75) + y * w; to[j + 2] = ca * (R + z) + sa * x * w
      } else { to[j] = x * (s.sx ?? s.s); to[j + 1] = s.y + y * s.s; to[j + 2] = z * s.s + (s.z ?? 0) }
      if (fresh) for (let c = 0; c < 3; c++) from[j + c] = to[j + c] + (rnd[j + c] - 0.5) * 6
    }
    geo.attributes.aFrom.needsUpdate = geo.attributes.aTo.needsUpdate = true
    u.uK.value = 0; u.uSwirl.value = calm ? 0.08 : 0.55
    now.current = s
  })
  return <points ref={pts} geometry={geo} material={mat} frustumCulled={false} />
}
