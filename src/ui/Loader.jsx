import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'
import { rng } from '../lib/noise'
import { useApp } from '../lib/store'
import { MARK } from './Mark'

const RINGS = [92, 118, 144, 170, 196]
const COLORS = ['#ffb27a', '#e2665a', '#39a3a6', '#8d72cf', '#fff1df']

// A stacking-ring toy seen from above. Its pieces light up as the world loads.
export default function Loader({ onEnter }) {
  const ready = useApp((s) => s.ready)
  const [pct, setPct] = useState(0), [gone, setGone] = useState(false)
  const root = useRef(), n = useRef({ v: 0 }), tween = useRef()
  const arcs = useMemo(() => {
    const r = rng(4), out = []
    RINGS.forEach((rad) => {
      let a = r() * 360
      const end = a + 352
      while (a < end) {
        const len = Math.min(14 + r() * 52, end - a)
        if (len > 9) out.push({ rad, a, len: len - 8, c: r() > 0.74 ? COLORS[Math.floor(r() * 5)] : null, o: (a % 360) / 360 })
        a += len
      }
    })
    return out
  }, [])

  useEffect(() => {
    const onUpdate = () => setPct(Math.round(n.current.v))
    tween.current = gsap.to(n.current, ready ? { v: 100, duration: 0.7, ease: 'power1.out', onUpdate } : { v: 88, duration: 6, ease: 'power2.out', onUpdate })
    return () => tween.current.kill()
  }, [ready])

  const enter = () => {
    onEnter()
    const $ = (s) => root.current.querySelector(s)
    gsap.timeline({ onComplete: () => setGone(true) })
      .to($('.loader-ui'), { autoAlpha: 0, y: 12, duration: 0.3 })
      .to($('svg'), { scale: 3.4, rotate: 40, autoAlpha: 0, duration: 1.1, ease: 'power2.in' }, 0.05)
      .to(root.current, { autoAlpha: 0, duration: 0.7 }, 0.65)
  }
  if (gone) return null
  const done = pct >= 100, p = pct / 100
  return (
    <div className="loader" ref={root}>
      <svg viewBox="-250 -250 500 500" aria-hidden="true">
        {Array.from({ length: 72 }, (_, i) => (
          <line key={i} x1="0" y1={i % 6 ? -226 : -222} x2="0" y2="-234" transform={`rotate(${i * 5})`} stroke="#ffb27a" strokeWidth="2.4" strokeLinecap="round" opacity={i / 72 < p ? 1 : 0.18} />
        ))}
        {arcs.map((s, i) => {
          const C = 2 * Math.PI * s.rad
          return (
            <circle key={i} r={s.rad} fill="none" strokeWidth="18" strokeLinecap="round" stroke={s.o >= p ? '#0d2a31' : s.c ?? '#1d4b56'}
              strokeDasharray={`${Math.max(0.1, (s.len / 360) * C - 14)} ${C}`} transform={`rotate(${s.a - 90})`} style={{ transition: 'stroke .5s' }} />
          )
        })}
        <g transform="translate(0 8) scale(42)" fill="#fff1df"><path d={MARK} /><circle cy="-.86" r=".2" fill="#ffb27a" /></g>
      </svg>
      <div className="loader-ui">
        {done
          ? <><button className="btn big" onClick={enter}>Come inside</button><p>Sound is off. Turn it on whenever you like.</p></>
          : <span className="pct" role="progressbar" aria-label="Loading" aria-valuenow={pct}>{String(pct).padStart(3, '0')}</span>}
      </div>
    </div>
  )
}
