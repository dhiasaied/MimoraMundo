import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import Friend from './Friend'
import { useApp } from '../lib/store'

// The four friends drift around the last words like explorers on a space walk.
const CREW = [['kid', 'happy', -1, 1, 0.2], ['bob', 'calm', 1, 1, -0.25], ['puffs', 'wow', -1, -1, 0.3], ['beanie', 'wink', 1, -1, -0.15]]
export default function Crew() {
  const refs = useRef([])
  useFrame(({ clock, size }) => {
    const t = clock.elapsedTime * (useApp.getState().calm ? 0.3 : 1), aspect = size.width / size.height, tall = aspect < 1
    const x = tall ? 2.9 * aspect * 2 : Math.min(7.4, 4.7 * aspect), y = tall ? 4.3 : 2.7
    refs.current.forEach((g, i) => {
      const [, , sx, sy, tilt] = CREW[i], o = i * 1.9
      g.position.set(sx * x + Math.sin(t * 0.3 + o) * 0.25, 119 + sy * y + Math.sin(t * 0.45 + o) * 0.3, 0.6)
      g.rotation.set(Math.sin(t * 0.35 + o) * 0.22, -sx * 0.45 + Math.sin(t * 0.22 + o) * 0.35, tilt + Math.sin(t * 0.28 + o) * 0.15)
      g.scale.setScalar(tall ? 0.75 : 1.05)
    })
  })
  return CREW.map(([kind, face], i) => <group key={kind} ref={(g) => { refs.current[i] = g }}><Friend kind={kind} face={face} seed={i} look={0.6} detail={1.2} gloss /></group>)
}
