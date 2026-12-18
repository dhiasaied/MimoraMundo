// One unit of story time is one "step" of scroll. Everything on the home page hangs off these numbers.
export const OUT = 20.9 // the camera leaves through the roof
export const LENGTH = OUT + 2
export const STEP_VH = 88

const B = Math.PI
const RAD = Math.PI / 180

export const SCREEN_STEP = 60 * RAD
export const screenAngle = (i) => B - i * SCREEN_STEP
export const FRIEND_STEP = 15 * RAD
export const friendAngle = (k) => screenAngle(5) - 45 * RAD - k * FRIEND_STEP

export const SPIN = { start: 8.2, each: 0.8 }
export const screenTime = (i) => SPIN.start + i * SPIN.each

export const levels = [
  { id: 'home', name: 'Home', from: 0, to: 0 },
  { id: 'world', name: 'World', from: 3.7, to: 4.9 },
  { id: 'dome', name: 'Dome', from: 5.9, to: 6.5 },
  { id: 'videos', name: 'Videos', from: 7.5, to: SPIN.start },
  { id: 'themes', name: 'Themes', from: 12.9, to: 13.7 },
  { id: 'friends', name: 'Friends', from: 17.2, to: 17.9 },
]

// Gallery places that empty out once the camera is up there, so the words have room.
export const roomForWords = [1, 3, 5, 7, 9, 10, 12, 14, 16, 18]

// Five themes, each told by one friend on the gallery under its own sign of light (see Swarm.jsx).
export const themes = [
  { k: 0, face: 'calm', title: 'Calm', text: 'Slow breathing, quiet corners and gentle ways through a meltdown.' },
  { k: 2, face: 'happy', title: 'Routines', text: 'Mornings, school, homework and potty time, shown one step at a time.' },
  { k: 4, face: 'wow', title: 'Play', text: 'Art, blocks and music that let hands and ears explore.' },
  { k: 6, face: 'sad', title: 'Feelings', text: 'Naming happy, sad, angry and calm, so big emotions get smaller.' },
  { k: 8, face: 'wink', title: 'First ideas', text: 'Colors, numbers and shapes, repeated until they stick.' },
]
export const themeTime = (i) => 13.7 + i * 0.72

export const team = [
  { k: 11, kind: 'kid', name: 'The leader', role: 'Curls, ear defenders, big smile', text: 'Knows the way, and knows when the world is too loud. Always has room for one more hug.' },
  { k: 13, kind: 'puffs', name: 'The painter', role: 'Excited about everything', text: 'First to laugh, first to try, first to say "again!"' },
  { k: 15, kind: 'beanie', name: 'The thinker', role: 'A little bit grumpy', text: 'Arms crossed, and loved exactly like that. Every feeling is welcome here.' },
  { k: 17, kind: 'bob', name: 'The dreamer', role: 'Soft voice, long stories', text: 'Looks out of the window for a while, then tells you what the clouds were doing.' },
]
export const teamTime = (i) => 17.9 + i * 0.8

// Scroll captions. `at` = fully in, `out` = starts leaving.
export const captions = [
  { id: 'm1', at: 1.75, out: 2.3, pos: 'left', lines: [['wide', 'The world'], ['soft', 'can feel very'], ['glow', 'loud.']] },
  { id: 'm2', at: 2.8, out: 3.3, pos: 'right', lines: [['wide', 'We made one'], ['soft', 'that is gentle'], ['glow', 'enough to explore.']] },
  { id: 'world', at: 4.3, out: 5.15, pos: 'low', chips: ['Colors', 'Emotions', 'Numbers', 'Shapes', 'Routines', 'Calm'], lines: [['wide', 'A safe and'], ['soft', 'loving'], ['glow', 'world.']] },
  { id: 'lift', at: OUT + 0.35, out: OUT + 0.6, pos: 'center', lines: [['soft', 'and it keeps'], ['wide', 'growing.']] },
]
