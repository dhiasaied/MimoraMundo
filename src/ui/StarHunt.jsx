import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap, lenis } from '../lib/scroll'
import { LENGTH } from '../data/story'
import { stars, visible } from '../data/stars'
import { useApp } from '../lib/store'
import { world } from '../lib/world'
import { useGo } from './Transition'

const STAR = 'M0-10 2.9-3.6 9.8-2.9 4.6 1.7 6.1 8.5 0 5 -6.1 8.5 -4.6 1.7 -9.8-2.9 -2.9-3.6Z'
const COLORS = ['#ffb27a', '#e2665a', '#5cc3c6', '#b79df0', '#ffd166', '#fff1df']

// Paper stars and dots falling once, when the last star is found.
function Confetti() {
  const ref = useRef()
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d'), k = Math.min(devicePixelRatio, 2), W = (c.width = innerWidth * k), H = (c.height = innerHeight * k), path = new Path2D(STAR)
    const bits = Array.from({ length: 130 }, (_, i) => ({ x: W * Math.random(), y: -H * Math.random() * 0.7, v: H * (0.22 + Math.random() * 0.2), r: Math.random() * 6, w: (Math.random() - 0.5) * 4, s: k * (0.5 + Math.random() * 0.8), c: COLORS[i % 6], o: Math.random() * 6, star: i % 3 }))
    const t0 = performance.now()
    const draw = () => {
      const t = (performance.now() - t0) / 1000
      g.clearRect(0, 0, W, H)
      bits.forEach((b) => {
        g.save(); g.translate(b.x + Math.sin(t * 1.6 + b.o) * 30 * k, b.y + b.v * t); g.rotate(b.r + b.w * t); g.scale(b.s, b.s * Math.cos(t * 3 + b.o)); g.fillStyle = b.c
        if (b.star) g.fill(path); else { g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill() }
        g.restore()
      })
    }
    gsap.ticker.add(draw)
    return () => gsap.ticker.remove(draw)
  }, [])
  return <canvas ref={ref} className="confetti" aria-hidden="true" />
}

// The counter in the corner. Pressing it leads to the next star, or catches it when it is already in view,
// so the hunt also works from the keyboard.
export default function StarHunt() {
  const { stars: got, catchStar, calm } = useApp(), { pathname } = useLocation(), go = useGo()
  const [msg, setMsg] = useState(''), [party, setParty] = useState(false), timer = useRef(), icon = useRef()
  const say = (m, ms = 4200) => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), ms) }
  useEffect(() => {
    if (!got.length) return
    gsap.fromTo(icon.current, { scale: 1.9, rotate: -50 }, { scale: 1, rotate: 0, duration: 0.9, ease: 'elastic.out(1.1,.45)' })
    if (got.length < stars.length) { say(`Star ${got.length} of ${stars.length}`); return }
    say('You found every star! The sky at the end of the story has changed.', 8000)
    if (calm) return
    setParty(true)
    const t = setTimeout(() => setParty(false), 7000)
    return () => clearTimeout(t)
  }, [got.length]) // eslint-disable-line
  const press = (e) => {
    const left = stars.filter((s) => !got.includes(s.id))
    if (!left.length) { say('You found all seven stars.'); return }
    const here = left.find((s) => visible(s, world.mode, world.t))
    if (here) { catchStar(here.id); return }
    const s = left[0]
    say(`Look ${s.place}`, 7000)
    if (s.room) { if (pathname !== '/playroom') go(e, '/playroom'); else useApp.getState().set({ spot: null }) }
    else if (pathname !== '/') go(e, '/')
    else lenis.scrollTo((s.go / LENGTH) * lenis.limit, { duration: calm ? 1 : 2.4 })
  }
  return (
    <>
      <button className="hunt" onClick={press} aria-label={`Hidden stars: ${got.length} of ${stars.length} found. Show me the next one`} title="Find the hidden stars">
        <svg ref={icon} viewBox="-11 -11 22 21" aria-hidden="true"><path d={STAR} /></svg><b>{got.length}/{stars.length}</b>
      </button>
      <p className={`toast ${msg ? 'on' : ''}`} role="status">{msg}</p>
      {party && <Confetti />}
    </>
  )
}
