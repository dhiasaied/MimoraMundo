import { useEffect } from 'react'
import { useApp } from '../lib/store'
import { usePlay } from '../lib/play'
import { feelings, spots } from '../data/playroom'

const SHAPES = ['Circle', 'Square', 'Triangle', 'Star']
export default function Playroom() {
  const { spot, set } = useApp(), { face, phase, placed, toggle } = usePlay()
  const s = spots.find((x) => x.id === spot)
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && set({ spot: null })
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('keydown', key); document.body.style.cursor = ''; set({ spot: null }) }
  }, [set])
  if (!s) return (
    <main className="playroom">
      <div className="play-title"><h1>Playroom</h1><p>Four quiet things to try. Tap one.</p></div>
      <ul className="spots">{spots.map((x, i) => <li key={x.id}><button onClick={() => set({ spot: x.id })}><b>{i + 1}</b>{x.name}</button></li>)}</ul>
    </main>
  )
  return (
    <main className="playroom">
      <div className="spot" key={s.id}>
        <h1>{s.name}</h1>
        <p aria-live="polite">{s.id === 'shapes' && placed.every(Boolean) ? 'Every shape is home. Well done!' : s.hint}</p>
        {s.id === 'feelings' && <div className="picks">{feelings.map((f) => <button key={f.face} aria-pressed={face === f.face} onClick={() => usePlay.setState({ face: f.face })}>{f.label}</button>)}</div>}
        {s.id === 'shapes' && <div className="picks">{SHAPES.map((x, i) => <button key={x} aria-pressed={placed[i]} onClick={() => toggle(i)}>{x}</button>)}</div>}
        {s.id === 'calm' && <p className="breath">{phase === 'in' ? 'Breathe in' : 'Breathe out'}</p>}
        <button className="btn ghost" onClick={() => set({ spot: null })}>Back to the room</button>
      </div>
    </main>
  )
}
