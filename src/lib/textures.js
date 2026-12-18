import * as THREE from 'three'
import { fbm } from './noise'

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

function bake(w, h, shade) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')
  const img = g.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    const th = (y / h) * Math.PI, st = Math.sin(th), ct = Math.cos(th)
    for (let x = 0; x < w; x++) {
      const ph = (x / w) * Math.PI * 2
      const col = shade(Math.cos(ph) * st, ct, Math.sin(ph) * st)
      const i = (y * w + x) * 4
      img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255
    }
  }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  t.wrapS = THREE.RepeatWrapping
  return t
}

let globe
export function globeTexture() {
  if (globe) return globe
  const deep = hex('#0f5d73'), sea = hex('#3fb3b7'), sand = hex('#ffd9a0'), land = hex('#7cc46a'), hill = hex('#f2935c'), snow = hex('#fff4e6')
  return (globe = bake(1024, 512, (x, y, z) => {
    const n = fbm(x * 1.7 + 4.1, y * 1.7 + 2.3, z * 1.7 + 7.7, 5)
    const m = fbm(x * 3.4 + 9, y * 3.4, z * 3.4 + 3, 3)
    let c = lerp3(deep, sea, sstep(0.3, 0.47, n))
    if (n > 0.465) c = lerp3(sand, land, sstep(0.475, 0.5, n))
    if (n > 0.49) c = lerp3(c, hill, sstep(0.46, 0.6, m))
    const pole = Math.abs(y) + (m - 0.45) * 0.3
    return lerp3(c, snow, sstep(0.86, 0.9, pole))
  }))
}

let planet
export function planetTexture() {
  if (planet) return planet
  const a = hex('#5b3f9e'), b = hex('#b98be0'), c = hex('#ffb98c'), d = hex('#ffe4c9')
  return (planet = bake(1024, 512, (x, y, z) => {
    const warp = fbm(x * 2 + 3, y * 2, z * 2 + 8, 4)
    const n = fbm(x * 1.2 + warp * 2.2, y * 5 + warp * 3, z * 1.2, 4)
    let col = lerp3(a, b, sstep(0.28, 0.5, n))
    col = lerp3(col, c, sstep(0.5, 0.62, n))
    return lerp3(col, d, sstep(0.62, 0.72, n))
  }))
}

// Interlocking foam play mat, like the one in the MimoraMundo profile picture, at night.
export function matTexture() {
  const S = 512, n = 4, u = S / n
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  const cols = ['#1d5560', '#34466f', '#5b3d63', '#6b4a3c']
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    g.fillStyle = cols[(x + y * 2 + ((x * y) % 3)) % 4]
    g.fillRect(x * u, y * u, u, u)
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const col = cols[(x + y * 2 + ((x * y) % 3)) % 4]
    g.fillStyle = col
    for (const p of [0.3, 0.7]) {
      g.beginPath(); g.arc(((x + 1) * u) % S + 6, (y + p) * u, 11, 0, 7); g.fill()
      g.beginPath(); g.arc((x + p) * u, ((y + 1) * u) % S + 6, 11, 0, 7); g.fill()
    }
    g.strokeStyle = 'rgba(4,16,20,.55)'; g.lineWidth = 3
    g.strokeRect(x * u, y * u, u, u)
    g.strokeStyle = 'rgba(255,241,223,.13)'; g.lineWidth = 5
    g.beginPath()
    if ((x + y) % 3 === 0) g.arc((x + 0.5) * u, (y + 0.5) * u, u * 0.22, 0, 7)
    else if ((x + y) % 3 === 1) g.rect((x + 0.3) * u, (y + 0.3) * u, u * 0.4, u * 0.4)
    else for (let i = 0; i <= 10; i++) {
      const r = i % 2 ? u * 0.11 : u * 0.26, an = (i / 10) * 6.283 - 1.571
      g.lineTo((x + 0.5) * u + Math.cos(an) * r, (y + 0.5) * u + Math.sin(an) * r)
    }
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

export function ribbonTexture(text, small) {
  const c = document.createElement('canvas')
  c.width = 2048; c.height = 160
  const g = c.getContext('2d')
  g.fillStyle = '#0a2228'; g.fillRect(0, 0, 2048, 160)
  g.fillStyle = '#ffb27a'
  g.fillRect(0, 8, 2048, 3); g.fillRect(0, 149, 2048, 3)
  g.textBaseline = 'middle'
  let x = 40
  g.font = '800 92px "Unbounded Variable", sans-serif'
  g.fillText(text, x, 86)
  x += g.measureText(text).width + 70
  g.fillRect(x, 78, 120, 8); x += 170
  g.font = '500 34px "DM Mono", monospace'
  small.forEach((s, i) => g.fillText(s, x, 62 + i * 44))
  x += Math.max(...small.map((s) => g.measureText(s).width)) + 70
  g.beginPath(); g.roundRect(x, 46, 42, 72, 12); g.fill()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

// A soft round light. Stored in half floats, because faint glows show rings when blended from 8-bit values.
let glow
export function glowTexture() {
  if (glow) return glow
  const S = 64, d = new Uint16Array(S * S * 4), one = THREE.DataUtils.toHalfFloat(1)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2) / (S / 2 - 1), k = Math.max(0, 1 - r)
    d.set([one, one, one, THREE.DataUtils.toHalfFloat(k * k * k * (1 + 1.2 * r))], (y * S + x) * 4)
  }
  glow = new THREE.DataTexture(d, S, S, THREE.RGBAFormat, THREE.HalfFloatType)
  glow.magFilter = glow.minFilter = THREE.LinearFilter
  glow.needsUpdate = true
  return glow
}
