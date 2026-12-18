import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Bloom, EffectComposer, SMAA, ToneMapping } from '@react-three/postprocessing'
import { Effect, EffectAttribute, ToneMappingMode } from 'postprocessing'
import { Uniform } from 'three'
import { useApp } from '../lib/store'
import { lenis } from '../lib/scroll'

// A soft camera lens: corners fall off, and fast scrolling stretches the edges of the picture a little.
class LensEffect extends Effect {
  constructor() {
    super('Lens', `
      uniform float uRush;
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
        vec2 d=uv-.5; float r=dot(d,d); vec3 c=inputColor.rgb;
        if(uRush>.004){
          vec2 o=d*r*uRush;
          c=vec3(texture2D(inputBuffer,uv-o*1.6).r, texture2D(inputBuffer,uv-o).g, texture2D(inputBuffer,uv-o*.4).b);
        }
        c*=1.-smoothstep(.16,.62,r)*.5;
        outputColor=vec4(c,inputColor.a);
      }`, { attributes: EffectAttribute.CONVOLUTION, uniforms: new Map([['uRush', new Uniform(0)]]) })
  }
}

export default function Effects() {
  const lens = useMemo(() => new LensEffect(), [])
  useFrame((_, dt) => {
    const u = lens.uniforms.get('uRush'), goal = useApp.getState().calm ? 0 : Math.min(0.16, Math.abs(lenis?.velocity ?? 0) * 0.0022)
    u.value += (goal - u.value) * Math.min(1, dt * 6)
  })
  return (
    <EffectComposer multisampling={0} stencilBuffer={false}>
      <primitive object={lens} dispose={null} />
      <Bloom mipmapBlur levels={6} intensity={0.55} luminanceThreshold={0.82} luminanceSmoothing={0.25} radius={0.72} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <SMAA />
    </EffectComposer>
  )
}
