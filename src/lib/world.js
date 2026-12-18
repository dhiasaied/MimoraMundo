import { screenAngle } from '../data/story'

// Plain mutable state the timeline writes and the 3D scene reads every frame.
// Cameras are cylindrical: r/a/y for the eye, lr/la/ly for the target. A negative r puts the eye
// on the far side of the tower axis.
const A = screenAngle(0)

export const heroCam = { r: -4.5, a: A, y: 61.66, lr: 0, la: A, ly: 61.5, fov: 28, hf: 21, side: 0, drop: 0 }

export const world = {
  t: 0,
  intro: 0, // 0..1 after the visitor comes in
  dive: 0, // leaning in to an opened poster
  tap: { x: 0.5, y: 0.5 }, // last press, as a share of the window
  allStars: false,
  mode: 'home',
  rig: { ...heroCam },
  fade: 0,
  iris: 0, // 0 shut, 1 open
  logo: 1,
  screens: 0, // 0 sleeping pattern, 1 posters
  hold: 0,
  pulse: 0, // a tap on the portal, fading from 1
  holding: false,
  pointer: { x: 0, y: 0 },
  page: 0, // scroll 0..1 on the inner pages
  hero: 1, // light mix
  gallery: 0,
}

if (import.meta.env.DEV) window.__world = world
