import { useEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import { world } from '../lib/world'
import { useApp } from '../lib/store'

const C = 2 * Math.PI * 56
export default function HoldButton() {
  const ring = useRef(), { domeOpen, set } = useApp()
  useEffect(() => {
    const draw = () => { if (ring.current) ring.current.style.strokeDashoffset = C * (1 - world.hold) }
    const up = () => { world.holding = false }, ends = ['pointerup', 'pointercancel', 'blur']
    gsap.ticker.add(draw)
    ends.forEach((e) => window.addEventListener(e, up))
    return () => { gsap.ticker.remove(draw); ends.forEach((e) => window.removeEventListener(e, up)) }
  }, [])
  const down = () => { if (domeOpen) set({ domeOpen: false }); else world.holding = true }
  const key = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down() } }
  return (
    <div className="hold">
      <button onPointerDown={down} onKeyDown={key} onKeyUp={() => { world.holding = false }} onContextMenu={(e) => e.preventDefault()}>
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" /><circle ref={ring} cx="60" cy="60" r="56" strokeDasharray={C} strokeDashoffset={C} /></svg>
        <span>{domeOpen ? 'Tap to close' : 'Hold to open'}</span>
      </button>
    </div>
  )
}
