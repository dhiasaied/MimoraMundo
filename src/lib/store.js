import { create } from 'zustand'
import { world } from './world'
import { note } from './audio'
import { stars } from '../data/stars'

const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export const useApp = create((set) => ({
  ready: false, // assets are in
  entered: false, // the visitor pressed the button on the loader
  level: 0,
  screen: 0, // poster in front of the camera
  inSpin: false,
  inDome: false,
  open: null, // id of the video whose panel is open
  domeOpen: false,
  calm: reduced, // calm mode: slower, less drift
  sound: false,
  spot: null, // playroom station
  stars: [], // ids of the hidden stars found on this visit
  catchStar: (id) => set((s) => {
    if (s.stars.includes(id)) return s
    const next = [...s.stars, id]
    world.allStars = next.length === stars.length
    if (s.sound) [0, 2, 4].forEach((n, i) => setTimeout(() => note(n + (next.length % 3)), i * 110))
    return { stars: next }
  }),
  set,
}))
