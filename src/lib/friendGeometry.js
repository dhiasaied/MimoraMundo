import * as THREE from 'three'
import { paint, markGeometry } from './geometry'
import { rng } from './noise'

// The cast: four toy explorers in soft suits with a light-up visor for a face. The leader has curls,
// ear defenders and a backpack; the painter two big puffs and a scarf; the thinker a knitted hat and
// folded arms; the dreamer long hair, a star clip and a cape. 2.2 units tall.
const PI = Math.PI
export const PALETTES = {
  kid: { suit: '#f3e3cc', trim: '#e88d52', dark: '#24505b', head: '#f7ead7', skin: '#c98a5e' },
  puffs: { suit: '#e2665a', trim: '#ffd9a0', dark: '#5a2a3c', head: '#f6c9a2', skin: '#ffd166', hair: ['#2c1d22', '#3d2930'] },
  beanie: { suit: '#8d72cf', trim: '#f3e3cc', dark: '#41307a', head: '#f3d3b4', skin: '#39a3a6', hair: ['#8a4b2c', '#a35d38'] },
  bob: { suit: '#39a3a6', trim: '#fff1df', dark: '#14525c', head: '#f9dcc0', skin: '#ffb27a', hair: ['#c9803f', '#dc9450'] },
  teal: { suit: '#2f8f95', trim: '#ffd9a0', dark: '#164b55', head: '#f3d3b4', skin: '#ff9a62' },
  violet: { suit: '#7d62bf', trim: '#ffc9a3', dark: '#46367a', head: '#d9a27c', skin: '#ffd166' },
  coral: { suit: '#d9574d', trim: '#ffe4c9', dark: '#7d2a2a', head: '#f7ead7', skin: '#5cc3c6' },
}

const HAIR = { teal: ['#3a2620', '#4c332a'], violet: ['#241a22', '#352832'], coral: ['#b0602f', '#c9773f'] }
export const LED = { kid: '#ffb27a', puffs: '#ffd166', beanie: '#8fe3ea', bob: '#ffa3b5' }

const cache = new Map()
export function friendGeometry(kind = 'kid', palette = kind, detail = 1) {
  const key = `${kind}/${palette}/${detail}`
  if (cache.has(key)) return cache.get(key)
  const p = PALETTES[palette], s = Math.round(20 * detail)
  const sph = (r) => new THREE.SphereGeometry(r, s, Math.round(s * 0.7))
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, Math.max(3, Math.round(5 * detail)), s)
  const tor = (r, t, a = PI * 2) => new THREE.TorusGeometry(r, t, Math.max(6, Math.round(8 * detail)), s * 2, a)

  const prof = [[0, 0.46], [0.2, 0.47], [0.33, 0.54], [0.385, 0.68], [0.37, 0.86], [0.31, 1.04], [0.22, 1.16], [0, 1.17]].map(([x, y]) => new THREE.Vector2(x, y))
  const torso = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(16), s)
  const folded = kind === 'beanie', hair = p.hair ?? HAIR[palette] ?? ['#7a4a2e', '#93603d']
  const body = [
    [torso, p.suit],
    [tor(0.25, 0.055), p.trim, [0, 1.12, 0], [PI / 2, 0, 0]],
    [tor(0.385, 0.03), p.dark, [0, 0.66, 0], [PI / 2, 0, 0]],
    [cap(0.145, 0.2), p.suit, [-0.18, 0.34, 0]], [cap(0.145, 0.2), p.suit, [0.18, 0.34, 0]],
    [tor(0.14, 0.035), p.dark, [-0.18, 0.2, 0], [PI / 2, 0, 0]], [tor(0.14, 0.035), p.dark, [0.18, 0.2, 0], [PI / 2, 0, 0]],
    [sph(0.2), p.trim, [-0.19, 0.1, 0.07], [0, 0, 0], [0.92, 0.55, 1.35]], [sph(0.2), p.trim, [0.19, 0.1, 0.07], [0, 0, 0], [0.92, 0.55, 1.35]],
    [markGeometry(0.12, 0.05, Math.round(8 * detail)), p.dark, [0, 0.92, 0.335], [-0.17, 0, 0], 0.13],
    [new THREE.SphereGeometry(0.19, 10, 8), p.dark, [0, 1.045, 0.315], [0, 0, 0], 0.13],
  ]
  if (folded) body.push(
    [cap(0.095, 0.24), p.suit, [-0.4, 0.93, 0.05], [0.35, 0, -0.35]], [cap(0.095, 0.24), p.suit, [0.4, 0.93, 0.05], [0.35, 0, 0.35]],
    [cap(0.09, 0.42), p.suit, [0.04, 0.79, 0.4], [0, 0.1, PI / 2 - 0.16]], [cap(0.09, 0.42), p.suit, [-0.04, 0.73, 0.43], [0, -0.1, PI / 2 + 0.16]],
    [sph(0.11), p.trim, [0.3, 0.83, 0.37]], [sph(0.11), p.trim, [-0.3, 0.81, 0.38]],
  )
  else body.push(
    [cap(0.095, 0.4), p.suit, [-0.43, 0.83, 0.03], [0.12, 0, -0.3]], [cap(0.095, 0.4), p.suit, [0.43, 0.83, 0.03], [0.12, 0, 0.3]],
    [tor(0.095, 0.03), p.dark, [-0.5, 0.63, 0.05], [PI / 2 + 0.1, -0.3, 0]], [tor(0.095, 0.03), p.dark, [0.5, 0.63, 0.05], [PI / 2 + 0.1, 0.3, 0]],
    [sph(0.12), p.trim, [-0.52, 0.53, 0.06], [0, 0, 0], [0.9, 1.1, 0.8]], [sph(0.12), p.trim, [0.52, 0.53, 0.06], [0, 0, 0], [0.9, 1.1, 0.8]],
  )

  // Head parts are built around the neck joint so the head can turn on its own.
  const HY = 0.46
  const head = [
    [sph(0.6), p.head, [0, HY, 0], [0, 0, 0], [1.04, 0.93, 0.95]],
    [tor(0.3, 0.06), p.dark, [0, -0.06, 0], [PI / 2, 0, 0]],
  ]
  if (kind === 'kid') {
    const r = rng(7)
    for (let i = 0; i < 120; i++) {
      // spread evenly over the crown, a little further down at the back
      const a = i * 2.39996, back = Math.cos(a) < 0 ? 1.4 : 0.98, t = Math.sqrt((i + 0.5) / 120) * back, z = Math.cos(a) * Math.sin(t) * 0.57 - 0.02
      head.push([new THREE.IcosahedronGeometry(0.085 + r() * 0.04, Math.max(1, Math.round(2 * detail))), hair[r() > 0.5 ? 0 : 1],
        [Math.sin(a) * Math.sin(t) * 0.62, HY + Math.cos(t) * 0.565, z]])
    }
    head.push(
      [tor(0.655, 0.05, PI), p.trim, [0, HY + 0.03, -0.04]],
      [new THREE.CylinderGeometry(0.2, 0.22, 0.14, s * 2), p.trim, [-0.655, HY, -0.02], [0, 0, PI / 2]], [new THREE.CylinderGeometry(0.2, 0.22, 0.14, s * 2), p.trim, [0.655, HY, -0.02], [0, 0, -PI / 2]],
      [tor(0.17, 0.06), p.dark, [-0.59, HY, -0.02], [0, PI / 2, 0]], [tor(0.17, 0.06), p.dark, [0.59, HY, -0.02], [0, PI / 2, 0]],
      [new THREE.CylinderGeometry(0.1, 0.1, 0.03, s), p.suit, [-0.735, HY, -0.02], [0, 0, PI / 2]], [new THREE.CylinderGeometry(0.1, 0.1, 0.03, s), p.suit, [0.735, HY, -0.02], [0, 0, PI / 2]],
    )
  }
  // a smooth cap of hair, set back so the face stays clear
  const ico = (r) => new THREE.IcosahedronGeometry(r, Math.max(1, Math.round(2 * detail)))
  const hairCap = () => head.push([sph(0.6), hair[0], [0, HY + 0.075, -0.085], [0, 0, 0], [1.07, 0.97, 0.98]])
  if (kind === 'kid') {
    body.push([cap(0.24, 0.3), p.trim, [0, 0.84, -0.4], [0, 0, 0], [1.15, 1, 0.72]], [cap(0.13, 0.16), p.dark, [0, 0.72, -0.56], [0, 0, PI / 2], [1, 1, 0.6]])
    for (const x of [-1, 1]) body.push([tor(0.2, 0.035), p.dark, [x * 0.2, 0.95, 0], [0, PI / 2, 0], [1.7, 1, 1]])
  }
  if (kind === 'puffs') {
    const r = rng(11)
    hairCap()
    for (const x of [-1, 1]) {
      for (let i = 0; i < 34; i++) {
        const y = 1 - (2 * (i + 0.5)) / 34, a = i * 2.39996, q = Math.sqrt(1 - y * y)
        head.push([ico(0.1 + r() * 0.035), hair[r() > 0.5 ? 0 : 1], [x * 0.55 + Math.cos(a) * q * 0.22, HY + 0.56 + y * 0.22, -0.08 + Math.sin(a) * q * 0.22]])
      }
      head.push([tor(0.13, 0.055), p.skin, [x * 0.42, HY + 0.42, -0.07], [PI / 2, x * 0.75, 0]])
    }
    for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 2.3; head.push([ico(0.085), hair[i % 2], [Math.sin(a) * 0.53, HY + 0.4 - Math.abs(a) * 0.05, Math.cos(a) * 0.42]]) }
    body.push([tor(0.29, 0.095), p.skin, [0, 1.13, 0], [PI / 2, 0, 0]], [cap(0.085, 0.34), p.skin, [0.2, 0.88, 0.36], [-0.12, 0, 0.12], [1, 1, 0.55]], [cap(0.085, 0.2), p.trim, [0.06, 0.95, 0.38], [-0.12, 0, -0.2], [1, 1, 0.5]])
  }
  if (kind === 'beanie') {
    const dome = new THREE.SphereGeometry(0.6, s * 2, s, 0, PI * 2, 0, 1.02)
    for (let i = 0; i < 15; i++) { const a = 1.15 + (i / 14) * (PI * 2 - 2.3); head.push([cap(0.085, 0.16), hair[i % 2], [Math.sin(a) * 0.585, HY + 0.1 - (i % 2) * 0.05, Math.cos(a) * 0.55 - 0.02], [0, a, 0]]) }
    head.push([dome, p.skin, [0, HY + 0.085, -0.03], [-0.08, 0, 0], [1.05, 1.05, 1.02]])
    for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; head.push([cap(0.062, 0.11), i % 2 ? p.trim : '#e6d2b5', [Math.sin(a) * 0.54, HY + 0.385 - Math.cos(a) * 0.045, Math.cos(a) * 0.525 - 0.03], [0, a, 0]]) }
    for (let i = 0; i < 22; i++) { const y = 1 - (2 * (i + 0.5)) / 22, a = i * 2.39996, q = Math.sqrt(1 - y * y); head.push([ico(0.075), p.trim, [Math.cos(a) * q * 0.13, HY + 0.82 + y * 0.13, -0.09 + Math.sin(a) * q * 0.13]]) }
  }
  if (kind === 'bob') {
    hairCap()
    for (let i = 0; i < 17; i++) {
      const u = i / 16, a = 1.12 + u * (PI * 2 - 2.24), back = Math.sin(u * PI)
      head.push([cap(0.125, 0.42 + back * 0.3), hair[i % 2], [Math.sin(a) * 0.6, HY - 0.1 - back * 0.16, Math.cos(a) * 0.52 - 0.06], [Math.cos(a) * 0.1, 0, -Math.sin(a) * 0.1]], [sph(0.1), hair[i % 2], [Math.sin(a) * 0.64, HY - 0.4 - back * 0.3, Math.cos(a) * 0.56 - 0.06]])
    }
    for (let i = 0; i < 8; i++) { const a = -0.95 + i * 0.27; head.push([cap(0.085, 0.17), hair[i % 2], [Math.sin(a) * 0.53, HY + 0.4 - Math.abs(a) * 0.06, Math.cos(a) * 0.43], [0.5, a, 0.55]]) }
    const st = new THREE.Shape()
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + PI / 2, d = i % 2 ? 0.08 : 0.16; i ? st.lineTo(Math.cos(a) * d, Math.sin(a) * d) : st.moveTo(Math.cos(a) * d, Math.sin(a) * d) }
    st.closePath()
    head.push([new THREE.ExtrudeGeometry(st, { depth: 0.04, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2 }), '#ffd166', [0.47, HY + 0.4, 0.34], [-0.5, 0.75, 0.2]])
    const cape = new THREE.CylinderGeometry(0.3, 0.66, 0.92, s, 3, true, PI - 1.15, 2.3)
    const thin = cape.clone(); thin.scale(0.96, 1, 0.96); thin.index.array.reverse()
    body.push([cape, p.skin, [0, 0.7, -0.02]], [thin, p.dark, [0, 0.7, -0.02]], [tor(0.3, 0.06), p.skin, [0, 1.14, 0], [PI / 2, 0, 0]], [sph(0.07), '#ffd166', [0, 1.1, 0.31]])
  }
  const visor = new THREE.SphereGeometry(0.625, 40, 28, PI / 2 - 0.86, 1.72, PI / 2 - 0.56, 1.12)
  visor.scale(1.04, 0.93, 0.95); visor.translate(0, HY, 0)

  const out = { body: paint(body), head: paint(head), visor }
  cache.set(key, out)
  return out
}
