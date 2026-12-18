import * as THREE from 'three'

// LED faces. Every emotion is drawn once into a tiny dot grid; the visor shader turns each texel
// into a round light and cross-fades between two emotions.
export const FACES = ['happy', 'calm', 'wow', 'sad', 'grumpy', 'wink']
const W = 46, H = 30

const draw = {
  happy(g) { arcEye(g, 13, 13, true); arcEye(g, 33, 13, true); smile(g, 23, 18, 7) },
  calm(g) { arcEye(g, 13, 11, false); arcEye(g, 33, 11, false); smile(g, 23, 20, 4) },
  wow(g) { dotEye(g, 13, 11); dotEye(g, 33, 11); g.beginPath(); g.ellipse(23, 21.5, 4, 4.6, 0, 0, 7); g.fill() },
  sad(g) { dotEye(g, 13, 12, 3.2); dotEye(g, 33, 12, 3.2); g.beginPath(); g.arc(23, 27, 6, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); line(g, 8, 8, 15, 5); line(g, 38, 8, 31, 5) },
  grumpy(g) { dotEye(g, 13, 14, 3.2); dotEye(g, 33, 14, 3.2); line(g, 8, 6, 17, 10); line(g, 38, 6, 29, 10); line(g, 18, 23, 28, 22) },
  wink(g) { arcEye(g, 13, 13, true); line(g, 28, 12, 37, 12); smile(g, 23, 18, 7) },
}
function arcEye(g, x, y, up) { g.beginPath(); g.arc(x, up ? y : y - 1, 5, up ? Math.PI : 0, up ? Math.PI * 2 : Math.PI); g.stroke() }
function dotEye(g, x, y, r = 4.2) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
function smile(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0.15, Math.PI - 0.15); g.stroke() }
function line(g, a, b, c, d) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke() }

let atlas
function faceAtlas() {
  if (atlas) return atlas
  const c = document.createElement('canvas')
  c.width = W * FACES.length; c.height = H
  const g = c.getContext('2d')
  g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'
  FACES.forEach((f, i) => {
    g.save(); g.translate(i * W, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); draw[f](g); g.restore()
  })
  atlas = new THREE.CanvasTexture(c)
  atlas.minFilter = atlas.magFilter = THREE.NearestFilter
  atlas.generateMipmaps = false
  return atlas
}

export function faceMaterial(color = '#ffb27a', face = 'happy') {
  const i = FACES.indexOf(face)
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uAtlas: { value: faceAtlas() }, uA: { value: i }, uB: { value: i }, uMix: { value: 1 },
      uColor: { value: new THREE.Color(color) }, uShift: { value: new THREE.Vector2() }, uBlink: { value: 0 }, uPower: { value: 1 },
    },
    vertexShader: `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `
      uniform sampler2D uAtlas; uniform float uA,uB,uMix,uBlink,uPower; uniform vec3 uColor; uniform vec2 uShift;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      const vec2 G = vec2(${W}.,${H}.);
      float face(float i, vec2 cell){ 
        if(cell.x<0.||cell.y<0.||cell.x>=G.x||cell.y>=G.y) return 0.;
        return texture2D(uAtlas, vec2((i*G.x+cell.x+.5)/(G.x*${FACES.length}.), (cell.y+.5)/G.y)).a; }
      void main(){
        vec2 p = (vUv-.5)*2.; 
        vec2 q = abs(p) - vec2(.42,.3);
        float d = length(max(q,0.)) + min(max(q.x,q.y),0.) - .56;
        float w = fwidth(d);
        float alpha = 1. - smoothstep(-w, w, d);
        if(alpha < .01) discard;
        vec2 uv = (vUv-.5)*1.28+.5 - uShift;
        // a blink squashes the upper half towards the eye line
        float eye = .6; if(uv.y>.42) uv.y = eye + (uv.y-eye)/max(.08,1.-uBlink);
        vec2 g = uv*G; vec2 cell = floor(g); vec2 f = fract(g)-.5;
        float on = mix(face(uA,cell), face(uB,cell), uMix);
        float aa = fwidth(g.x);
        float dotm = 1.-smoothstep(.40-aa*.5,.44+aa*.5,length(f));
        dotm = mix(dotm, .62, smoothstep(.35,.9,aa));
        float fr = pow(1.-max(dot(normalize(vN),normalize(vV)),0.),3.);
        vec3 col = vec3(.006,.016,.02) + vec3(.12,.2,.22)*fr;
        // soft window reflection across the glass
        float gl = smoothstep(.0,.5,p.y+p.x*.35-.35)*smoothstep(1.1,.6,p.y+p.x*.35);
        col += vec3(.05,.08,.09)*gl;
        col += uColor*.018*dotm;
        col += uColor*on*dotm*1.25*uPower;
        float rim = smoothstep(-.09,-.02,d); col = mix(col, uColor*.18, rim*.7);
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }`,
  })
}

export function setFace(mat, name) {
  const i = FACES.indexOf(name), u = mat.uniforms
  if (i < 0 || u.uB.value === i) return
  u.uA.value = u.uMix.value > 0.5 ? u.uB.value : u.uA.value
  u.uB.value = i
  u.uMix.value = 0
}
