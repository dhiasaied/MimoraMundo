import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'
import { useApp } from '../lib/store'
import { videos } from '../data/videos'
import Episodes from '../ui/Episodes'
import Finale from '../ui/Finale'
import Mark from '../ui/Mark'

export default function Videos() {
  const root = useRef(), [view, setView] = useState('grid'), set = useApp((s) => s.set)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.work').forEach((el) => gsap.fromTo(el, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 94%' } }))
    }, root)
    return () => ctx.revert()
  }, [view])
  // cards tip towards the pointer
  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, s = e.currentTarget.style
    s.setProperty('--rx', `${(0.5 - y) * 9}deg`); s.setProperty('--ry', `${(x - 0.5) * 11}deg`); s.setProperty('--gx', `${x * 100}%`); s.setProperty('--gy', `${y * 100}%`)
  }
  return (
    <main ref={root} className="videos">
      <div className="videos-sheet">
        <h1><span>Our</span><Mark /><span>videos</span></h1>
        <div className="bar">
          <p>Six to start with</p>
          <div role="group" aria-label="Layout">{['Grid', 'List'].map((x) => <button key={x} aria-pressed={view === x.toLowerCase()} onClick={() => setView(x.toLowerCase())}>{x}</button>)}</div>
        </div>
        <ul className={`works ${view}`} key={view}>
          {videos.map((v) => (
            <li key={v.id} className="work"><button onClick={() => set({ open: v.id })}>
              <figure onPointerMove={view === 'grid' ? tilt : undefined}><img src={v.img} alt="" /></figure>
              <h2>{v.title}</h2><p>{v.sub}</p><span className="meta"><i>{v.topic}</i><i>{v.length}</i></span>
            </button></li>
          ))}
        </ul>
        <section className="episodes"><h2>Longer episodes</h2><Episodes /></section>
      </div>
      <section className="videos-end"><Finale className="finale static" /></section>
    </main>
  )
}
