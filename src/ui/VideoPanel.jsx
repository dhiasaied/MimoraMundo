import { useEffect, useRef, useState } from 'react'
import { gsap, lenis } from '../lib/scroll'
import { useApp } from '../lib/store'
import { world } from '../lib/world'
import { videos } from '../data/videos'

// The round wipe starts where the visitor pressed, like the lens of a projector opening.
const iris = (el, a, b, o) => {
  const v = { r: a }, draw = () => { el.style.clipPath = `circle(${v.r}% at var(--x) var(--y))` }
  draw()
  gsap.killTweensOf(el.iris ?? {}); el.iris = v
  gsap.to(v, { r: b, onUpdate: draw, ...o, onComplete: () => { if (b > 100) el.style.clipPath = 'none'; o.onComplete?.() } })
}

// The sheet that opens over the tower when a poster is chosen.
export default function VideoPanel() {
  const { open, set } = useApp()
  const [id, setId] = useState(null), [play, setPlay] = useState(false)
  const root = useRef(), close = useRef(), from = useRef()

  useEffect(() => {
    if (open) {
      if (!id) from.current = document.activeElement
      setId(open); setPlay(false); lenis?.stop()
    } else if (id) {
      lenis?.start()
      iris(root.current, 150, 0, { duration: 0.6, ease: 'power3.inOut', onComplete: () => { setId(null); from.current?.focus?.({ preventScroll: true }) } })
    }
  }, [open]) // eslint-disable-line
  useEffect(() => {
    if (!id) return
    const r = root.current.getBoundingClientRect(), { x, y } = world.tap
    root.current.style.setProperty('--x', `${x * innerWidth - r.left}px`); root.current.style.setProperty('--y', `${y * innerHeight - r.top}px`)
    iris(root.current, 0, 150, { duration: useApp.getState().calm ? 0.5 : 1.15, ease: 'power3.inOut' })
    close.current?.focus({ preventScroll: true })
  }, [!!id]) // eslint-disable-line
  useEffect(() => {
    if (!id) return
    const el = root.current
    el.scrollTop = 0
    gsap.fromTo(el.querySelectorAll('[data-in]'), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.06, delay: 0.45, ease: 'power2.out' })
    const key = (e) => {
      if (e.key === 'Escape') set({ open: null })
      if (e.key !== 'Tab') return
      const f = [...el.querySelectorAll('button,a[href],iframe')], a = document.activeElement
      if (e.shiftKey && a === f[0]) { e.preventDefault(); f.at(-1).focus() }
      else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus() }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [id, set])

  if (!id) return null
  const i = videos.findIndex((v) => v.id === id), v = videos[i]
  return (
    <div className="panel" ref={root} role="dialog" aria-modal="true" aria-label={v.title} data-lenis-prevent>
      <button className="x" ref={close} onClick={() => set({ open: null })} aria-label="Close this video"><svg viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16" /></svg></button>
      <div className="panel-text">
        <h2 data-in>{v.title}</h2>
        <p className="sub" data-in>{v.sub}</p>
        <p data-in>{v.text}</p>
        <dl data-in>
          <div><dt>Topic</dt><dd>{v.topic}</dd></div>
          <div><dt>Made for</dt><dd>{v.forWho}</dd></div>
          <div><dt>Length</dt><dd>{v.length}</dd></div>
        </dl>
        <div className="row" data-in>
          <a className="btn" href={v.url} target="_blank" rel="noreferrer">Watch on YouTube</a>
          <button className="btn ghost" onClick={() => set({ open: videos[(i + 1) % videos.length].id })}>Next video</button>
        </div>
      </div>
      <div className="panel-media">
        <div className="screen" data-in>
          {play
            ? <iframe src={`https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&rel=0`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            : <button onClick={() => setPlay(true)} aria-label={`Play ${v.title} here`}><img src={v.img} alt={`Poster for ${v.title}`} /><span><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>Play here</span></button>}
        </div>
        <h3 data-in>Try this at home</h3>
        <ul data-in>{v.tips.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    </div>
  )
}
