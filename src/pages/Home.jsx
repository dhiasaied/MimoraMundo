import { useLayoutEffect, useRef } from 'react'
import { buildStory } from '../story/timeline'
import { LENGTH, STEP_VH, captions, team, themes } from '../data/story'
import { videos } from '../data/videos'
import { useApp } from '../lib/store'
import LevelStack from '../ui/LevelStack'
import HoldButton from '../ui/HoldButton'
import Finale from '../ui/Finale'

function PosterBar() {
  const { screen, set } = useApp(), v = videos[screen]
  return (
    <div className="poster-bar">
      <span>{screen + 1} of {videos.length}</span>
      <button className="btn" onClick={() => set({ open: v.id })} aria-label={`Open ${v.title}`}>Open this video</button>
    </div>
  )
}

export default function Home() {
  const root = useRef(), pct = useRef()
  useLayoutEffect(() => buildStory(root.current, (p) => { if (pct.current) pct.current.textContent = String(Math.round(p * 100)).padStart(3, '0') }), [])
  return (
    <main ref={root} className="story" style={{ height: `${LENGTH * STEP_VH + 100}vh` }}>
      <div className="story-fade" />
      <div className="words">
        <h1 className="sr">MimoraMundo, a safe and loving world of videos for kids with autism</h1>
        <p className="hero-note">A gentle world for kids with autism<span>Scroll to visit the toy tower</span></p>
        {captions.map((c) => (
          <div key={c.id} data-cap={c.id} className={`cap ${c.pos}`}>
            {c.lines.map(([kind, text]) => <p key={text} className={kind}>{text}</p>)}
            {c.chips && <ul className="chips">{c.chips.map((x) => <li key={x}>{x}</li>)}</ul>}
          </div>
        ))}
        <HoldButton />
        <PosterBar />
        {themes.map((m, i) => <div key={m.title} data-theme={i} className="side"><div><h2>{m.title}</h2><p>{m.text}</p></div></div>)}
        {team.map((m, i) => <div key={m.name} data-team={i} className="side"><div><h2>{m.name}</h2><p className="role">{m.role}</p><p>{m.text}</p></div></div>)}
        <Finale />
      </div>
      <LevelStack ref={pct} />
    </main>
  )
}
