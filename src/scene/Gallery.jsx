import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import Friend from './Friend'
import { friendAngle, roomForWords, team, themes } from '../data/story'
import { FACES } from '../lib/face'
import { world } from '../lib/world'

const CROWD = [['kid', 'teal'], ['beanie', 'violet'], ['puffs', 'coral'], ['bob', 'coral'], ['puffs', 'teal'], ['kid', 'violet'], ['beanie', 'teal'], ['bob', 'violet'], ['kid', 'coral']]
const FEATURED = [['bob', 'teal'], ['kid', 'teal'], ['puffs', 'coral'], ['beanie', 'violet'], ['kid', 'violet']]
const STAR_FACE = { kid: 'happy', puffs: 'wow', beanie: 'grumpy', bob: 'calm' }

function Standing({ k }) {
  const star = team.find((m) => m.k === k), theme = themes.findIndex((m) => m.k === k)
  const [kind, palette] = star ? [star.kind, star.kind] : FEATURED[theme] ?? CROWD[(k * 5 + 2) % CROWD.length]
  const [face, setFace] = useState(star ? STAR_FACE[kind] : themes[theme]?.face ?? FACES[(k * 7) % 6])
  const a = friendAngle(k), holder = useRef(), shy = roomForWords.includes(k)
  useFrame(() => { if (shy) holder.current.visible = !(world.mode === 'home' && world.t > 11) })
  const next = (e) => {
    if (e.delta > 8) return
    e.stopPropagation()
    setFace(FACES[(FACES.indexOf(face) + 1) % FACES.length])
  }
  return (
    <group ref={holder}><Friend kind={kind} palette={palette} face={face} seed={k} detail={star ? 1.4 : 0.95} gloss={!!star || theme >= 0} look={star || theme >= 0 ? 0.8 : 0.3}
      scale={star ? 1.06 : 1} position={[Math.sin(a) * 9.6, 12.44, Math.cos(a) * 9.6]} rotation-y={a + Math.PI} onClick={next} /></group>
  )
}

// Twenty-four friends, all the way round the balcony. Tap one to change its feeling.
export default function Gallery() {
  return Array.from({ length: 24 }, (_, k) => <Standing key={k} k={k} />)
}
