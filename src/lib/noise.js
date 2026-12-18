// Small value-noise helpers, used to paint the toy globe and the planet once at start-up.
const hash = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}
const s = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t

export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const u = s(x - xi), v = s(y - yi), w = s(z - zi)
  const p = (i, j, k) => hash(xi + i, yi + j, zi + k)
  return mix(
    mix(mix(p(0, 0, 0), p(1, 0, 0), u), mix(p(0, 1, 0), p(1, 1, 0), u), v),
    mix(mix(p(0, 0, 1), p(1, 0, 1), u), mix(p(0, 1, 1), p(1, 1, 1), u), v),
    w,
  )
}
export function fbm(x, y, z, oct = 4) {
  let a = 0.5, f = 0
  for (let i = 0; i < oct; i++) {
    f += a * noise3(x, y, z)
    x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5
  }
  return f
}

// Deterministic random so the toy shelves look the same on every visit.
export function rng(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
