import { create } from 'zustand'

// State shared by the playroom scene and its on-screen buttons.
export const usePlay = create((set) => ({
  placed: [false, false, false, false],
  face: 'happy',
  phase: 'in', // breathing: 'in' or 'out'
  toggle: (i) => set((s) => ({ placed: s.placed.map((p, k) => (k === i ? !p : p)) })),
}))
