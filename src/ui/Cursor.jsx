import { useEffect, useRef } from 'react'
import { gsap, lenis } from '../lib/scroll'
import { useApp } from '../lib/store'
import { unpoint } from '../lib/cursor'

// A soft ring that trails the normal pointer and names what a tap will do. Buttons lean towards it.
export default function Cursor() {
  const ring = useRef(), word = useRef()
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = ring.current, p = { x: innerWidth / 2, y: innerHeight / 2 }, at = { ...p }
    let pull = null, shown = false
    const move = (e) => {
      p.x = e.clientX; p.y = e.clientY
      if (!shown) { shown = true; at.x = p.x; at.y = p.y; el.style.opacity = 1 }
      const b = e.target.closest?.('.btn, .brand, .hold button, .hunt')
      if (pull && pull !== b) { gsap.to(pull, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,.5)', clearProps: 'transform' }); pull = null }
      if (b && !useApp.getState().calm) {
        pull = b
        const r = b.getBoundingClientRect()
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.28, duration: 0.35, ease: 'power2.out' })
      }
      el.classList.toggle('over', !!e.target.closest?.('a, button'))
    }
    const tick = () => {
      at.x += (p.x - at.x) * 0.2; at.y += (p.y - at.y) * 0.2
      el.style.transform = `translate(${at.x}px, ${at.y}px)`
      // the world moves under a resting pointer while scrolling, so the old label no longer applies
      if (Math.abs(lenis?.velocity ?? 0) > 1) unpoint()
      const cue = document.body.style.cursor === 'pointer' ? document.body.dataset.cue ?? '' : ''
      if (cue && word.current.textContent !== cue) word.current.textContent = cue
      el.classList.toggle('cue', !!cue)
    }
    const hide = () => { shown = false; el.style.opacity = 0 }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    gsap.ticker.add(tick)
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', hide); gsap.ticker.remove(tick) }
  }, [])
  return <div className="cursor" ref={ring} aria-hidden="true"><i /><span ref={word} /></div>
}
