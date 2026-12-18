// Where each playroom station sits (the room is centred on y = 200) and how the camera frames it.
const Y = 200
export const spotCams = {
  all: { look: [0, Y + 0.9, 0], dir: [1, 0.82, 1], dist: 30, fov: 22 },
  shapes: { look: [2.0, Y + 1.15, 2.1], dir: [0.55, 0.85, 1], dist: 9, fov: 30 },
  feelings: { look: [0, Y + 1.7, -0.7], dir: [0.35, 0.16, 1], dist: 7.6, fov: 34 },
  calm: { look: [-3.7, Y + 1.5, -2.6], dir: [0.5, 0.24, 1], dist: 8.2, fov: 34 },
  music: { look: [-3.1, Y + 0.5, 2.6], dir: [0.1, 1.05, 1], dist: 7.5, fov: 30 },
}
export const spots = [
  { id: 'shapes', name: 'Match the shapes', hint: 'Tap a block and watch it find its home.' },
  { id: 'feelings', name: 'Faces and feelings', hint: 'Pick a feeling. The leader will show it on the visor.' },
  { id: 'calm', name: 'Breathe with the tent', hint: 'Breathe in as the light grows. Breathe out as it fades.' },
  { id: 'music', name: 'Play the xylophone', hint: 'Tap the bars. There are no wrong notes.' },
]
export const feelings = [
  { face: 'happy', label: 'Happy' }, { face: 'calm', label: 'Calm' }, { face: 'wow', label: 'Surprised' },
  { face: 'sad', label: 'Sad' }, { face: 'grumpy', label: 'Grumpy' }, { face: 'wink', label: 'Playful' },
]
