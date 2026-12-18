import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { lenis, startScroll, ScrollTrigger } from './lib/scroll'
import { world } from './lib/world'
import { useApp } from './lib/store'
import Loader from './ui/Loader'
import Cursor from './ui/Cursor'
import Frame from './ui/Frame'
import VideoPanel from './ui/VideoPanel'
import { TransitionProvider } from './ui/Transition'
import Home from './pages/Home'
import About from './pages/About'
import Videos from './pages/Videos'
import Playroom from './pages/Playroom'

const Stage = lazy(() => import('./scene/Stage'))
const MODES = { '/about': 'about', '/videos': 'videos', '/playroom': 'playroom' }
const TITLES = { home: 'MimoraMundo | A gentle world for kids with autism', about: 'About | MimoraMundo', videos: 'Videos | MimoraMundo', playroom: 'Playroom | MimoraMundo' }

export default function App() {
  const { pathname } = useLocation(), { entered, set } = useApp()
  const mode = MODES[pathname] ?? 'home'
  useLayoutEffect(() => { history.scrollRestoration = 'manual'; return startScroll() }, [])
  useLayoutEffect(() => { world.mode = mode; document.title = TITLES[mode] }, [mode])
  useEffect(() => { entered ? lenis.start() : lenis.stop() }, [entered])
  // keep measurements right after a route change or a browser back
  useEffect(() => { const t = setTimeout(() => { lenis.resize(); ScrollTrigger.refresh() }, 80); return () => clearTimeout(t) }, [pathname])
  return (
    <TransitionProvider>
      <Suspense fallback={null}><Stage /></Suspense>
      <div className={`site ${entered ? 'in' : ''}`} inert={!entered}>
        <Routes>
          <Route path="/about" element={<About />} />
          <Route path="/videos" element={<Videos />} />
          <Route path="/playroom" element={<Playroom />} />
          <Route path="*" element={<Home />} />
        </Routes>
        <Frame />
        <VideoPanel />
      </div>
      <Cursor />
      <Loader onEnter={() => set({ entered: true })} />
    </TransitionProvider>
  )
}
