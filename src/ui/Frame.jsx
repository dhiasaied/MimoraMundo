import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../lib/store'
import { setPad } from '../lib/audio'
import Mark from './Mark'
import StarHunt from './StarHunt'
import { useGo } from './Transition'

const links = [['/', 'Home'], ['/about', 'About'], ['/videos', 'Videos'], ['/playroom', 'Playroom'], ['/#contact', 'Contact']]

// The thin line around the window, the logo, the two comfort switches and the page tabs.
export default function Frame() {
  const { pathname } = useLocation(), go = useGo()
  const { sound, calm, set } = useApp()
  useEffect(() => setPad(sound), [sound])
  return (
    <>
      <div className="scrim up" /><div className="scrim down" />
      <div className="frame" aria-hidden="true"><i /><i /><i /><i /></div>
      <header className="top">
        <a className="brand" href="/" onClick={(e) => go(e, '/')} aria-label="MimoraMundo, home"><Mark /><span>MimoraMundo</span></a>
        <div className="switches">
          <StarHunt />
          <button aria-pressed={calm} onClick={() => set({ calm: !calm })} title="Slower movement, less drift" aria-label="Calm mode"><i />Calm mode</button>
          <button aria-pressed={sound} onClick={() => set({ sound: !sound })} aria-label="Sound"><i />Sound</button>
        </div>
      </header>
      <nav className="tabs" aria-label="Pages">
        {links.map(([to, name]) => (
          <a key={to} href={to} aria-current={pathname === to ? 'page' : undefined} onClick={(e) => go(e, to)}>{name}</a>
        ))}
      </nav>
    </>
  )
}
