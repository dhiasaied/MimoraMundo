import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { rng } from '../lib/noise'
import { useApp } from '../lib/store'

const COLORS = ['#ffb27a', '#ff8f4d', '#fff1df', '#3fb3b7', '#1b5f6c', '#1b5f6c', '#d9574d', '#8d6bcf']

const vertexShader = `
  attribute vec4 aData; attribute vec3 aCol; uniform float uTime; varying vec3 vC; varying vec2 vU; varying float vF;
  void main(){
    vU=uv; vC=aCol;
    float th=aData.y+uTime*aData.z*.6+position.x*(.05+aData.w*.16);
    float R=aData.x+position.y*(.02+aData.w*.05)+sin(th*2.+aData.y)*.5;
    vec3 p=vec3(cos(th)*R*1.25, sin(th)*R*.8-.6, (aData.w-.5)*14.-2.+sin(th+aData.y)*2.);
    vF=smoothstep(2.6,6.,R); // keep the middle clear for the words
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`
const fragmentShader = `
  varying vec3 vC; varying vec2 vU; varying float vF;
  void main(){
    float e=smoothstep(0.,.5,vU.y)*smoothstep(1.,.5,vU.y), l=smoothstep(0.,.9,vU.x)*smoothstep(1.,.96,vU.x);
    gl_FragColor=vec4(vC*e*l*vF*1.5,1.);
    #include <colorspace_fragment>
  }`

// The closing shot: ribbons of light curling around the last words.
export default function Streaks({ count = 620 }) {
  const geo = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry(), plane = new THREE.PlaneGeometry(1, 1, 10, 1), r = rng(77), c = new THREE.Color()
    g.setIndex(plane.index)
    g.setAttribute('position', plane.attributes.position)
    g.setAttribute('uv', plane.attributes.uv)
    const data = new Float32Array(count * 4), cols = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      data.set([3 + Math.pow(r(), 0.8) * 15, r() * 6.283, 0.1 + r() * 0.35, r()], i * 4)
      c.set(COLORS[Math.floor(r() * COLORS.length)])
      cols.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('aData', new THREE.InstancedBufferAttribute(data, 4))
    g.setAttribute('aCol', new THREE.InstancedBufferAttribute(cols, 3))
    g.instanceCount = count
    return g
  }, [count])
  const uniforms = useMemo(() => ({ uTime: { value: 20 } }), [])
  const mat = useMemo(() => new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), [uniforms])
  useFrame((_, dt) => { uniforms.uTime.value += Math.min(dt, 0.05) * (useApp.getState().calm ? 0.12 : 0.7) })
  return <mesh geometry={geo} material={mat} position-y={120} frustumCulled={false} />
}
