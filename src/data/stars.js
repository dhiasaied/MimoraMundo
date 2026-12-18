import { friendAngle, screenAngle } from './story'
const on = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r]

// Seven hidden stars. `from`/`to` is the stretch of the story where each can be seen, `go` is where the hint leads.
export const stars = [
  { id: 'hero', pos: [1.3, 61.72, -0.35], s: 0.5, from: -1, to: 0.9, go: 0, place: 'beside the leader' },
  { id: 'roof', pos: [1.5, 13.4, 1.2], s: 1, from: 3.5, to: 5.1, go: 4.1, place: 'under the round roof' },
  { id: 'globe', pos: [-1.75, 5.15, 1.4], s: 1, from: 5.5, to: 6.6, go: 6, place: 'above the toy globe' },
  { id: 'poster', pos: on(8.7, screenAngle(2) - 0.13, 9.1), s: 1.1, from: 9.2, to: 10.4, go: 9.8, place: 'on top of a poster' },
  { id: 'gallery', pos: on(8.6, friendAngle(4), 14.9), s: 0.8, from: 14.6, to: 15.5, go: 15.14, place: 'over the music note' },
  { id: 'friends', pos: on(8.6, friendAngle(15), 14.95), s: 0.8, from: 19, to: 20.1, go: 19.5, place: 'close to the thinker' },
  { id: 'playroom', pos: [3.9, 202.15, -3.9], s: 1.1, room: true, place: 'on a shelf in the playroom' },
]
export const visible = (s, mode, t) => (s.room ? mode === 'playroom' : mode === 'home' && t >= s.from && t <= s.to)
